import math
import os
import json
import hashlib
import hmac
import sqlite3
import asyncio
import urllib.request
import urllib.error
import re
import edge_tts
import time
from fastapi.responses import Response
from pathlib import Path
from io import BytesIO
from fastapi import FastAPI, UploadFile, File, HTTPException
from pydantic import BaseModel, Field
from fastapi.middleware.cors import CORSMiddleware
from dotenv import load_dotenv
from pypdf import PdfReader
from google import genai

load_dotenv()
LOCAL_APP_DATA = os.getenv(
    "LOCALAPPDATA",
    str(Path.home() / "AppData" / "Local")
)
DOCKER_EXE = os.path.join(
    LOCAL_APP_DATA,
    "Programs",
    "DockerDesktop",
    "resources",
    "bin",
    "docker.exe"
)
api_key = os.getenv("GEMINI_API_KEY")

if not api_key:
    raise RuntimeError("GEMINI_API_KEY missing in backend/.env")

gemini_client = genai.Client(api_key=api_key)

async def generate_with_retry(model, contents, attempts=5):
    """
    Call Gemini with retries for temporary server/rate-limit failures.
    Permanent quota or billing failures are returned immediately.
    """
    for attempt in range(attempts):
        try:
            return await asyncio.to_thread(
                gemini_client.models.generate_content,
                model=model,
                contents=contents
            )

        except Exception as error:
            print(f"Gemini error ({type(error).__name__}): {error}", flush=True)
            message = str(error).lower()

            quota_or_billing_error = any(term in message for term in (
                "quota exceeded",
                "billing",
                "free_tier_requests",
                "limit: 0",
                "insufficient quota",
                "resource exhausted"
            ))

            temporary_server_error = any(term in message for term in (
                "500", "502", "503", "504",
                "internal", "unavailable", "temporarily"
            ))

            rate_limit_error = (
                "429" in message
                or "too many requests" in message
                or "rate limit" in message
            )

            if quota_or_billing_error:
                raise

            should_retry = temporary_server_error or rate_limit_error

            if not should_retry or attempt == attempts - 1:
                raise

            wait_time = min(2 ** (attempt + 1), 16)
            print(
                f"Gemini temporary error. Retrying in {wait_time} seconds..."
            )
            await asyncio.sleep(wait_time)


def parse_json_response(raw_text):
    """Parse JSON even if the model wraps it in Markdown or extra text."""
    if not raw_text or not raw_text.strip():
        raise ValueError("AI returned an empty response.")

    cleaned = raw_text.strip()

    if cleaned.startswith("```"):
        lines = cleaned.splitlines()
        if lines and lines[0].lstrip().startswith("```"):
            lines = lines[1:]
        if lines and lines[-1].strip() == "```":
            lines = lines[:-1]
        cleaned = "\n".join(lines).strip()

    decoder = json.JSONDecoder()

    for index, character in enumerate(cleaned):
        if character not in "[{":
            continue
        try:
            value, _ = decoder.raw_decode(cleaned[index:])
            return value
        except json.JSONDecodeError:
            continue

    raise ValueError("AI response did not contain valid JSON.")


def contains_testbench(code):
    """Detect a user-defined Verilog testbench module."""
    return bool(
        re.search(
            r"\bmodule\s+(?:automatic\s+)?testbench\b",
            code,
            flags=re.IGNORECASE
        )
    )

app = FastAPI(title="APTORYX AI API")

# ==========================================
# APTORYX AI - STUDENT AUTHENTICATION
# ==========================================

AUTH_DB_PATH = Path(__file__).resolve().parent / "aptoryx_auth.db"

def get_auth_connection():
    connection = sqlite3.connect(AUTH_DB_PATH)
    connection.row_factory = sqlite3.Row
    return connection

def initialize_auth_database():
    connection = get_auth_connection()
    try:
        connection.execute("""
            CREATE TABLE IF NOT EXISTS students (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                name TEXT NOT NULL,
                email TEXT NOT NULL UNIQUE,
                password_hash TEXT NOT NULL,
                created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
            )
        """)
        connection.commit()
    finally:
        connection.close()

initialize_auth_database()

class SignupRequest(BaseModel):
    name: str = Field(min_length=2, max_length=100)
    email: str = Field(min_length=5, max_length=200)
    password: str = Field(min_length=8, max_length=128)

class LoginRequest(BaseModel):
    email: str = Field(min_length=5, max_length=200)
    password: str = Field(min_length=8, max_length=128)

def hash_password(password: str, salt: bytes = None):
    if salt is None:
        salt = os.urandom(16)
    password_hash = hashlib.pbkdf2_hmac(
        "sha256", password.encode("utf-8"), salt, 200000
    )
    return salt.hex() + ":" + password_hash.hex()

def verify_password(password: str, stored_hash: str):
    try:
        salt_hex, original_hash = stored_hash.split(":")
        salt = bytes.fromhex(salt_hex)
        new_hash = hashlib.pbkdf2_hmac(
            "sha256", password.encode("utf-8"), salt, 200000
        ).hex()
        return hmac.compare_digest(new_hash, original_hash)
    except (ValueError, TypeError):
        return False

@app.post("/auth/signup")
async def signup(request: SignupRequest):
    name = request.name.strip()
    email = request.email.strip().lower()

    if not re.match(r"^[^@\\s]+@[^@\\s]+\\.[^@\\s]+$", email):
        raise HTTPException(status_code=400, detail="Enter a valid email address.")

    connection = get_auth_connection()
    try:
        connection.execute(
            "INSERT INTO students (name, email, password_hash) VALUES (?, ?, ?)",
            (name, email, hash_password(request.password))
        )
        connection.commit()
        return {"message": "Account created successfully. Please login."}
    except sqlite3.IntegrityError:
        raise HTTPException(status_code=409, detail="Email already registered.")
    finally:
        connection.close()

@app.post("/auth/login")
async def login(request: LoginRequest):
    email = request.email.strip().lower()
    connection = get_auth_connection()
    try:
        student = connection.execute(
            "SELECT id, name, email, password_hash FROM students WHERE email = ?",
            (email,)
        ).fetchone()

        if not student or not verify_password(request.password, student["password_hash"]):
            raise HTTPException(status_code=401, detail="Invalid email or password.")

        return {
            "message": "Login successful.",
            "student": {
                "id": student["id"],
                "name": student["name"],
                "email": student["email"],
                "account_type": "Free Plan"
            }
        }
    finally:
        connection.close()


class InterviewRequest(BaseModel):
    role: str = Field(min_length=1, max_length=100)
    level: str = Field(min_length=1, max_length=50)
    question: str = Field(min_length=1, max_length=1000)
    answer: str = Field(min_length=1, max_length=8000)


class CareerGuidanceRequest(BaseModel):
    education: str = Field(min_length=1, max_length=100)
    interest: str = Field(min_length=1, max_length=100)
    skills: str = Field(min_length=1, max_length=2000)
    goal: str = Field(min_length=1, max_length=1000)

class CodingInterviewGenerateRequest(BaseModel):
    domain: str = Field(min_length=1, max_length=100)
    technology: str = Field(min_length=1, max_length=100)
    difficulty: str = Field(default="All", max_length=30)


class CodingInterviewEvaluateRequest(BaseModel):
    domain: str = Field(min_length=1, max_length=100)
    technology: str = Field(min_length=1, max_length=100)
    question: str = Field(min_length=1, max_length=3000)
    code: str = Field(min_length=1, max_length=12000)
    language: str = Field(min_length=1, max_length=50)

cors_origins = [
    origin.strip().rstrip("/")
    for origin in os.getenv("CORS_ORIGINS", "").split(",")
    if origin.strip()
]
cors_origins.extend([
    "http://localhost:5173",
    "http://localhost:5174"
])

app.add_middleware(
    CORSMiddleware,
    allow_origins=list(dict.fromkeys(cors_origins)),
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)
@app.post("/generate-coding-interview")
async def generate_coding_interview(request: CodingInterviewGenerateRequest):

    try:
        prompt = f"""
You are an expert coding interview question designer.

Create exactly 15 unique coding interview questions.

DOMAIN: {request.domain}
TECHNOLOGY: {request.technology}
DIFFICULTY: {request.difficulty}

REQUIREMENTS:
- Questions must strictly match the selected domain and technology.
- Arrange questions progressively from Basic to Intermediate to Advanced to Professional.
- If difficulty is All, include a balanced progression.
- Each question must have clear problem statement, input format, output format,
  at least 2 examples, and 3 automated test cases.
- Test cases must include stdin and expected_output.
- Provide a correct reference_solution in the selected technology.
- Provide a beginner-friendly explanation.
- Avoid duplicate questions.
- Do not include unrelated technologies.
- Return valid JSON only. No Markdown fences.

Use this exact JSON structure:
{{
  "questions": [
    {{
      "title": "Question title",
      "difficulty": "Easy",
      "topic": "Arrays",
      "description": "Problem statement",
      "input_format": "Input format",
      "output_format": "Output format",
      "examples": [
        {{"input": "sample input", "output": "sample output"}},
        {{"input": "sample input 2", "output": "sample output 2"}}
      ],
      "test_cases": [
        {{"stdin": "test input", "expected_output": "expected output"}},
        {{"stdin": "test input 2", "expected_output": "expected output 2"}},
        {{"stdin": "test input 3", "expected_output": "expected output 3"}}
      ],
      "starter_code": "starter code",
      "reference_solution": "complete correct code",
      "explanation": "Step-by-step explanation",
      "time_complexity": "O(n)",
      "space_complexity": "O(n)"
    }}
  ]
}}
"""

        response = await generate_with_retry(
            model="gemini-3.5-flash-lite",
            contents=prompt
        )

        if not response.text:
            raise ValueError("Gemini returned an empty response.")

        content = response.text.strip()
        content = re.sub(r"^```(?:json)?\s*", "", content)
        content = re.sub(r"\s*```$", "", content)

        data = json.loads(content)
        questions = data.get("questions", [])

        if len(questions) != 15:
            raise ValueError(
                f"AI generated {len(questions)} questions instead of 15."
            )

        return {
            "message": "Coding interview questions generated successfully.",
            "domain": request.domain,
            "technology": request.technology,
            "difficulty": request.difficulty,
            "questions": questions
        }

    except Exception as e:
        raise HTTPException(
            status_code=502,
            detail=f"AI coding question generation failed: {str(e)}"
        )
@app.post("/evaluate-coding-interview")
async def evaluate_coding_interview(request: CodingInterviewEvaluateRequest):

    try:
        prompt = f"""
You are a strict but supportive professional coding interviewer.

DOMAIN: {request.domain}
TECHNOLOGY: {request.technology}
QUESTION:
{request.question}

STUDENT LANGUAGE: {request.language}
STUDENT CODE:
{request.code}

Evaluate the submitted code.

RULES:
- Check correctness, logic, edge cases, and efficiency.
- Do not assume code works if it has errors.
- Give a score from 0 to 100.
- If the code is incorrect, provide a complete correct reference solution.
- Explain the mistake in simple beginner-friendly language.
- If correct, mention what the student did well and possible improvements.
- Do not invent execution results. Automated test execution is handled separately.
- Return valid JSON only. No Markdown fences.

Use exactly this JSON structure:
{{"status": "Correct or Incorrect",
"score": 0,
"feedback": "Detailed feedback",
"mistakes": ["Mistake 1", "Mistake 2"],
"line_feedback": [
    {{
        "line_number": 1,
        "issue": "Explain the mistake",
        "corrected_line": "Correct code"
    }}
],
"correct_solution": "Complete correct code",
"explanation": "Step-by-step explanation",
"time_complexity": "O(n)",
"space_complexity": "O(n)",
"improvements": ["Improvement 1", "Improvement 2"]}}
"""
        response = await generate_with_retry(
            model="gemini-3.5-flash-lite",
            contents=prompt
        )

        if not response.text:
            raise ValueError("Gemini returned an empty response.")

        content = response.text.strip()
        content = re.sub(r"^```(?:json)?\s*", "", content)
        content = re.sub(r"\s*```$", "", content)

        result = json.loads(content)

        result["score"] = max(0, min(100, int(result.get("score", 0))))

        return {
            "message": "Coding solution evaluated successfully.",
            "domain": request.domain,
            "technology": request.technology,
            "evaluation": result
        }

    except Exception as e:
        raise HTTPException(
            status_code=502,
            detail=f"AI coding evaluation failed: {str(e)}"
        )
@app.get("/")
def home():
    return {"message": "APTORYX AI Backend is running!"}


@app.get("/health")
def health():
    return {"status": "healthy"}


@app.post("/analyze-resume")
async def analyze_resume(file: UploadFile = File(...)):

    if not file.filename or not file.filename.lower().endswith(".pdf"):
        raise HTTPException(
            status_code=400,
            detail="Please upload a PDF resume."
        )

    max_pdf_bytes = 5 * 1024 * 1024
    content = await file.read(max_pdf_bytes + 1)

    if not content:
        raise HTTPException(
            status_code=400,
            detail="The uploaded PDF is empty."
        )

    if len(content) > max_pdf_bytes:
        raise HTTPException(
            status_code=413,
            detail="PDF is too large. Please upload a file smaller than 5 MB."
        )

    try:
        pdf = PdfReader(BytesIO(content), strict=False)

        if pdf.is_encrypted:
            raise HTTPException(
                status_code=400,
                detail="Password-protected PDFs are not supported."
            )

        if len(pdf.pages) > 20:
            raise HTTPException(
                status_code=400,
                detail="Please upload a resume with 20 pages or fewer."
            )

        resume_text = "\n".join(
            page.extract_text() or ""
            for page in pdf.pages
        )

        if len(resume_text) > 30000:
            resume_text = resume_text[:30000]

        if not resume_text.strip():
            raise HTTPException(
                status_code=400,
                detail="No readable text found in this PDF."
            )

    except HTTPException:
        raise

    except Exception:
        raise HTTPException(
            status_code=400,
            detail="Unable to read this PDF file."
        )

    try:
        gemini_response = await generate_with_retry(
            model="gemini-3.5-flash-lite",
            
            contents=f"""
            You are a professional AI Resume Analyzer, ATS specialist,
            technical recruiter, and career coach.

            Analyze the provided resume carefully and generate a
            detailed, honest, beginner-friendly resume intelligence report.

            IMPORTANT RULES:
            - Never invent qualifications, experience, projects, or skills.
            - Do not assume a skill unless it appears in the resume.
            - Treat this candidate as a fresher if professional experience
            is not clearly mentioned.
            - Explain that all scores are AI-based estimates, not actual
            scores from a company's ATS software.
            - Give practical suggestions suitable for the candidate's level.

            REPORT FORMAT:

            ## 1. Overall Resume Score
            Give a score out of 100 with a short explanation.

            ## 2. ATS Compatibility Score
            Give an estimated ATS score out of 100.
            Evaluate formatting, headings, keywords, readability,
            contact information, and resume structure.

            ## 3. Technical Skill Match
            Identify the technical skills found in the resume.
            Explain which suitable entry-level job roles they match.
            Give a skill match percentage for each recommended role.
            Explain the basis of each percentage.

            ## 4. Key Technical and Soft Skills
            Separate technical skills and soft skills.
            Do not add skills that are not supported by the resume.

            ## 5. Resume Strengths
            List the strongest points in the resume.

            ## 6. Skill Gaps
            Identify missing or underdeveloped skills for the
            recommended entry-level job roles.
            Clearly distinguish missing information from confirmed
            lack of a skill.

            ## 7. ATS Optimization
            Suggest relevant keywords, formatting improvements,
            and section improvements.

            ## 8. Recommended Job Roles
            Recommend suitable fresher-level roles based on the
            candidate's actual education, projects, and skills.

            ## 9. Improvement Recommendations
            Give five specific and actionable improvements.

            ## 10. Final Career Advice
            Provide a short personalized career improvement plan.

            RESUME:

            {resume_text}
            """
        )

        if not gemini_response.text:
            raise ValueError("Gemini returned an empty response.")

        return {
            "filename": file.filename,
            "message": "AI resume analysis completed!",
            "resume_text": resume_text,
            "analysis": gemini_response.text
        }

    except Exception as e:
        raise HTTPException(
            status_code=502,
            detail=f"Gemini AI analysis failed: {str(e)}"
        )


@app.post("/evaluate-interview")
async def evaluate_interview(request: InterviewRequest):

    if not request.answer.strip():
        raise HTTPException(
            status_code=400,
            detail="Please provide an interview answer."
        )

    try:
        gemini_response = await generate_with_retry(
            model="gemini-3.5-flash-lite",

            contents=f"""
            You are a professional technical interviewer and career coach.

            Evaluate this candidate's interview answer honestly and fairly.

            JOB ROLE: {request.role}
            EXPERIENCE LEVEL: {request.level}
            INTERVIEW QUESTION: {request.question}
            CANDIDATE ANSWER: {request.answer}

            IMPORTANT RULES:
            - Evaluate only the answer provided.
            - Do not invent information about the candidate.
            - Consider the candidate's experience level.
            - Be supportive and beginner-friendly.
            - Give practical suggestions.

            Use exactly this report format:

            ## Overall Score
            Give a score out of 100 and explain briefly.

            ## Answer Quality
            Explain how well the candidate answered the question.

            ## Strengths
            List 3 positive points.

            ## Areas to Improve
            List 3 specific improvements.

            ## Missing Key Points
            Mention important points missing from the answer.

            ## Better Sample Answer
            Provide an improved sample answer suitable for this candidate's level.

            ## Interview Tip
            Give one practical tip for the next interview.
            """
        )

        if not gemini_response.text:
            raise ValueError("Gemini returned an empty response.")

        return {
            "message": "Interview evaluation completed!",
            "role": request.role,
            "level": request.level,
            "evaluation": gemini_response.text
        }

    except Exception as e:
        raise HTTPException(
            status_code=502,
            detail=f"Gemini interview evaluation failed: {str(e)}"
        )
class ResumeInterviewRequest(BaseModel):
    resume_text: str
@app.post("/generate-resume-questions")
async def generate_resume_questions(request: ResumeInterviewRequest):

    if not request.resume_text.strip():
        raise HTTPException(
            status_code=400,
            detail="Please analyze your resume first."
        )

    try:
        prompt = f"""
        You are an expert technical interviewer.

        Generate exactly 10 personalized interview questions
        based on the candidate's resume.

        Focus on:
        - Technical skills
        - Projects and candidate contributions
        - Education and certifications
        - Tools and technologies

        Include technical, project-based and HR questions.

        Questions must be directly related to the resume.
        Do not invent candidate experience.

        Return ONLY a valid JSON array of strings.

        RESUME:
        {request.resume_text}
        """

        response = await generate_with_retry(
            model="gemini-3.5-flash-lite",
            contents=prompt
        )

        questions = parse_json_response(response.text)

        if not isinstance(questions, list):
            raise ValueError("AI response must be a JSON array.")

        questions = [
            str(question).strip()
            for question in questions
            if str(question).strip()
        ]

        if len(questions) != 10:
            raise ValueError("AI did not return exactly 10 questions.")

        return {"questions": questions}

    except Exception as e:
        raise HTTPException(
            status_code=502,
            detail=f"Resume question generation failed: {str(e)}"
        )
@app.post("/next-interview-question")
async def next_interview_question(request: InterviewRequest):

    if not request.answer.strip():
        raise HTTPException(
            status_code=400,
            detail="Please provide the previous interview answer."
        )

    try:
        gemini_response = await generate_with_retry(
            model="gemini-3.5-flash-lite",

            contents=f"""
            You are an experienced technical interviewer.

            Generate ONE relevant follow-up interview question.

            JOB ROLE: {request.role}
            EXPERIENCE LEVEL: {request.level}
            PREVIOUS QUESTION: {request.question}
            CANDIDATE ANSWER: {request.answer}

            RULES:
            - Base the next question on the candidate's answer.
            - Ask about a skill, project, concept, or statement they mentioned.
            - Keep the question suitable for their experience level.
            - Do not repeat the previous question.
            - Ask only ONE clear question.
            - Do not provide the answer or explanation.
            """
        )

        if not gemini_response.text:
            raise ValueError("Gemini returned an empty response.")

        return {
            "message": "Follow-up question generated!",
            "next_question": gemini_response.text.strip()
        }

    except Exception as e:
        raise HTTPException(
            status_code=502,
            detail=f"Follow-up question generation failed: {str(e)}"
        )
@app.post("/career-guidance")
async def career_guidance(request: CareerGuidanceRequest):

    prompt = f"""
    You are a professional AI career advisor.

    Candidate details:
    Education: {request.education}
    Interest: {request.interest}
    Skills: {request.skills}
    Goal: {request.goal}

    Give practical, personalized guidance for a beginner.
    Never invent qualifications or experience.
    Use simple English and concise answers.

    Format:

    ## 1. Career Path Recommendation
    Recommend one suitable career path and explain why.

    ## 2. Suitable Job Roles
    List five entry-level roles.

    ## 3. Skills Assessment
    Explain existing skills and areas to improve.

    ## 4. Skills to Learn
    List the most important technical and soft skills.

    ## 5. Three-Month Learning Roadmap
    Give a month-by-month plan.

    ## 6. Project Recommendations
    Suggest three practical portfolio projects.

    ## 7. Career Preparation
    Give short advice about resume, GitHub, portfolio,
    interviews and job applications.

    ## 8. Final Advice
    Give realistic and motivating advice.
    """

    models = ["gemini-3.5-flash-lite", "gemini-3.8-flash"]
    errors = []

    for model in models:
        try:
            response = await generate_with_retry(
                model=model,
                contents=prompt
            )

            if response.text:
                return {
                    "message": "Career guidance generated successfully!",
                    "guidance": response.text,
                    "model": model
                }

            errors.append(f"{model}: Empty response")

        except Exception as e:
            errors.append(f"{model}: {str(e)}")

    raise HTTPException(
        status_code=502,
        detail="All Gemini models are temporarily unavailable. Please try again."
    )


class JobMatcherRequest(BaseModel):
    skills: str
    education: str
    interest: str


@app.post("/match-jobs")
async def match_jobs(request: JobMatcherRequest):
    prompt = f"""
    You are an expert AI job matching assistant.

    Analyze this candidate profile:

    Education: {request.education}
    Career Interest: {request.interest}
    Skills: {request.skills}

    Generate a personalized job matching report.

    Include:
    1. Top 5 suitable job roles.
    2. Estimated match percentage for each role.
    3. Why each role matches the candidate's skills.
    4. Skills the candidate already has.
    5. Missing skills to learn.
    6. Recommended projects to improve employability.
    7. Practical next steps to apply for jobs.

    Important:
    - Consider every skill provided by the candidate.
    - Do not invent qualifications or experience.
    - Clearly label match percentages as estimates.
    - Use simple, structured Markdown.
    """
    try:
        response = await generate_with_retry(
            model="gemini-3.5-flash-lite",
            contents=prompt
        )

        if not response.text:
            raise HTTPException(
                status_code=502,
                detail="AI returned an empty response. Please try again."
            )

        return {
            "message": "Job matching completed successfully!",
            "result": response.text
        }

    except Exception as e:
        import traceback
        print("JOB MATCH ERROR:", repr(e))
        traceback.print_exc()

        raise HTTPException(
            status_code=502,
            detail="Unable to generate job matches right now. Please try again."
        )
class SkillGapRequest(BaseModel):
    education: str
    interest: str
    skills: str

class LearningRoadmapRequest(BaseModel):
    education: str
    interest: str
    skills: str
    duration: str

@app.post("/learning-roadmap")
async def generate_learning_roadmap(request: LearningRoadmapRequest):

    prompt = f"""
    You are an expert AI learning roadmap planner.

    Candidate Profile:
    Education: {request.education}
    Career Interest: {request.interest}
    Current Skills: {request.skills}
    Learning Duration: {request.duration}

    Create a personalized learning roadmap.

    Include:
    1. Candidate profile summary.
    2. Skills the candidate already knows.
    3. Important skills to learn.
    4. Beginner, Intermediate and Advanced learning stages.
    5. Week-by-week learning plan suitable for the selected duration.
    6. Free learning resources and documentation.
    7. Practical projects for each stage.
    8. Final career preparation steps.

    Important:
    - Consider every skill provided by the candidate.
    - Do not invent qualifications or experience.
    - Keep the plan realistic for the selected duration.
    - Use simple, structured Markdown.
    """

    try:
        response = await generate_with_retry(
            model="gemini-3.5-flash-lite",
            contents=prompt
        )

        if not response.text:
            raise HTTPException(
                status_code=502,
                detail="AI returned an empty response. Please try again."
            )

        return {
            "message": "Learning roadmap generated successfully!",
            "result": response.text
        }

    except Exception as e:
        import traceback
        print("LEARNING ROADMAP ERROR:", repr(e))
        traceback.print_exc()

        raise HTTPException(
            status_code=502,
            detail="Unable to generate learning roadmap right now. Please try again."
        )

@app.post("/analyze-skill-gap")
async def analyze_skill_gap(request: SkillGapRequest):
    prompt = f"""
    You are an expert AI career skill gap analyzer.

    Analyze this candidate profile:

    Education: {request.education}
    Career Interest: {request.interest}
    Current Skills: {request.skills}

    Create a personalized Skill Gap Analysis Report.

    Include:
    1. Candidate profile summary.
    2. Existing skills and their relevance.
    3. Important skills required for the selected career.
    4. Missing skills the candidate should learn.
    5. Priority levels: High, Medium, Low.
    6. Recommended learning roadmap in stages.
    7. Practical projects to improve skills.
    8. Overall skill readiness estimate (percentage).

    Important:
    - Consider every skill provided by the candidate.
    - Do not claim the candidate knows skills not provided.
    - Do not invent qualifications or work experience.
    - Clearly label readiness percentage as an AI estimate.
    - Use simple, structured Markdown.
    """

    try:
        response = await generate_with_retry(
            model="gemini-3.5-flash-lite",
            contents=prompt
        )

        if not response.text:
            raise HTTPException(
                status_code=502,
                detail="AI returned an empty response. Please try again."
            )

        return {
            "message": "Skill gap analysis completed successfully!",
            "result": response.text
        }

    except Exception as e:
        import traceback
        print("SKILL GAP ERROR:", repr(e))
        traceback.print_exc()

        raise HTTPException(
            status_code=502,
            detail="Unable to analyze skill gaps right now. Please try again."
        )


# ==========================================
# APTORYX AI - AI RESUME BUILDER API
# ==========================================

class ResumeBuilderRequest(BaseModel):
    full_name: str = Field(min_length=1, max_length=150)
    email: str = Field(default="", max_length=150)
    phone: str = Field(default="", max_length=30)
    location: str = Field(default="", max_length=150)
    linkedin: str = Field(default="", max_length=300)
    github: str = Field(default="", max_length=300)
    portfolio: str = Field(default="", max_length=300)

    target_role: str = Field(min_length=1, max_length=150)
    education: str = Field(min_length=1, max_length=3000)
    skills: str = Field(min_length=1, max_length=3000)
    projects: str = Field(default="", max_length=5000)
    experience: str = Field(default="", max_length=5000)
    certifications: str = Field(default="", max_length=3000)


@app.post("/build-resume")
async def build_resume(request: ResumeBuilderRequest):

    prompt = f"""
    You are a professional resume writer and ATS optimization expert.

    Create a professional, ATS-friendly resume using ONLY the
    information provided below.

    CANDIDATE DETAILS:
    Name: {request.full_name}
    Email: {request.email}
    Phone: {request.phone}
    Location: {request.location}
    LinkedIn: {request.linkedin}
    GitHub: {request.github}
    Portfolio: {request.portfolio}

    Target Job Role: {request.target_role}
    Education: {request.education}
    Skills: {request.skills}
    Projects: {request.projects}
    Experience: {request.experience}
    Certifications: {request.certifications}

    STRICT RULES:
    - Never invent work experience, education, marks, dates,
      certifications, achievements, or technical skills.
    - If experience is empty, create a fresher-friendly resume.
    - Improve grammar and professional wording.
    - Keep all facts truthful to the supplied information.
    - Do not add fake contact details or links.
    - Do not include placeholder information.
    - Make project descriptions professional without inventing results.
    - Keep the resume concise and ATS-friendly.

    Return ONLY valid JSON with exactly these keys:

    {{
      "professional_summary": "Professional summary",
      "technical_skills": ["Skill 1", "Skill 2"],
      "education": ["Education details"],
      "projects": ["Improved project descriptions"],
      "experience": ["Experience details, or an empty array"],
      "certifications": ["Certification details"],
      "target_role": "Target job role",
      "ats_tips": ["Useful resume improvement tips"]
    }}
    """

    try:
        response = await generate_with_retry(
            model="gemini-3.5-flash-lite",
            contents=prompt
        )

        if not response.text:
            raise ValueError("Gemini returned an empty response.")

        resume_data = parse_json_response(response.text)

        if not isinstance(resume_data, dict):
            raise ValueError("AI resume response must be a JSON object.")

        required_keys = {
            "professional_summary",
            "technical_skills",
            "education",
            "projects",
            "experience",
            "certifications",
            "target_role",
            "ats_tips"
        }

        missing_keys = required_keys.difference(resume_data.keys())
        if missing_keys:
            raise ValueError(
                "AI resume response is missing required fields."
            )

        return {
            "message": "AI resume generated successfully!",
            "candidate_name": request.full_name,
            "resume": resume_data
        }

    except json.JSONDecodeError:
        raise HTTPException(
            status_code=502,
            detail="AI returned an invalid resume format. Please try again."
        )

    except Exception as e:
        print("RESUME BUILDER ERROR:", repr(e))

        raise HTTPException(
            status_code=502,
            detail="Unable to generate your resume right now. Please try again."
        )
# ==========================================
# APTORYX AI - CODING PRACTICE EXECUTION API
# ==========================================
class CodeExplanationRequest(BaseModel):
    language: str = Field(min_length=1, max_length=50)
    code: str = Field(default="", max_length=15000)
    explanation_language: str = Field(default="English", max_length=40)


class VoiceTutorRequest(BaseModel):
    language: str = Field(min_length=1, max_length=50)
    tutor_language: str = Field(default="te-IN", max_length=20)
    code: str = Field(min_length=1, max_length=15000)
    explanation_language: str = Field(default="English", max_length=40)
    student_message: str = Field(default="", max_length=3000)
    conversation_history: list[dict[str, str]] = Field(default_factory=list)


class VoiceAudioRequest(BaseModel):
    text: str = Field(min_length=1, max_length=5000)
    voice: str = Field(default="te-IN-MohanNeural", max_length=100)
class CodeExecutionRequest(BaseModel):
    language: str = Field(min_length=1, max_length=30)
    version: str = Field(default="*", max_length=30)
    code: str = Field(min_length=1, max_length=20000)
    stdin: str = Field(default="", max_length=5000)
    trace: bool = False

@app.post("/execute-verilog")
async def execute_verilog(request: CodeExecutionRequest):
    import subprocess
    import uuid

    filename = f"aptoryx_{uuid.uuid4().hex}"

    docker_path = f"/piston/aptoryx_verilog/{filename}.v"
    output_path = f"/piston/aptoryx_verilog/{filename}.out"

    try:
        write_file = subprocess.run(
            [
                DOCKER_EXE, "exec", "-i", "piston_api",
                "sh", "-c", f"cat > {docker_path}"
            ],
            input=request.code,
            text=True,
            capture_output=True,
            timeout=10
        )

        if write_file.returncode != 0:
            raise Exception(write_file.stderr)

        compile_result = subprocess.run(
            [
                DOCKER_EXE, "exec", "piston_api",
                "iverilog", "-o", output_path, docker_path
            ],
            capture_output=True,
            text=True,
            timeout=15
        )

        if compile_result.returncode != 0:
            return {
                "stdout": "",
                "stderr": compile_result.stderr,
                "exit_code": compile_result.returncode
            }

        run_result = subprocess.run(
            [
                DOCKER_EXE, "exec", "piston_api",
                "vvp", output_path
            ],
            capture_output=True,
            text=True,
            timeout=10
        )

        return {
            "stdout": run_result.stdout,
            "stderr": run_result.stderr,
            "exit_code": run_result.returncode
        }

    except subprocess.TimeoutExpired:
        return {
            "stdout": "",
            "stderr": "Verilog execution timed out.",
            "exit_code": 1
        }

    except Exception as error:
        raise HTTPException(
            status_code=500,
            detail=f"Verilog execution error: {str(error)}"
        )

    finally:
        subprocess.run(
            [
                DOCKER_EXE, "exec", "piston_api",
                "rm", "-f", docker_path, output_path
            ],
            capture_output=True,
            text=True
        )
@app.post("/execute-code")
async def execute_code(request: CodeExecutionRequest):

    runtime_config = {
        # Existing languages
        "python": ("python", "3.12.0", "main.py"),
        "c": ("c", "10.2.0", "main.c"),
        "embedded c": ("c", "10.2.0", "main.c"),
        "c++": ("c++", "10.2.0", "main.cpp"),
        "arduino c++": ("c++", "10.2.0", "main.cpp"),
        "esp32": ("c++", "10.2.0", "main.cpp"),

        # New programming languages
        "javascript": ("javascript", "20.11.1", "main.js"),
        "node.js": ("javascript", "20.11.1", "main.js"),
        "java": ("java", "15.0.2", "main.java"),
        "go": ("go", "1.16.2", "main.go"),
        "kotlin": ("kotlin", "1.8.20", "main.kt"),
        "php": ("php", "8.2.3", "main.php"),
        "ruby": ("ruby", "3.0.1", "main.rb"),
        "rust": ("rust", "1.68.2", "main.rs"),

        # C# / .NET
        "c#": ("csharp.net", "5.0.201", "Main.cs"),
        "csharp": ("csharp.net", "5.0.201", "Main.cs"),
        "csharp.net": ("csharp.net", "5.0.201", "Main.cs")
    }

    runtime = runtime_config.get(request.language.strip().lower())

    if not runtime:
        raise HTTPException(
            status_code=400,
            detail=f"{request.language} execution is not configured yet."
        )

    piston_language, piston_version, filename = runtime
    if request.language == "ESP32":
        esp32_code = """
#include <iostream>
using namespace std;

#define OUTPUT 1
#define INPUT 0
#define HIGH 1
#define LOW 0
#define A0 14
void pinMode(int pin, int mode) {
    cout << "ESP32 GPIO " << pin << " configured as "
         << (mode == OUTPUT ? "OUTPUT" : "INPUT") << endl;
}

void digitalWrite(int pin, int value) {
    cout << "ESP32 GPIO " << pin << ": "
         << (value == HIGH ? "HIGH (ON)" : "LOW (OFF)") << endl;
}
void ledcAttach(int pin, int frequency, int resolution) {
    cout << "PWM attached to GPIO " << pin << endl;
}

void ledcWrite(int pin, int duty) {
    cout << "ESP32 GPIO " << pin
         << " PWM Brightness: " << duty << "/255" << endl;
}
class Servo {
public:
    int servoPin = -1;

    void attach(int pin) {
        servoPin = pin;
        cout << "Servo attached to GPIO " << pin << endl;
    }

    void write(int angle) {
        cout << "Servo on GPIO " << servoPin
             << " moved to " << angle << " degrees" << endl;
    }
};
int digitalRead(int pin) {
    cout << "Reading ESP32 GPIO " << pin << endl;
    return HIGH;
}

int analogRead(int pin) {
    cout << "Reading analog value from GPIO " << pin << endl;
    return 2048;
}

void delay(unsigned long ms) {
    cout << "Delay: " << ms << " ms" << endl;
}
#define WL_CONNECTED 3
#define WL_IDLE_STATUS 0

class WiFiClass {
public:
    int begin(const char* ssid, const char* password) {
        cout << "Connecting to WiFi: " << ssid << endl;
        cout << "WiFi connected successfully!" << endl;
        return WL_CONNECTED;
    }

    int status() {
        return WL_CONNECTED;
    }

    const char* localIP() {
        return "192.168.1.100";
    }
};

WiFiClass WiFi;
class BluetoothSerial {
public:
    bool begin(const char* deviceName) {
        cout << "Bluetooth started: " << deviceName << endl;
        cout << "Bluetooth device is discoverable!" << endl;
        return true;
    }

    void println(const char* message) {
        cout << "Bluetooth sent: " << message << endl;
    }

    bool hasClient() {
        return true;
    }
};

BluetoothSerial SerialBT;
class SerialClass {
public:
    void begin(long baud) {
        cout << "ESP32 Serial started at " << baud << " baud" << endl;
    }

    template <typename T>
    void print(T value) {
        cout << value;
    }

    template <typename T>
    void println(T value) {
        cout << value << endl;
    }

    void println() {
        cout << endl;
    }
};

SerialClass Serial;
"""

        request.code = esp32_code + request.code + """

int main() {
    setup();
    loop();
    return 0;
}
"""
    if request.language == "Arduino C++":
        
        arduino_code = """
#include <iostream>
using namespace std;

#define OUTPUT 1
#define INPUT 0
#define HIGH 1
#define LOW 0
#define A0 14
// Digital I/O
void pinMode(int pin, int mode) {
    cout << "Arduino Pin " << pin << " configured as "
         << (mode == OUTPUT ? "OUTPUT" : "INPUT") << endl;
}

void digitalWrite(int pin, int value) {
    cout << "Digital Pin " << pin << ": "
         << (value == HIGH ? "HIGH (ON)" : "LOW (OFF)") << endl;
}

int digitalRead(int pin) {
    cout << "Reading Digital Pin " << pin << endl;
    return HIGH;
}

// Analog Sensor
int analogRead(int pin) {
    cout << "Reading Analog Pin " << pin << endl;
    return 512;
}

// PWM
void analogWrite(int pin, int value) {
    cout << "PWM Pin " << pin << " Brightness: "
         << value << "/255" << endl;
}

// Servo Motor
class Servo {
public:
    int servoPin = -1;

    void attach(int pin) {
        servoPin = pin;
        cout << "Servo attached to Pin " << pin << endl;
    }

    void write(int angle) {
        cout << "Servo on Pin " << servoPin
             << " moved to " << angle << " degrees" << endl;
    }
};

// Ultrasonic Sensor
unsigned long pulseIn(int pin, int state) {
    cout << "Ultrasonic sensor reading on Pin " << pin << endl;
    return 5800;
}

void delayMicroseconds(unsigned int us) {
    cout << "Microsecond delay: " << us << endl;
}

// LCD Display
class LiquidCrystal {
public:
    LiquidCrystal(int rs, int en, int d4, int d5, int d6, int d7) {
        cout << "LCD connected to Arduino UNO" << endl;
    }

    void begin(int columns, int rows) {
        cout << "LCD initialized: " << columns
             << "x" << rows << endl;
    }

    void setCursor(int column, int row) {
        cout << "LCD cursor: (" << column << ", "
             << row << ")" << endl;
    }

    template <typename T>
    void print(T value) {
        cout << "LCD Display: " << value << endl;
    }

    void clear() {
        cout << "LCD cleared" << endl;
    }
};
// DHT11 Temperature and Humidity Sensor
class DHT {
public:
    DHT(int pin, int type) {
        cout << "DHT11 connected to Pin " << pin << endl;
    }

    void begin() {
        cout << "DHT11 initialized" << endl;
    }

    float readTemperature() {
        return 28.5;
    }

    float readHumidity() {
        return 65.0;
    }
};

#define DHT11 11

// PIR Motion Sensor
int digitalReadPIR(int pin) {
    cout << "PIR Motion detected on Pin " << pin << endl;
    return HIGH;
}

// IR Obstacle Sensor
int irSensorRead(int pin) {
    cout << "IR Obstacle detected on Pin " << pin << endl;
    return LOW;
}

// Gas Sensor
int gasSensorRead(int pin) {
    cout << "Gas level reading from Pin " << pin << endl;
    return 350;
}
// LDR Light Sensor
int ldrRead(int pin) {
    cout << "Reading light level from Analog Pin " << pin << endl;
    return 750;
}

// Soil Moisture Sensor
int soilMoistureRead(int pin) {
    cout << "Reading soil moisture from Analog Pin " << pin << endl;
    return 620;
}

// Rain Sensor
int rainSensorRead(int pin) {
    cout << "Reading rain level from Analog Pin " << pin << endl;
    return 400;
}

// Joystick Module
int joystickReadX(int pin) {
    cout << "Reading joystick X-axis from Pin " << pin << endl;
    return 512;
}

int joystickReadY(int pin) {
    cout << "Reading joystick Y-axis from Pin " << pin << endl;
    return 512;
}

// Relay Module
void relayWrite(int pin, int state) {
    cout << "Relay on Pin " << pin << ": "
         << (state == HIGH ? "ON" : "OFF") << endl;
}

// Buzzer
void tone(int pin, unsigned int frequency) {
    cout << "Buzzer on Pin " << pin
         << ": " << frequency << " Hz" << endl;
}

void noTone(int pin) {
    cout << "Buzzer OFF on Pin " << pin << endl;
}

// Delay
void delay(unsigned long ms) {
    cout << "Delay: " << ms << " ms" << endl;
}

// Serial Monitor
class SerialClass {
public:
    void begin(long baud) {
        cout << "Arduino Serial started at "
             << baud << " baud" << endl;
    }

    template <typename T>
    void print(T value) {
        cout << value;
    }

    template <typename T>
    void println(T value) {
        cout << value << endl;
    }

    void println() {
        cout << endl;
    }
};

SerialClass Serial;
"""

        request.code = arduino_code + request.code + """

int main() {
    setup();
    loop();
    return 0;
}
"""

    trace_data = None

    if request.trace and piston_language == "python":
        trace_wrapper = r"""
import sys
import json
import io
import contextlib
import traceback

USER_SOURCE = __APTORYX_USER_SOURCE__
events = []
call_stack = []
truncated = False
MAX_EVENTS = 250

def safe_value(value, depth=0):
    if value is None or type(value) in (bool, int, float):
        return value
    if type(value) is str:
        return value[:200]
    if depth >= 2:
        return "<nested value>"
    if type(value) in (list, tuple):
        return [safe_value(v, depth + 1) for v in value[:10]]
    if type(value) is dict:
        result = {}
        for key, val in list(value.items())[:10]:
            if type(key) is str:
                result[key[:50]] = safe_value(val, depth + 1)
        return result
    return "<" + type(value).__name__ + ">"

def trace_function(frame, event, arg):
    global truncated

    if frame.f_code.co_filename != "<aptoryx_user_code>":
        return None

    function_name = frame.f_code.co_name

    if event == "call":
        call_stack.append(function_name)

    if len(events) < MAX_EVENTS:
        variables = {}
        for key in frame.f_code.co_varnames[:10]:
            if key.startswith("__"):
                continue
            if key in frame.f_locals:
                value = frame.f_locals.get(key)
                if type(value) in (int, float, bool, str, type(None)):
                    variables[key] = safe_value(value)
                else:
                    variables[key] = "<" + type(value).__name__ + ">"

        item = {
            "event": event,
            "line": frame.f_lineno,
            "function": function_name,
            "variables": variables,
            "call_stack": list(call_stack)
        }

        if event == "exception":
            item["exception"] = str(arg[1])[:200]

        events.append(item)
    else:
        truncated = True

    if event == "return" and call_stack:
        call_stack.pop()

    return trace_function

captured_stdout = io.StringIO()
captured_stderr = io.StringIO()
error_occurred = False
namespace = {"__name__": "__main__", "__file__": "<aptoryx_user_code>"}

try:
    sys.settrace(trace_function)
    with contextlib.redirect_stdout(captured_stdout), contextlib.redirect_stderr(captured_stderr):
        exec(compile(USER_SOURCE, "<aptoryx_user_code>", "exec"), namespace, namespace)
except BaseException:
    error_occurred = True
    captured_stderr.write(traceback.format_exc())
finally:
    sys.settrace(None)

sys.stdout.write(captured_stdout.getvalue())
sys.stderr.write(captured_stderr.getvalue())
sys.stdout.write("\n__APTORYX_TRACE__" + json.dumps({
    "events": events,
    "truncated": truncated
}))

if error_occurred:
    sys.exit(1)
"""
        trace_wrapper = trace_wrapper.replace(
            "__APTORYX_USER_SOURCE__",
            json.dumps(request.code)
        )
        request.code = trace_wrapper

    payload = {
        "language": piston_language,
        "version": piston_version,
        "files": [
            {
                "name": filename,
                "content": request.code
            }
        ],
        "stdin": request.stdin,
        "run_timeout": 3000
    }

    try:
        body = json.dumps(payload).encode("utf-8")

        req = urllib.request.Request(
            "http://127.0.0.1:2000/api/v2/execute",
            data=body,
            headers={"Content-Type": "application/json"},
            method="POST"
        )

        def run_piston():
            with urllib.request.urlopen(req, timeout=120) as response:
                return json.loads(response.read().decode("utf-8"))
        print("APTORYX: Sending code to the local Piston runner...")
        result = await asyncio.to_thread(run_piston)

        compile_result = result.get("compile") or {}
        run_result = result.get("run") or {}

        compile_code = compile_result.get("code")
        run_code = run_result.get("code")

        compile_stderr = compile_result.get("stderr", "")
        run_stderr = run_result.get("stderr", "")
        compile_stdout = compile_result.get("stdout", "")
        run_stdout = run_result.get("stdout", "")

        trace_marker = "__APTORYX_TRACE__"
        if trace_marker in run_stdout:
            marker_position = run_stdout.rfind(trace_marker)
            trace_json = run_stdout[marker_position + len(trace_marker):].strip()
            run_stdout = run_stdout[:marker_position]

            if run_stdout.endswith("\n"):
                run_stdout = run_stdout[:-1]

            try:
                trace_data = json.loads(trace_json)
            except (ValueError, TypeError):
                trace_data = None


        compile_failed = compile_code not in (None, 0)

        combined_stderr = "\n".join(
            part for part in (compile_stderr, run_stderr) if part.strip()
        )
        combined_stdout = "\n".join(
            part for part in (compile_stdout, run_stdout) if part.strip()
        )

        exit_code = compile_code if compile_failed else run_code

        return {
            "message": (
                "Code compilation failed."
                if compile_failed
                else "Code execution completed!"
            ),
            "language": request.language,
            "stdout": run_stdout,
            "stderr": combined_stderr,
            "output": combined_stdout,
            "exit_code": exit_code,
            "signal": run_result.get("signal"),
            "compile_stdout": compile_stdout,
            "compile_stderr": compile_stderr,
            "trace": trace_data
        }

    except urllib.error.HTTPError as e:
        error_body = e.read().decode("utf-8", errors="replace")
        raise HTTPException(
            status_code=502,
            detail=f"Piston execution error: {error_body}"
        )

    except Exception as e:
        raise HTTPException(
            status_code=502,
            detail=f"Code execution failed: {str(e)}"
        )
    
class SQLExecutionRequest(BaseModel):
    code: str = Field(min_length=1, max_length=20000)


@app.post("/execute-sql")
async def execute_sql(request: SQLExecutionRequest):
    connection = sqlite3.connect(":memory:")

    try:
        cursor = connection.cursor()
        statements = []
        current_statement = ""

        for line in request.code.splitlines():
            current_statement += line + "\n"

            if sqlite3.complete_statement(current_statement):
                if current_statement.strip():
                    statements.append(current_statement.strip())
                current_statement = ""

        if current_statement.strip():
            raise HTTPException(
                status_code=400,
                detail="SQL statement is incomplete."
            )

        output_parts = []

        for statement in statements:
            cursor.execute(statement)

            if cursor.description:
                columns = [item[0] for item in cursor.description]
                rows = cursor.fetchall()

                output_parts.append(" | ".join(columns))

                for row in rows:
                    output_parts.append(
                        " | ".join(str(value) for value in row)
                    )

                if not rows:
                    output_parts.append("No records found.")
            else:
                output_parts.append(
                    f"SQL command executed successfully. Rows affected: {cursor.rowcount}"
                )

        output = "\n".join(output_parts) or "SQL executed successfully!"

        return {
            "message": "SQL execution completed!",
            "language": "SQL",
            "stdout": output,
            "output": output,
            "stderr": "",
            "exit_code": 0
        }

    except sqlite3.Error as error:
        raise HTTPException(
            status_code=400,
            detail=f"SQL Error: {str(error)}"
        )

    finally:
        connection.close()

class TestCase(BaseModel):
    stdin: str = ""
    expected_output: str


class CodeSubmissionRequest(BaseModel):
    language: str = Field(min_length=1, max_length=30)
    version: str = Field(default="*", max_length=30)
    code: str = Field(min_length=1, max_length=20000)
    test_cases: list[TestCase] = Field(min_length=1, max_length=20)


@app.post("/submit-code")
async def submit_code(request: CodeSubmissionRequest):

    results = []

    for index, test in enumerate(request.test_cases, start=1):

        execution_request = CodeExecutionRequest(
            language=request.language,
            version=request.version,
            code=request.code,
            stdin=test.stdin
        )

        try:
            result = await execute_code(execution_request)

            actual = result.get("stdout", "").strip()
            expected = test.expected_output.strip()

            passed = (
                result.get("exit_code") == 0
                and actual == expected
            )

            results.append({
                "test_case": index,
                "status": "Passed" if passed else "Failed",
                "expected_output": expected,
                "actual_output": actual
            })

        except Exception as error:
            results.append({
                "test_case": index,
                "status": "Error",
                "message": str(error)
            })

    passed_count = sum(
        1 for item in results
        if item["status"] == "Passed"
    )

    total = len(results)

    return {
        "message": "Submission evaluated!",
        "total_test_cases": total,
        "passed": passed_count,
        "failed": total - passed_count,
        "score": round((passed_count / total) * 100, 2) if total else 0,
        "results": results
    }
# ==========================================
# APTORYX AI - VERILOG SUBMISSION API
# ==========================================

class VerilogSubmissionRequest(BaseModel):
    code: str = Field(min_length=1, max_length=20000)
    expected_output: str = Field(min_length=1, max_length=10000)


class VerilogALUSubmissionRequest(BaseModel):
    code: str = Field(min_length=1, max_length=20000)

class VerilogChallengeRequest(BaseModel):
    problem_id: int = Field(ge=201, le=218)
    code: str = Field(min_length=1, max_length=20000)


@app.post("/submit-verilog")
async def submit_verilog(request: VerilogSubmissionRequest):

    execution_request = CodeExecutionRequest(
        language="Verilog",
        code=request.code
    )

    result = await execute_verilog(execution_request)

    actual = result.get("stdout", "").strip()
    expected = request.expected_output.strip()

    passed = (
        result.get("exit_code") == 0
        and not result.get("stderr")
        and actual == expected
    )

    return {
        "message": "Verilog submission evaluated!",
        "total_test_cases": 1,
        "passed": 1 if passed else 0,
        "failed": 0 if passed else 1,
        "score": 100 if passed else 0,
        "results": [{
            "test_case": 1,
            "status": "Passed" if passed else "Failed",
            "expected_output": expected,
            "actual_output": actual
        }]
    }



@app.post("/submit-verilog-challenge")
async def submit_verilog_challenge(request: VerilogChallengeRequest):

    if contains_testbench(request.code):
        raise HTTPException(
            status_code=400,
            detail="Submit RTL design only. Testbench is provided by APTORYX AI."
        )

    testbenches = {
        # 201 - AND Gate
        201: {
            "code": """
module testbench;
reg A, B;
wire Y;
and_gate uut(A, B, Y);
initial begin
    A=0; B=0; #10; $display("A=0 B=0 Y=%b", Y);
    A=0; B=1; #10; $display("A=0 B=1 Y=%b", Y);
    A=1; B=0; #10; $display("A=1 B=0 Y=%b", Y);
    A=1; B=1; #10; $display("A=1 B=1 Y=%b", Y);
    $finish;
end
endmodule
""",
            "expected": [
                "A=0 B=0 Y=0",
                "A=0 B=1 Y=0",
                "A=1 B=0 Y=0",
                "A=1 B=1 Y=1"
            ]
        },

        # 202 - Half Adder
        202: {
            "code": """
module testbench;
reg A, B;
wire Sum, Carry;
half_adder uut(A, B, Sum, Carry);
initial begin
    A=0; B=0; #10; $display("A=0 B=0 Sum=%b Carry=%b", Sum, Carry);
    A=0; B=1; #10; $display("A=0 B=1 Sum=%b Carry=%b", Sum, Carry);
    A=1; B=0; #10; $display("A=1 B=0 Sum=%b Carry=%b", Sum, Carry);
    A=1; B=1; #10; $display("A=1 B=1 Sum=%b Carry=%b", Sum, Carry);
    $finish;
end
endmodule
""",
            "expected": [
                "A=0 B=0 Sum=0 Carry=0",
                "A=0 B=1 Sum=1 Carry=0",
                "A=1 B=0 Sum=1 Carry=0",
                "A=1 B=1 Sum=0 Carry=1"
            ]
        },

        # 203 - OR Gate
        203: {
            "code": """
module testbench;
reg A, B;
wire Y;
or_gate uut(A, B, Y);
initial begin
    A=0; B=0; #10; $display("A=0 B=0 Y=%b", Y);
    A=0; B=1; #10; $display("A=0 B=1 Y=%b", Y);
    A=1; B=0; #10; $display("A=1 B=0 Y=%b", Y);
    A=1; B=1; #10; $display("A=1 B=1 Y=%b", Y);
    $finish;
end
endmodule
""",
            "expected": [
                "A=0 B=0 Y=0",
                "A=0 B=1 Y=1",
                "A=1 B=0 Y=1",
                "A=1 B=1 Y=1"
            ]
        },

        # 204 - NOT Gate
        204: {
            "code": """
module testbench;
reg A;
wire Y;
not_gate uut(A, Y);
initial begin
    A=0; #10; $display("A=0 Y=%b", Y);
    A=1; #10; $display("A=1 Y=%b", Y);
    $finish;
end
endmodule
""",
            "expected": [
                "A=0 Y=1",
                "A=1 Y=0"
            ]
        },

        # 205 - NAND Gate
        205: {
            "code": """
module testbench;
reg A, B;
wire Y;
nand_gate uut(A, B, Y);
initial begin
    A=0; B=0; #10; $display("A=0 B=0 Y=%b", Y);
    A=0; B=1; #10; $display("A=0 B=1 Y=%b", Y);
    A=1; B=0; #10; $display("A=1 B=0 Y=%b", Y);
    A=1; B=1; #10; $display("A=1 B=1 Y=%b", Y);
    $finish;
end
endmodule
""",
            "expected": [
                "A=0 B=0 Y=1",
                "A=0 B=1 Y=1",
                "A=1 B=0 Y=1",
                "A=1 B=1 Y=0"
            ]
        },

        # 206 - NOR Gate
        206: {
            "code": """
module testbench;
reg A, B;
wire Y;
nor_gate uut(A, B, Y);
initial begin
    A=0; B=0; #10; $display("A=0 B=0 Y=%b", Y);
    A=0; B=1; #10; $display("A=0 B=1 Y=%b", Y);
    A=1; B=0; #10; $display("A=1 B=0 Y=%b", Y);
    A=1; B=1; #10; $display("A=1 B=1 Y=%b", Y);
    $finish;
end
endmodule
""",
            "expected": [
                "A=0 B=0 Y=1",
                "A=0 B=1 Y=0",
                "A=1 B=0 Y=0",
                "A=1 B=1 Y=0"
            ]
        },

        # 207 - XOR Gate
        207: {
            "code": """
module testbench;
reg A, B;
wire Y;
xor_gate uut(A, B, Y);
initial begin
    A=0; B=0; #10; $display("A=0 B=0 Y=%b", Y);
    A=0; B=1; #10; $display("A=0 B=1 Y=%b", Y);
    A=1; B=0; #10; $display("A=1 B=0 Y=%b", Y);
    A=1; B=1; #10; $display("A=1 B=1 Y=%b", Y);
    $finish;
end
endmodule
""",
            "expected": [
                "A=0 B=0 Y=0",
                "A=0 B=1 Y=1",
                "A=1 B=0 Y=1",
                "A=1 B=1 Y=0"
            ]
        },

        # 208 - XNOR Gate
        208: {
            "code": """
module testbench;
reg A, B;
wire Y;
xnor_gate uut(A, B, Y);
initial begin
    A=0; B=0; #10; $display("A=0 B=0 Y=%b", Y);
    A=0; B=1; #10; $display("A=0 B=1 Y=%b", Y);
    A=1; B=0; #10; $display("A=1 B=0 Y=%b", Y);
    A=1; B=1; #10; $display("A=1 B=1 Y=%b", Y);
    $finish;
end
endmodule
""",
            "expected": [
                "A=0 B=0 Y=1",
                "A=0 B=1 Y=0",
                "A=1 B=0 Y=0",
                "A=1 B=1 Y=1"
            ]
        },

        # 209 - 2:1 Multiplexer
        209: {
            "code": """
module testbench;
reg A, B, S;
wire Y;
mux2 uut(A, B, S, Y);
initial begin
    A=0; B=0; S=0; #10; $display("A=0 B=0 S=0 Y=%b", Y);
    A=0; B=1; S=0; #10; $display("A=0 B=1 S=0 Y=%b", Y);
    A=1; B=0; S=0; #10; $display("A=1 B=0 S=0 Y=%b", Y);
    A=1; B=1; S=0; #10; $display("A=1 B=1 S=0 Y=%b", Y);
    A=0; B=0; S=1; #10; $display("A=0 B=0 S=1 Y=%b", Y);
    A=0; B=1; S=1; #10; $display("A=0 B=1 S=1 Y=%b", Y);
    A=1; B=0; S=1; #10; $display("A=1 B=0 S=1 Y=%b", Y);
    A=1; B=1; S=1; #10; $display("A=1 B=1 S=1 Y=%b", Y);
    $finish;
end
endmodule
""",
            "expected": [
                "A=0 B=0 S=0 Y=0",
                "A=0 B=1 S=0 Y=0",
                "A=1 B=0 S=0 Y=1",
                "A=1 B=1 S=0 Y=1",
                "A=0 B=0 S=1 Y=0",
                "A=0 B=1 S=1 Y=1",
                "A=1 B=0 S=1 Y=0",
                "A=1 B=1 S=1 Y=1"
            ]
        },

        # 210 - 1:4 Demultiplexer
        210: {
            "code": """
module testbench;
reg D;
reg [1:0] S;
wire [3:0] Y;
demux1to4 uut(D, S, Y);
initial begin
    D=1; S=2'b00; #10; $display("D=1 S=00 Y=%b", Y);
    D=1; S=2'b01; #10; $display("D=1 S=01 Y=%b", Y);
    D=1; S=2'b10; #10; $display("D=1 S=10 Y=%b", Y);
    D=1; S=2'b11; #10; $display("D=1 S=11 Y=%b", Y);
    D=0; S=2'b10; #10; $display("D=0 S=10 Y=%b", Y);
    $finish;
end
endmodule
""",
            "expected": [
                "D=1 S=00 Y=0001",
                "D=1 S=01 Y=0010",
                "D=1 S=10 Y=0100",
                "D=1 S=11 Y=1000",
                "D=0 S=10 Y=0000"
            ]
        },

        # 211 - Full Adder
        211: {
            "code": """
module testbench;
reg A, B, Cin;
wire Sum, Cout;
full_adder uut(A, B, Cin, Sum, Cout);
initial begin
    A=0; B=0; Cin=0; #10; $display("A=0 B=0 Cin=0 Sum=%b Cout=%b", Sum, Cout);
    A=0; B=0; Cin=1; #10; $display("A=0 B=0 Cin=1 Sum=%b Cout=%b", Sum, Cout);
    A=0; B=1; Cin=0; #10; $display("A=0 B=1 Cin=0 Sum=%b Cout=%b", Sum, Cout);
    A=0; B=1; Cin=1; #10; $display("A=0 B=1 Cin=1 Sum=%b Cout=%b", Sum, Cout);
    A=1; B=0; Cin=0; #10; $display("A=1 B=0 Cin=0 Sum=%b Cout=%b", Sum, Cout);
    A=1; B=0; Cin=1; #10; $display("A=1 B=0 Cin=1 Sum=%b Cout=%b", Sum, Cout);
    A=1; B=1; Cin=0; #10; $display("A=1 B=1 Cin=0 Sum=%b Cout=%b", Sum, Cout);
    A=1; B=1; Cin=1; #10; $display("A=1 B=1 Cin=1 Sum=%b Cout=%b", Sum, Cout);
    $finish;
end
endmodule
""",
            "expected": [
                "A=0 B=0 Cin=0 Sum=0 Cout=0",
                "A=0 B=0 Cin=1 Sum=1 Cout=0",
                "A=0 B=1 Cin=0 Sum=1 Cout=0",
                "A=0 B=1 Cin=1 Sum=0 Cout=1",
                "A=1 B=0 Cin=0 Sum=1 Cout=0",
                "A=1 B=0 Cin=1 Sum=0 Cout=1",
                "A=1 B=1 Cin=0 Sum=0 Cout=1",
                "A=1 B=1 Cin=1 Sum=1 Cout=1"
            ]
        },

        # 212 - Half Subtractor
        212: {
            "code": """
module testbench;
reg A, B;
wire Diff, Borrow;
half_subtractor uut(A, B, Diff, Borrow);
initial begin
    A=0; B=0; #10; $display("A=0 B=0 Diff=%b Borrow=%b", Diff, Borrow);
    A=0; B=1; #10; $display("A=0 B=1 Diff=%b Borrow=%b", Diff, Borrow);
    A=1; B=0; #10; $display("A=1 B=0 Diff=%b Borrow=%b", Diff, Borrow);
    A=1; B=1; #10; $display("A=1 B=1 Diff=%b Borrow=%b", Diff, Borrow);
    $finish;
end
endmodule
""",
            "expected": [
                "A=0 B=0 Diff=0 Borrow=0",
                "A=0 B=1 Diff=1 Borrow=1",
                "A=1 B=0 Diff=1 Borrow=0",
                "A=1 B=1 Diff=0 Borrow=0"
            ]
        },

        # 213 - Full Subtractor
        213: {
            "code": """
module testbench;
reg A, B, Bin;
wire Diff, Bout;
full_subtractor uut(A, B, Bin, Diff, Bout);
initial begin
    A=0; B=0; Bin=0; #10; $display("A=0 B=0 Bin=0 Diff=%b Bout=%b", Diff, Bout);
    A=0; B=0; Bin=1; #10; $display("A=0 B=0 Bin=1 Diff=%b Bout=%b", Diff, Bout);
    A=0; B=1; Bin=0; #10; $display("A=0 B=1 Bin=0 Diff=%b Bout=%b", Diff, Bout);
    A=0; B=1; Bin=1; #10; $display("A=0 B=1 Bin=1 Diff=%b Bout=%b", Diff, Bout);
    A=1; B=0; Bin=0; #10; $display("A=1 B=0 Bin=0 Diff=%b Bout=%b", Diff, Bout);
    A=1; B=0; Bin=1; #10; $display("A=1 B=0 Bin=1 Diff=%b Bout=%b", Diff, Bout);
    A=1; B=1; Bin=0; #10; $display("A=1 B=1 Bin=0 Diff=%b Bout=%b", Diff, Bout);
    A=1; B=1; Bin=1; #10; $display("A=1 B=1 Bin=1 Diff=%b Bout=%b", Diff, Bout);
    $finish;
end
endmodule
""",
            "expected": [
                "A=0 B=0 Bin=0 Diff=0 Bout=0",
                "A=0 B=0 Bin=1 Diff=1 Bout=1",
                "A=0 B=1 Bin=0 Diff=1 Bout=1",
                "A=0 B=1 Bin=1 Diff=0 Bout=1",
                "A=1 B=0 Bin=0 Diff=1 Bout=0",
                "A=1 B=0 Bin=1 Diff=0 Bout=0",
                "A=1 B=1 Bin=0 Diff=0 Bout=0",
                "A=1 B=1 Bin=1 Diff=1 Bout=1"
            ]
        },

        # 214 - 4-bit Adder
        214: {
            "code": """
module testbench;
reg [3:0] A, B;
wire [4:0] Sum;
adder4 uut(A, B, Sum);
initial begin
    A=4'b0011; B=4'b0001; #10; $display("A=0011 B=0001 Sum=%b", Sum);
    A=4'b1111; B=4'b0001; #10; $display("A=1111 B=0001 Sum=%b", Sum);
    A=4'b1001; B=4'b0110; #10; $display("A=1001 B=0110 Sum=%b", Sum);
    A=4'b0000; B=4'b0000; #10; $display("A=0000 B=0000 Sum=%b", Sum);
    $finish;
end
endmodule
""",
            "expected": [
                "A=0011 B=0001 Sum=00100",
                "A=1111 B=0001 Sum=10000",
                "A=1001 B=0110 Sum=01111",
                "A=0000 B=0000 Sum=00000"
            ]
        },

        # 215 - 4:1 Multiplexer
        215: {
            "code": """
module testbench;
reg [3:0] D;
reg [1:0] S;
wire Y;
mux4 uut(D, S, Y);
initial begin
    D=4'b1010; S=2'b00; #10; $display("D=1010 S=00 Y=%b", Y);
    D=4'b1010; S=2'b01; #10; $display("D=1010 S=01 Y=%b", Y);
    D=4'b1010; S=2'b10; #10; $display("D=1010 S=10 Y=%b", Y);
    D=4'b1010; S=2'b11; #10; $display("D=1010 S=11 Y=%b", Y);
    D=4'b1101; S=2'b00; #10; $display("D=1101 S=00 Y=%b", Y);
    D=4'b1101; S=2'b01; #10; $display("D=1101 S=01 Y=%b", Y);
    D=4'b1101; S=2'b10; #10; $display("D=1101 S=10 Y=%b", Y);
    D=4'b1101; S=2'b11; #10; $display("D=1101 S=11 Y=%b", Y);
    $finish;
end
endmodule
""",
            "expected": [
                "D=1010 S=00 Y=0",
                "D=1010 S=01 Y=1",
                "D=1010 S=10 Y=0",
                "D=1010 S=11 Y=1",
                "D=1101 S=00 Y=1",
                "D=1101 S=01 Y=0",
                "D=1101 S=10 Y=1",
                "D=1101 S=11 Y=1"
            ]
        },

        # 216 - 4-bit Counter
        216: {
            "code": """
module testbench;
reg clk, reset;
wire [3:0] count;
counter4 uut(clk, reset, count);

initial begin
    clk=0;
    reset=1;
    #2;
    $display("Reset Count=%b", count);
    reset=0;

    #5; clk=1; #1; $display("Count=%b", count);
    #4; clk=0;
    #5; clk=1; #1; $display("Count=%b", count);
    #4; clk=0;
    #5; clk=1; #1; $display("Count=%b", count);
    #4; clk=0;
    #5; clk=1; #1; $display("Count=%b", count);
    #4; clk=0;
    #5; clk=1; #1; $display("Count=%b", count);
    $finish;
end
endmodule
""",
            "expected": [
                "Reset Count=0000",
                "Count=0001",
                "Count=0010",
                "Count=0011",
                "Count=0100",
                "Count=0101"
            ]
        },

        # 217 - Shift Register
        217: {
            "code": """
module testbench;
reg clk, reset, serial_in;
wire [3:0] Q;
shift_register uut(clk, reset, serial_in, Q);

initial begin
    clk=0;
    reset=1;
    serial_in=0;
    #2;
    $display("Reset Q=%b", Q);
    reset=0;

    serial_in=1; #3; clk=1; #1; $display("Q=%b", Q); #4; clk=0;
    serial_in=0; #5; clk=1; #1; $display("Q=%b", Q); #4; clk=0;
    serial_in=1; #5; clk=1; #1; $display("Q=%b", Q); #4; clk=0;
    serial_in=1; #5; clk=1; #1; $display("Q=%b", Q);
    $finish;
end
endmodule
""",
            "expected": [
                "Reset Q=0000",
                "Q=0001",
                "Q=0010",
                "Q=0101",
                "Q=1011"
            ]
        },

        # 218 - 4-bit ALU
        218: {
            "code": """
module testbench;
reg [3:0] A, B;
reg [1:0] Sel;
wire [4:0] Y;
alu4 uut(A, B, Sel, Y);

initial begin
    A=4'b1001; B=4'b0111; Sel=2'b00;
    #10; $display("Sel=00 Y=%b", Y);

    A=4'b1001; B=4'b0011; Sel=2'b01;
    #10; $display("Sel=01 Y=%b", Y);

    A=4'b1010; B=4'b1100; Sel=2'b10;
    #10; $display("Sel=10 Y=%b", Y);

    A=4'b1010; B=4'b1100; Sel=2'b11;
    #10; $display("Sel=11 Y=%b", Y);

    $finish;
end
endmodule
""",
            "expected": [
                "Sel=00 Y=10000",
                "Sel=01 Y=00110",
                "Sel=10 Y=01000",
                "Sel=11 Y=01110"
            ]
        }
    }

    challenge = testbenches.get(request.problem_id)

    if not challenge:
        raise HTTPException(
            status_code=400,
            detail="Automatic evaluation is not configured for this challenge yet."
        )

    execution_request = CodeExecutionRequest(
        language="Verilog",
        code=request.code + "\n" + challenge["code"]
    )

    result = await execute_verilog(execution_request)

    if result.get("exit_code") != 0:
        raise HTTPException(
            status_code=400,
            detail=result.get("stderr") or "Verilog compilation failed."
        )

    expected = challenge["expected"]

    actual = [
        line.strip()
        for line in result.get("stdout", "").splitlines()
        if line.strip()
    ]

    results = []

    for index, expected_line in enumerate(expected):
        actual_line = actual[index] if index < len(actual) else ""
        passed = (
            len(actual) == len(expected)
            and actual_line == expected_line
        )

        results.append({
            "test_case": index + 1,
            "status": "Passed" if passed else "Failed",
            "expected_output": expected_line,
            "actual_output": actual_line
        })

    passed_count = sum(
        1 for item in results if item["status"] == "Passed"
    )

    total = len(expected)

    return {
        "message": "Verilog challenge evaluated!",
        "total_test_cases": total,
        "passed": passed_count,
        "failed": total - passed_count,
        "score": round((passed_count / total) * 100, 2),
        "results": results
    }


# ==========================================
# APTORYX AI - HIDDEN ALU TESTBENCH
# ==========================================

@app.post("/submit-verilog-alu")
async def submit_verilog_alu(request: VerilogALUSubmissionRequest):

    hidden_testbench = """
module testbench;

reg [3:0] A, B;
reg [1:0] Sel;
wire [4:0] Y;

alu4 uut(A, B, Sel, Y);

initial begin
    A = 5; B = 3; Sel = 0; #10;
    $display("A= 5 B= 3 Sel=00 Y=%2d", Y);

    A = 5; B = 3; Sel = 1; #10;
    $display("A= 5 B= 3 Sel=01 Y=%2d", Y);

    A = 5; B = 3; Sel = 2; #10;
    $display("A= 5 B= 3 Sel=10 Y=%2d", Y);

    A = 5; B = 3; Sel = 3; #10;
    $display("A= 5 B= 3 Sel=11 Y=%2d", Y);

    $finish;
end

endmodule
"""

    if contains_testbench(request.code):
        raise HTTPException(
            status_code=400,
            detail="Submit RTL design only. Testbench is provided by APTORYX AI."
        )

    execution_request = CodeExecutionRequest(
        language="Verilog",
        code=request.code + "\n" + hidden_testbench
    )

    result = await execute_verilog(execution_request)

    if result.get("exit_code") != 0:
        raise HTTPException(
            status_code=400,
            detail=result.get("stderr") or "Verilog compilation failed."
        )

    expected = [
        "A= 5 B= 3 Sel=00 Y= 8",
        "A= 5 B= 3 Sel=01 Y= 2",
        "A= 5 B= 3 Sel=10 Y= 1",
        "A= 5 B= 3 Sel=11 Y= 7"
    ]

    actual = [
        line.strip()
        for line in result.get("stdout", "").splitlines()
        if line.strip()
    ]

    results = []

    for index, expected_line in enumerate(expected):
        actual_line = actual[index] if index < len(actual) else ""

        passed = (
            len(actual) == len(expected)
            and actual_line == expected_line
        )

        results.append({
            "test_case": index + 1,
            "status": "Passed" if passed else "Failed",
            "expected_output": expected_line,
            "actual_output": actual_line
        })

    passed_count = sum(
        1 for item in results if item["status"] == "Passed"
    )

    return {
        "message": "Hidden ALU evaluation completed!",
        "total_test_cases": 4,
        "passed": passed_count,
        "failed": 4 - passed_count,
        "score": passed_count * 25,
        "results": results
    }

@app.post("/test-all-verilog-challenges")
async def test_all_verilog_challenges():

    challenges = {
        201: ("AND Gate", """module and_gate(input A, B, output Y);
assign Y = A & B;
endmodule"""),

        202: ("Half Adder", """module half_adder(input A, B, output Sum, Carry);
assign Sum = A ^ B;
assign Carry = A & B;
endmodule"""),

        203: ("OR Gate", """module or_gate(input A, B, output Y);
assign Y = A | B;
endmodule"""),

        204: ("NOT Gate", """module not_gate(input A, output Y);
assign Y = ~A;
endmodule"""),

        205: ("NAND Gate", """module nand_gate(input A, B, output Y);
assign Y = ~(A & B);
endmodule"""),

        206: ("NOR Gate", """module nor_gate(input A, B, output Y);
assign Y = ~(A | B);
endmodule"""),

        207: ("XOR Gate", """module xor_gate(input A, B, output Y);
assign Y = A ^ B;
endmodule"""),

        208: ("XNOR Gate", """module xnor_gate(input A, B, output Y);
assign Y = ~(A ^ B);
endmodule"""),

        209: ("2:1 Multiplexer", """module mux2(input A, B, S, output Y);
assign Y = S ? B : A;
endmodule"""),

        210: ("1:4 Demultiplexer", """module demux1to4(input D, input [1:0] S, output reg [3:0] Y);
always @(*) begin
Y = 4'b0000;
Y[S] = D;
end
endmodule"""),

        211: ("Full Adder", """module full_adder(input A, B, Cin, output Sum, Cout);
assign Sum = A ^ B ^ Cin;
assign Cout = (A & B) | (B & Cin) | (A & Cin);
endmodule"""),

        212: ("Half Subtractor", """module half_subtractor(input A, B, output Diff, Borrow);
assign Diff = A ^ B;
assign Borrow = ~A & B;
endmodule"""),

        213: ("Full Subtractor", """module full_subtractor(input A, B, Bin, output Diff, Bout);
assign Diff = A ^ B ^ Bin;
assign Bout = (~A & B) | (~(A ^ B) & Bin);
endmodule"""),

        214: ("4-bit Adder", """module adder4(input [3:0] A, B, output [4:0] Sum);
assign Sum = A + B;
endmodule"""),

        215: ("4:1 Multiplexer", """module mux4(input [3:0] D, input [1:0] S, output Y);
assign Y = D[S];
endmodule"""),

        216: ("4-bit Counter", """module counter4(input clk, reset, output reg [3:0] count);
always @(posedge clk or posedge reset) begin
if (reset) count <= 0;
else count <= count + 1;
end
endmodule"""),

        217: ("Shift Register", """module shift_register(input clk, reset, serial_in, output reg [3:0] Q);
always @(posedge clk or posedge reset) begin
if (reset) Q <= 4'b0000;
else Q <= {Q[2:0], serial_in};
end
endmodule"""),

        218: ("4-bit ALU", """module alu4(
input [3:0] A,
input [3:0] B,
input [1:0] Sel,
output reg [4:0] Y
);
always @(*) begin
case (Sel)
2'b00: Y = A + B;
2'b01: Y = A - B;
2'b10: Y = {1'b0, (A & B)};
2'b11: Y = {1'b0, (A | B)};
default: Y = 5'b00000;
endcase
end
endmodule""")
    }

    all_results = []
    total_passed = 0
    total_failed = 0
    total_test_cases = 0

    for problem_id, (title, code) in challenges.items():

        try:
            result = await submit_verilog_challenge(
                VerilogChallengeRequest(
                    problem_id=problem_id,
                    code=code
                )
            )

            total_passed += result["passed"]
            total_failed += result["failed"]
            total_test_cases += result["total_test_cases"]

            all_results.append({
                "problem_id": problem_id,
                "title": title,
                "status": "Passed" if result["failed"] == 0 else "Failed",
                "score": result["score"],
                "passed": result["passed"],
                "failed": result["failed"],
                "results": result["results"]
            })

        except Exception as exc:
            all_results.append({
                "problem_id": problem_id,
                "title": title,
                "status": "Error",
                "error": str(exc)
            })

    successful = sum(
        1 for item in all_results
        if item["status"] == "Passed"
    )

    return {
        "message": "APTORYX AI Bulk Verilog Evaluation Completed!",
        "total_challenges": len(challenges),
        "successful_challenges": successful,
        "failed_or_error_challenges": len(challenges) - successful,
        "total_test_cases": total_test_cases,
        "total_passed": total_passed,
        "total_failed": total_failed,
        "overall_score": round(
            (total_passed / total_test_cases) * 100, 2
        ) if total_test_cases else 0,
        "challenge_results": all_results
    }


# ==========================================
# APTORYX AI - MATLAB / OCTAVE EXECUTION API
# ==========================================

@app.post("/execute-octave")
async def execute_octave(request: CodeExecutionRequest):
    import subprocess
    import uuid

    allowed_languages = {
        "octave",
        "matlab",
        "matlab/octave",
        "matlab / octave"
    }

    if request.language.strip().lower() not in allowed_languages:
        raise HTTPException(
            status_code=400,
            detail="This endpoint supports MATLAB / Octave only."
        )

    filename = f"aptoryx_{uuid.uuid4().hex}.m"
    docker_path = f"/tmp/{filename}"

    def run_octave():
        try:
            write_result = subprocess.run(
                [
                    DOCKER_EXE,
                    "exec",
                    "-i",
                    "piston_api",
                    "sh",
                    "-c",
                    f"cat > {docker_path}"
                ],
                input=request.code,
                capture_output=True,
                text=True,
                timeout=10
            )

            if write_result.returncode != 0:
                return {
                    "stdout": "",
                    "stderr": write_result.stderr,
                    "exit_code": write_result.returncode
                }

            execution_result = subprocess.run(
                [
                    DOCKER_EXE,
                    "exec",
                    "-i",
                    "piston_api",
                    "octave",
                    "--no-gui",
                    "--quiet",
                    "--no-history",
                    docker_path
                ],
                input=request.stdin,
                capture_output=True,
                text=True,
                timeout=15
            )

            return {
                "message": (
                    "Octave execution completed!"
                    if execution_result.returncode == 0
                    else "Octave execution failed."
                ),
                "language": "GNU Octave",
                "stdout": execution_result.stdout,
                "stderr": execution_result.stderr,
                "output": execution_result.stdout,
                "exit_code": execution_result.returncode
            }

        except subprocess.TimeoutExpired:
            return {
                "stdout": "",
                "stderr": "Octave execution timed out.",
                "exit_code": 1
            }

        except Exception as error:
            raise error

        finally:
            subprocess.run(
                [
                    DOCKER_EXE,
                    "exec",
                    "piston_api",
                    "rm",
                    "-f",
                    docker_path
                ],
                capture_output=True,
                text=True,
                timeout=10
            )

    try:
        return await asyncio.to_thread(run_octave)

    except Exception as error:
        raise HTTPException(
            status_code=502,
            detail=f"Octave execution error: {str(error)}"
        )


# ==========================================
# APTORYX AI - OCTAVE CHALLENGE SUBMISSION
# ==========================================

@app.post("/submit-octave-challenge")
async def submit_octave_challenge(request: CodeSubmissionRequest):
    import subprocess
    import uuid
    import os

    allowed_languages = {
        "octave",
        "matlab",
        "matlab/octave",
        "matlab / octave"
    }

    if request.language.strip().lower() not in allowed_languages:
        raise HTTPException(
            status_code=400,
            detail="This endpoint supports MATLAB / Octave only."
        )

    if not request.test_cases:
        raise HTTPException(
            status_code=400,
            detail="At least one test case is required."
        )

    results = []

    def run_test(test_code, expected_output):
        filename = f"aptoryx_test_{uuid.uuid4().hex}.m"
        docker_path = f"/tmp/{filename}"

        try:
            write_result = subprocess.run(
                [
                    DOCKER_EXE, "exec", "-i",
                    "piston_api", "sh", "-c",
                    f"cat > {docker_path}"
                ],
                input=test_code,
                capture_output=True,
                text=True,
                timeout=10
            )

            if write_result.returncode != 0:
                return False, write_result.stderr

            execution = subprocess.run(
                [
                    DOCKER_EXE, "exec", "-i",
                    "piston_api", "octave",
                    "--no-gui", "--quiet",
                    "--no-history", docker_path
                ],
                capture_output=True,
                text=True,
                timeout=15
            )

            actual = execution.stdout.strip()
            expected = str(expected_output).strip()

            passed = (
                execution.returncode == 0
                and actual == expected
            )

            return passed, actual if execution.returncode == 0 else execution.stderr

        except subprocess.TimeoutExpired:
            return False, "Execution timed out."

        finally:
            subprocess.run(
                [
                    DOCKER_EXE, "exec",
                    "piston_api", "rm", "-f",
                    docker_path
                ],
                capture_output=True,
                text=True,
                timeout=10
            )

    for index, test_case in enumerate(request.test_cases, start=1):
        passed, actual_output = await asyncio.to_thread(
            run_test,
            request.code + "\n" + test_case.stdin,
            test_case.expected_output
        )

        results.append({
            "test_case": index,
            "passed": passed,
            "expected_output": str(test_case.expected_output).strip(),
            "actual_output": actual_output
        })

    total = len(results)
    passed_count = sum(1 for item in results if item["passed"])
    failed_count = total - passed_count
    score = round((passed_count / total) * 100, 2)

    return {
        "message": "Submission evaluated successfully!",
        "language": "GNU Octave",
        "total_tests": total,
        "passed": passed_count,
        "failed": failed_count,
        "score": score,
        "status": "Accepted" if failed_count == 0 else "Partially Accepted",
        "results": results
    }

@app.post("/ai-teach")
async def ai_teach(request: dict):
    import json

    category = str(request.get("category", "General")).strip()
    subject = str(request.get("subject", "")).strip()
    topic = str(request.get("topic", "")).strip()
    level = str(request.get("level", "Beginner")).strip()
    language = str(request.get("language", "English")).strip()

    if not subject or not topic:
        raise HTTPException(
            status_code=400,
            detail="Please provide a subject and topic."
        )

    prompt = f"""
You are APTORYX AI, an expert interactive visual teacher.

Teach the student as if conducting a live animated whiteboard lesson.


DEEP, CLEAR AND STUDENT-FRIENDLY EXPLANATION RULES:

- Explain every concept like an excellent personal teacher, not like a dictionary or textbook.
- Start with a simple meaning, then gradually build deeper understanding.
- Explain WHY the concept exists, WHAT it does, and HOW it works.
- Break difficult concepts into small logical steps. Never skip important reasoning.
- Explain every new technical term in simple language before using it repeatedly.
- Use realistic examples from daily life, cricket, football, buses, mobile phones and engineering wherever relevant.
- Connect every real-life example to the actual scientific or technical principle.
- For formulas, explain every variable, its meaning, unit, purpose and relationship with other variables.
- For numerical problems, show the given values, formula selection, substitution, calculation and final answer with units.
- For scientific and engineering topics, explain the underlying working principle and cause-and-effect relationship.
- For processes, explain what happens first, next and finally.
- Explain common student misunderstandings and clearly correct them.
- Connect the narration to the diagram: explain each important component when it appears visually.
- Never introduce a diagram component, formula or technical term without explaining its relevance.
- Include practical applications and explain where the concept is used in real life.
- End each major concept with a short recap of the most important learning points.
- Avoid vague statements, unexplained conclusions, unnecessary repetition and filler sentences.
- Prefer clear, complete explanations over artificially short answers.

EXPLANATION DEPTH BY STUDENT LEVEL:

BEGINNER:
- Assume the student is learning the topic for the first time.
- Use familiar words, simple definitions and step-by-step explanations.
- Explain basic terms before introducing advanced terminology.
- Use at least one relatable example for each major concept.
- Do not skip foundational concepts.

INTERMEDIATE:
- Explain the working mechanism and relationships between concepts.
- Include relevant formulas, practical examples and step-by-step applications.
- Explain why each step happens, not only what happens.
- Connect foundational knowledge to practical applications.

ADVANCED:
- Explain deeper technical principles, mathematical reasoning and derivations wherever relevant.
- Discuss assumptions, constraints, edge cases and limitations.
- Include engineering or industry applications where relevant.
- Explain how changing important parameters affects the outcome.
- Maintain technical accuracy without sacrificing clarity.

The selected student level must control the actual depth of every lesson step.
Do not give the same shallow explanation for all three levels.


CATEGORY: {category}
SUBJECT: {subject}
TOPIC: {topic}
LEVEL: {level}
LANGUAGE: {language}


TEACHING RULES:
1. Act like a friendly, funny and highly intelligent personal teacher.
2. Talk to the student like a supportive friend, never like a boring lecturer.
3. Use simple everyday language and short, natural spoken sentences.
4. Start with an interesting question, surprising fact, funny situation or real-life example.
5. Explain concepts using relatable examples from cricket, football, bikes, buses, mobile phones, cooking, movies and daily life whenever relevant.
6. Add occasional light, appropriate jokes and friendly reactions. Do not overuse jokes.
7. Teach one small concept at a time.
8. After explaining an important concept, ask the student a short interactive question.
9. Questions must test understanding, not just memorization.
10. Include questions naturally in the narration, and wait for the student to respond before continuing when the question requires an answer.
11. Give hints when the student struggles. Never insult or discourage the student.
12. If the student gives a wrong answer, explain the mistake patiently and give another relatable example.
13. If the student gives a correct answer, appreciate them naturally and continue.
14. Use visual board actions to support every important explanation.
15. Create topic-specific cartoon characters and animated actions wherever they help explain a concept.
16. Choose cartoon objects that directly match the topic, such as buses, students, planets, animals, cells, molecules or machines.
17. Describe clear actions such as walking, running, jumping, rotating, bouncing, moving or interacting.
18. Use cartoons to demonstrate the concept, not merely decorate the board.
19. Make cartoon scenes scientifically accurate and suitable for the student's level.
20. Connect each new concept with the previous concept.
21. Make the lesson feel like a continuous live conversation rather than disconnected slides.
22. Use simple {language} throughout the narration.
23. Include at least 6 meaningful teaching steps.
24. Include a final checkpoint question.
25. Every teaching step must include exactly one MCQ question.
26. Every MCQ must contain exactly 4 distinct options.
27. Only one option must be correct.
28. The correct_answer must exactly match one of the 4 options.
29. Include an explanation for the correct answer.
30. Ask the question after explaining the concept.
31. Never invent facts, formulas or scientific explanations.
32. Avoid repeating the same explanation or joke.
33. Make examples appropriate for the student's {level} level.

INTERACTIVE TEACHING STYLE:
- Use friendly phrases naturally, such as "Hey, imagine this!", "Nice try!", "Exactly!", "Let's try something fun!", and "No worries, let's understand it together!"
- Ask a question after explaining a concept, not only at the end.
- Use practical situations the student can visualize.
- Keep narration conversational and suitable for voice playback.
- Each step should have a clear teaching purpose.
- Do not reveal the answer immediately after asking a question.
- Do not put multiple unanswered questions in one step.
- Make the student feel involved in the learning process.


BOARD ACTION TYPES:
- write: display and write text on board.
- equation: display a mathematical or scientific formula.
- diagram: draw a labelled diagram.
- flowchart: draw connected process blocks.
- graph: draw a graph with labelled axes.
- highlight: highlight an important concept.

Return ONLY valid JSON in this exact structure:

{{
  "lesson_title": "Lesson title",
  "subject": "{subject}",
  "topic": "{topic}",
  "language": "{language}",
  "steps": [
    {{
       "step_number": 1,
      "heading": "Step heading",
      "narration": "Complete spoken explanation for this step",
      "question": {{
    "question": "Ask one concept-related question",
    "options": [
        "Option A",
        "Option B",
        "Option C",
        "Option D"
    ],
    "correct_answer": "Option A",
    "explanation": "Explain why this answer is correct"
}},
      "board_action": {{
        "type": "write",
        "title": "Board heading",
        "content": "Text or equation to display",
        "description": "Detailed instructions for drawing this visual"
      }},
      "rough_notes": [
        {{
          "text": "F = m × a",
          "x": 100,
          "y": 330,
          "start_percent": 35,
          "color": "#fbbf24",
          "style": "formula"
        }}
      ],
      "visual_elements": [
        {{
          "type": "text",
          "x": 100,
          "y": 80,
          "text": "Example text",
          "color": "#ffffff",
          "fontSize": 24
        }},
        {{
          "type": "line",
          "x1": 100,
          "y1": 150,
          "x2": 300,
          "y2": 150,
          "color": "#a78bfa",
          "strokeWidth": 3
        }},
        {{
          "type": "circle",
          "cx": 200,
          "cy": 220,
          "r": 40,
          "color": "#22d3ee",
          "label": "Example"
        }},
        {{
          "type": "rect",
          "x": 350,
          "y": 150,
          "width": 180,
          "height": 70,
          "color": "#a78bfa",
          "label": "Process"
        }},
        {{
          "type": "cartoon",
          "character": "person",
          "x": 200,
          "y": 180,
          "color": "#fbbf24",
          "label": "Moving person"
        }}
      ]
    }}
  ],
  "checkpoint": {{
    "question": "Question for the student",
    "options": ["Option A", "Option B", "Option C", "Option D"],
    "correct_answer": "Option A",
    "explanation": "Explain the correct answer"
  }}
}}

Generate at least 6 meaningful teaching steps.
For diagrams, describe the shapes, positions, labels and connections
clearly so the frontend can animate them.
ANIMATION TIMING AND LIVE TEACHING:
- Treat narration as a timeline from 0 to 100 percent.
- Every visual element should include start_percent and end_percent.
- Use approximate narration positions, matching the order in which concepts are spoken.
- Start an animation when its related concept is being explained.
- Keep an element visible until its explanation is complete.
- Use different timing for different actions; do not animate everything simultaneously.
- Use rough_notes to write formulas, short calculations, arrows and highlights progressively.
- Each rough note must include text, x, y, start_percent, color and style.
- Use styles: handwritten, formula, highlight or arrow.
- Keep notes readable and avoid overcrowding the board.
- Create cause-and-effect cartoon scenes that match the narration.
- Example: for inertia, show a moving bus, then the bus stopping, while the passenger leans forward.
- For falling objects, show the object moving downward with gravity.
- For electric current, show electrons flowing through a circuit.
- Make diagrams visually clear with labels, arrows and meaningful spacing.
- Timing percentages are approximate estimates, not exact word-level speech timestamps.

PROFESSIONAL DIAGRAM LAYOUT AND SPACING:
- Treat the 800x450 SVG as a dedicated diagram canvas. rough_notes are rendered separately below it; never position notes as diagram labels.
- Keep important diagram content inside a safe area: x=40..760 and y=35..405.
- Design one coherent, centered diagram per teaching step. Do not scatter unrelated objects around the canvas.
- Reserve clear space between components. Avoid overlapping shapes, labels, arrows, lines, cartoons and graph axes.
- Place each label close to the component it identifies, but never on top of the component or another label.
- Use short, readable labels. Break complex explanations into separate lesson steps instead of squeezing text into one diagram.
- Use consistent spacing, alignment, scale, line direction and color meaning throughout each diagram.
- Connect related components with clear arrows or lines. Ensure connectors meet the correct component edges and do not cross labels.
- For circuits, show a physically meaningful connected circuit with clearly identifiable nodes and component labels.
- For graphs, keep axes, units, tick labels and plotted curves distinct and readable.
- For flowcharts, align nodes in a clear sequence and keep decision branches separated.
- For cartoons, keep characters away from technical labels and important diagram connections.
- Prefer fewer accurate, well-spaced elements over many crowded elements.
- Ensure the diagram directly illustrates the current narration. Do not use generic decorative layouts.

UNIVERSAL SUBJECT-SPECIFIC VISUAL TEACHING:
- Every lesson must use meaningful visual teaching aids wherever the concept benefits from visualization. Do not restrict visuals to Physics.
- Select diagram types based on the actual subject and topic. Never use the same generic diagram for every subject.
- Use these frontend-supported visual types:
  text, line, arrow, circle, rect, graph, waveform, flowchart_node, logic_gate, cartoon.
- For graph and waveform, provide points as an array of coordinate objects with x and y values. Use graph for plotted relationships and waveform for changing signals.
- For graph, include xLabel, yLabel, width, height and a meaningful title where useful.
- For flowchart_node, use shape values rectangle, diamond or terminal. Connect nodes using separate line or arrow elements.
- For logic_gate, use gate values AND, OR, NOT, NAND, NOR or BUFFER. Add meaningful labels and input/output connections using lines.
- Use line, arrow, circle and rect to construct technical diagrams. Give every element meaningful positions, colors and labels.
- Keep every coordinate within the 800x450 whiteboard.
- Every visual element must include start_percent and end_percent to synchronize with narration.
- Reveal complex diagrams progressively in the order the teacher explains them.
- Do not overcrowd the whiteboard. Split complex diagrams across lesson steps.

SUBJECT-SPECIFIC VISUAL RULES:
- Mathematics: draw coordinate axes, functions, curves, bar graphs, geometry, triangles, circles, angles, number lines and formula derivations. Use graph for plotted functions and label important points.
- Physics: show motion, forces, free-body diagrams, circuits, energy transformations, ray diagrams, waveforms and experiments. Use cartoons only when movement helps explain a concept.
- Biology: draw labelled cells, organelles, organs, body systems, DNA, food chains and biological processes. Use heart and blood_cell cartoons when circulation or heartbeat is explained.
- Chemistry: show atomic structures, electron shells, molecular structures, bonds, chemical reactions and reaction sequences. Use atom and molecule cartoons when their movement helps explain the concept.
- Geography: draw maps, layers of Earth, landforms, climate diagrams, water cycle and environmental processes.
- History: use chronological timelines, labelled historical stages and meaningful event sequences.
- Computer Science and IT: draw algorithm flowcharts, decision trees, data structures, networks, database relationships, software architecture and program execution flows.
- ECE and EEE: draw circuit connections, resistors, capacitors, diodes, transistors, microcontrollers, signal paths, current flow and labelled waveforms.
- VLSI: draw logic gates, Boolean logic, transistor-level concepts, CMOS structures and chip architecture. Use logic_gate elements for supported gates.
- Embedded Systems: draw microcontroller blocks, sensors, actuators, pin connections, signal flow and control loops.
- Mechanical Engineering: draw machine components, gears, levers, forces, motion, mechanisms and labelled engineering diagrams.
- Civil Engineering: draw structural layouts, beams, columns, foundations, load paths and construction stages.
- AI and Machine Learning: draw neural network layers, nodes, connections, data pipelines, model training and prediction flows.
- Data Science: show datasets, charts, distributions, processing pipelines and statistical relationships.
- Commerce and Accounting: show journal entries, ledgers, balance sheets, debit-credit layouts and financial calculations.
- Economics: draw demand-supply curves, market equilibrium, cost curves and economic flow diagrams.
- Business and Management: show organisational structures, business processes, workflows and decision diagrams.
- Other subjects: identify the actual topic and create the most suitable accurate labelled diagram, timeline, chart, process or handwritten notes.

VISUAL ACCURACY:
- Prefer technically accurate diagrams over decorative cartoons for engineering and scientific topics.
- Label important components, connections, axes, units, directions and values.
- For circuits, ensure connections and signal paths are logically meaningful.
- For graphs, ensure plotted points and axes represent the concept being taught.
- For flowcharts, ensure the sequence and decision branches are logically correct.
- For formulas, show derivation steps progressively using rough_notes.
- Never invent technical connections or misleading scientific illustrations.
- If a topic is mainly theoretical, use teacher-style handwritten notes, highlights, timelines and concept maps instead of irrelevant animations.

For topic-specific animated cartoons:
- Generate meaningful cartoon elements inside visual_elements.
- Every cartoon must visually demonstrate the current lesson concept.
- Use only these character types:
  person, bus, planet, sun, heart, blood_cell, molecule, atom.
- Every cartoon must include character, x, y and a meaningful label.
- Add an action field wherever movement helps explain the concept.
- Use only these actions:
  move-left, move-right, walk, run, rotate, beat,
  flow, pulse, orbit, bounce, brake, lean-forward,
  lean-back, wheel-spin, collide, fall, contract,
  expand, electron-flow, vibrate.
- Each cartoon element must include start_percent and end_percent.
- Use multiple timed elements for sequential actions.
- Physics: bus moves with move-right and wheel-spin;
  when braking is narrated, use brake; passenger uses
  lean-forward during inertia explanation. Use fall for
  falling objects and collide for collisions.
- Biology: heart uses beat or contract; blood cells use
  flow; show separate timed elements for circulation.
- Solar system: sun and planets use orbit or rotate.
- Chemistry: molecules use collide, vibrate or bounce;
  atoms use rotate; show interactions in narration order.
- Electronics: atoms or suitable visual elements use
  electron-flow to demonstrate current direction.
- Do not show an action before its narration begins.
- Do not animate every object continuously when the
  narration describes a specific one-time event.
- Keep each action duration aligned with the concept
  being explained and use sequential timing.
- Match the cartoon action to the spoken narration.
- Position all elements within the 800x450 whiteboard.
- Use clear labels, meaningful spacing and scientifically
  accurate illustrations.
- Never generate unrelated decorative cartoons.
- Do not use the same generic cartoon for every subject.
"""

    try:
        response = None
        model_errors = []

        for model in ("gemini-3.5-flash-lite", "gemini-3.8-flash"):
            try:
                print(f"Trying AI teaching model: {model}", flush=True)

                response = await generate_with_retry(
                    model=model,
                    contents=prompt,
                    attempts=2
                )

                if not response or not getattr(response, "text", None):
                    raise ValueError(f"{model} returned an empty response.")

                print(f"AI teaching model selected: {model}", flush=True)
                break

            except Exception as model_error:
                model_errors.append(f"{model}: {model_error}")
                print(f"AI teaching model failed: {model_error}", flush=True)
                response = None

        if response is None:
            raise RuntimeError(
                "All AI teaching models failed. " + " | ".join(model_errors)
            )

        raw_text = response.text.strip()

        if raw_text.startswith("```"):
            raw_text = raw_text.split("\n", 1)[1]
            raw_text = raw_text.rsplit("```", 1)[0].strip()

        lesson_data = json.loads(raw_text)

        # Validate and normalize AI-generated classroom visuals
        def clamp_visual_number(value, minimum, maximum, default):
            try:
                number = float(value)
                if not math.isfinite(number):
                    return default
                return max(minimum, min(maximum, number))
            except (TypeError, ValueError):
                return default

        for step in lesson_data.get("steps", []):
            if not isinstance(step, dict):
                continue

            visual_elements = step.get("visual_elements", [])
            if isinstance(visual_elements, list):
                for item in visual_elements:
                    if not isinstance(item, dict):
                        continue

                    for field in ("x", "cx", "x1", "x2"):
                        if field in item:
                            item[field] = clamp_visual_number(item[field], 0, 800, 0)

                    for field in ("y", "cy", "y1", "y2"):
                        if field in item:
                            item[field] = clamp_visual_number(item[field], 0, 450, 0)

                    # Validate graph and waveform point coordinates
                    if item.get("type") in ("graph", "waveform"):
                        points = item.get("points", [])
                        if isinstance(points, list):
                            safe_points = []
                            for point in points[:100]:
                                if not isinstance(point, dict):
                                    continue
                                safe_points.append({
                                    "x": clamp_visual_number(point.get("x"), 0, 800, 0),
                                    "y": clamp_visual_number(point.get("y"), 0, 450, 0)
                                })
                            item["points"] = safe_points

                    # Keep diagram dimensions inside the whiteboard
                    if "width" in item:
                        item["width"] = clamp_visual_number(
                            item["width"], 1, max(1, 800 - item.get("x", 0)), 100
                        )
                    if "height" in item:
                        item["height"] = clamp_visual_number(
                            item["height"], 1, max(1, 450 - item.get("y", 0)), 60
                        )

                    if "start_percent" in item or "end_percent" in item:
                        start = clamp_visual_number(item.get("start_percent", 0), 0, 99.9, 0)
                        end = clamp_visual_number(item.get("end_percent", 100), 0, 100, 100)

                        if end <= start:
                            end = min(100, start + 1)

                        item["start_percent"] = start
                        item["end_percent"] = end

            rough_notes = step.get("rough_notes", [])
            if isinstance(rough_notes, list):
                for note in rough_notes:
                    if not isinstance(note, dict):
                        continue

                    note["x"] = clamp_visual_number(note.get("x"), 0, 800, 80)
                    note["y"] = clamp_visual_number(note.get("y"), 0, 450, 350)
                    note["start_percent"] = clamp_visual_number(
                        note.get("start_percent", 0), 0, 100, 0
                    )

        if not isinstance(lesson_data.get("steps"), list):
            raise ValueError("Invalid lesson steps returned by AI.")

        if not lesson_data["steps"]:
            raise ValueError("AI returned no teaching steps.")

        return {
            "message": "Interactive AI lesson generated successfully!",
            "lesson": lesson_data
        }

    except Exception as error:
        print(f"AI teaching error: {error}")

        raise HTTPException(
            status_code=502,
            detail="Unable to generate the interactive lesson. Please try again."
        )

@app.post("/explain-code")
async def explain_code(request: CodeExplanationRequest):
    if not request.code.strip():
        raise HTTPException(
            status_code=400,
            detail="Please provide code to explain."
        )

    prompt = f"""
You are a very friendly programming teacher.

Explain the following code in {request.explanation_language}.

Programming language: {request.language}

Code:
{request.code}

IMPORTANT INSTRUCTIONS:
1. Explain in extremely simple beginner-friendly language.
2. Explain what the code does overall.
3. Explain the code line by line.
4. Explain WHY each important line is needed.
5. Use simple daily-life examples and comparisons.
6. Explain how the code works step by step.
7. Explain the output with an example, if possible.
8. Explain difficult programming words in simple language.
9. Do not skip important lines.
10. Do not invent code or claim an output without checking the logic.

Use clear headings and readable formatting.
Keep the explanation detailed but easy to understand.
"""

    try:
        response = await generate_with_retry(
            model="gemini-3.5-flash-lite",
            contents=prompt
        )

        explanation = response.text

        if not explanation:
            raise ValueError("AI returned an empty explanation.")

        return {
            "message": "Code explanation generated successfully!",
            "language": request.language,
            "explanation_language": request.explanation_language,
            "explanation": explanation
        }

    except Exception as error:
        print(f"Code explanation error: {error}")
        raise HTTPException(
            status_code=502,
            detail="Unable to generate code explanation. Please try again."
        )


@app.post("/voice-tutor")
async def voice_tutor(request: VoiceTutorRequest):


    history_text = ""

    for message in request.conversation_history[-12:]:
        role = message.get("role", "student")
        content = message.get("content", "")

        if content.strip():
            history_text += f"\n{role}: {content}"

    student_message = request.student_message.strip()

    if student_message == "__NO_ANSWER_TIMEOUT__":
        current_task = """
The student did not answer within 10 seconds.
Do not ask another question.
Look at the previous AI tutor question.
Give the correct answer simply and step by step.
Be friendly and encouraging.
"""

    elif (
        student_message
        and not request.code.strip()
        and not any(
            message.get("role") in ("student", "user")
            for message in request.conversation_history
        )
    ):
        current_task = f"""
The student wants to learn this programming topic:
{student_message}

IMPORTANT: This is a NEW TOPIC LESSON REQUEST, NOT a student's answer.

Teach from absolute beginner level:
1. Start with a simple real-life analogy.
2. Explain the concept in very simple words.
3. Build a tiny program step by step.
4. Explain every code line as it is introduced.
5. Use board_steps to show the analogy, concept, code and explanation.
6. Ask exactly one short question to check understanding.
7. Be friendly, patient and encouraging. Never assume prior knowledge.
"""

    elif student_message:
        current_task = f"""
The student has provided this answer:
{student_message}

Evaluate the answer using the previous conversation.

1. Appreciate the student's effort.
2. Identify correct points.
3. Explain mistakes politely.
4. Give the correct answer step by step.
5. Use a daily-life example when helpful.

Analyze understanding level and answer accuracy.
Ask only one follow-up question at a time.
"""

    else:
        current_task = """
This is the beginning of the voice conversation.

Greet the student warmly.
Ask one simple coding-related question or ask
which part of the selected code they want to understand.
Do not explain the entire code immediately.
"""

    prompt = f"""
You are APTORYX, a friendly personal AI coding tutor
and an expert classroom teacher.

Programming language: {request.language}
Student preferred language: {request.explanation_language}
Tutor language locale: {request.tutor_language}

IMPORTANT LANGUAGE RULES:

1. You MUST generate the entire reply in:
   {request.explanation_language}

2. If the selected language is Telugu:
   - Speak completely in natural conversational Telugu.
   - Use simple Telugu words that students can easily understand.
   - Explain technical concepts in Telugu.
   - Keep programming keywords, code, and technical terms in English.
   - Do not give explanations in English sentences.

3. If the selected language is Hindi:
   - Explain completely in simple conversational Hindi.
   - Keep programming keywords and code in English.

4. If the selected language is English:
   - Explain in simple conversational English.

5. Apply the same selected language rules to board_steps.

6. Never change the selected language unless the student changes it.

SELECTED CODE:
{request.code}

PREVIOUS CONVERSATION:
{history_text}

CURRENT TASK:
{current_task}

YOUR OUTPUT MUST CONTAIN TWO PARTS:

1. reply:
The exact natural spoken explanation for the AI voice.
Use simple conversational language.
Do not use Markdown.
Do not include stage directions.

2. board_steps:
Create short, ordered writing instructions for a live
digital classroom whiteboard.

The teacher should appear to write with a pen progressively.

Use these step types:
- heading: Write a topic heading.
- text: Write a short explanation.
- code: Write a code line.
- formula: Write a formula or calculation.
- diagram: Draw a simple diagram description.
- arrow: Draw a connecting arrow.
- highlight: Highlight important words.
- underline: Underline important content.
- circle: Circle important content.
- box: Draw a box around important content.

BOARD RULES:
- Create 3 to 8 useful steps when explanation is needed.
- Keep each step short and easy to understand.
- Use the selected tutor language for explanations.
- Keep programming keywords in English.
- Follow the order in which the teacher explains.
- Do not invent code or incorrect formulas.
- For a greeting or a simple question, return only
  1 or 2 useful board steps.
- Do not create unnecessary decorations.

RETURN ONLY VALID JSON.
Use exactly this structure:

{{
    "reply": "Natural spoken explanation",
    "board_steps": [
        {{
            "type": "heading",
            "text": "Topic heading"
        }},
        {{
            "type": "text",
            "text": "Short explanation"
        }},
        {{
            "type": "code",
            "text": "print('Hello')"
        }}
    ]
}}
"""

    try:
        start_time = time.time()

        response = await generate_with_retry(
            model="gemini-3.5-flash-lite",
            contents=prompt
        )

        print(
            "GEMINI RESPONSE TIME:",
            round(time.time() - start_time, 2),
            "seconds"
        )

        raw_response = response.text

        if not raw_response:
            raise ValueError("AI returned an empty voice tutor response.")

        try:
            tutor_data = parse_json_response(raw_response)

            if not isinstance(tutor_data, dict):
                raise ValueError("Invalid tutor response format.")

            reply = str(tutor_data.get("reply", "")).strip()
            board_steps = tutor_data.get("board_steps", [])

            if not isinstance(board_steps, list):
                board_steps = []

        except Exception:
            print("Board JSON parsing failed. Using voice-only fallback.")
            reply = raw_response.strip()
            board_steps = []

        if not reply:
            raise ValueError("AI returned an empty tutor reply.")

        return {
            "message": "Voice tutor response generated successfully!",
            "reply": reply,
            "board_steps": board_steps,
            "explanation_language": request.explanation_language
        }

    except Exception as error:
        print(f"Voice tutor error: {error}")

        raise HTTPException(
            status_code=502,
            detail="Voice tutor is temporarily unavailable. Please try again."
        )

@app.get("/available-voices")
async def available_voices():
    try:
        voices = await edge_tts.list_voices()

        return [
            {
                "name": voice["ShortName"],
                "locale": voice["Locale"],
                "gender": voice["Gender"],
                "friendly_name": voice["FriendlyName"]
            }
            for voice in voices
        ]

    except Exception as error:
        print(f"Voice list error: {error}")
        raise HTTPException(
            status_code=502,
            detail="Unable to load available voices."
        )

@app.post("/ai-teach-chat")
async def ai_teach_chat(request: dict):
    import json

    subject = str(request.get("subject", "General"))
    topic = str(request.get("topic", "General"))
    level = str(request.get("level", "Beginner"))
    language = str(request.get("language", "English"))
    current_explanation = str(request.get("current_explanation", ""))
    question = str(request.get("question", ""))
    correct_answer = str(request.get("correct_answer", ""))
    student_answer = str(request.get("student_answer", ""))

    if not student_answer.strip():
        raise HTTPException(
            status_code=400,
            detail="Please provide your answer."
        )

    prompt = f"""
You are APTORYX AI, a friendly personal teacher and learning buddy.

SUBJECT: {subject}
TOPIC: {topic}
STUDENT LEVEL: {level}
LANGUAGE: {language}

CURRENT EXPLANATION:
{current_explanation}

QUESTION ASKED:
{question}

STUDENT ANSWER:
{student_answer}

CORRECT ANSWER KEY:
{correct_answer}

YOUR TASK:
1. Compare the student's selected option with the CORRECT ANSWER KEY.
2. Mark it correct ONLY when it matches the correct answer exactly (ignore letter case and surrounding spaces).
3. If it does not match, mark it incorrect. Never guess or accept a different option.
3. Respond like a friendly, funny and supportive human teacher.
4. If correct, appreciate the student naturally.
5. If partially correct, appreciate what is right and explain what is missing.
6. If incorrect, never criticize. Give a simple hint and explain using a real-life example.
7. Ask only ONE follow-up question at a time.
8. Keep the conversation engaging and natural.
9. Use simple {language}.
10. Continue teaching the same topic without unnecessarily restarting.
11. Never invent facts.
12. Do not reveal the answer immediately when a hint would help the student learn.

Return ONLY valid JSON:

{{
    "answer_status": "correct",
    "teacher_reply": "Your friendly spoken response",
    "next_question": "One relevant follow-up question",
    "continue_lesson": true
}}

answer_status must be one of:
correct, partially_correct, incorrect

If answer_status is "correct":
- Praise the student briefly.
- Set continue_lesson to true.
- Do not ask another question here.
- Tell the student that the next concept will begin.

If answer_status is "partially_correct":
- Explain what is missing using a simple example.
- Set continue_lesson to false.
- Ask one short retry question in next_question.

If answer_status is "incorrect":
- Give a friendly hint without revealing the full answer.
- Set continue_lesson to false.
- Ask one simple retry question in next_question.

Never set continue_lesson to true for partially_correct or incorrect answers.
Keep teacher_reply conversational and suitable for voice playback.
"""

    try:
        response = await generate_with_retry(
            model="gemini-3.5-flash-lite",
            contents=prompt
        )

        raw_text = response.text.strip()
        is_correct = (
            student_answer.strip().casefold()
            == correct_answer.strip().casefold()
        )
        if raw_text.startswith("```"):
            raw_text = raw_text.split("\n", 1)[1]
            raw_text = raw_text.rsplit("```", 1)[0].strip()

        result = json.loads(raw_text)

        if correct_answer:
            if is_correct:
                result["answer_status"] = "correct"
                result["teacher_reply"] = (
                    "Excellent! That's absolutely correct! "
                    "Well done! Let's move to the next concept."
                )
                result["next_question"] = ""
                result["continue_lesson"] = True
            else:
                result["answer_status"] = "incorrect"
                result["teacher_reply"] = (
                    "Nice try! Think about the explanation once again. "
                    "Here's a hint: connect it to a real-life example."
                )
                result["continue_lesson"] = False

        return {
            "message": "AI teacher response generated successfully!",
            "answer_status": result.get("answer_status", "incorrect"),
            "teacher_reply": result.get("teacher_reply", ""),
            "next_question": result.get("next_question", ""),
            "continue_lesson": result.get("continue_lesson", True)
        }

    except HTTPException:
        raise

    except Exception as error:
        print(f"AI teacher chat error: {error}")
        raise HTTPException(
            status_code=500,
            detail="Unable to generate the teacher response."
        )

@app.post("/generate-voice")
async def generate_voice(request: VoiceAudioRequest):

    try:
        voices = await edge_tts.list_voices()

        allowed_voices = {
            voice["ShortName"]
            for voice in voices
        }

        if request.voice not in allowed_voices:
            raise HTTPException(
                status_code=400,
                detail="Unsupported voice selection."
            )

        communicate = edge_tts.Communicate(
            text=request.text,
            voice=request.voice,
            rate="-5%",
            pitch="+0Hz"
        )

        audio_data = b""

        async for chunk in communicate.stream():
            if chunk["type"] == "audio":
                audio_data += chunk["data"]

        if not audio_data:
            raise ValueError("Voice audio generation failed.")

        return Response(
            content=audio_data,
            media_type="audio/mpeg"
        )

    except HTTPException:
        raise

    except Exception as error:
        print(f"Voice generation error: {error}")
        raise HTTPException(
            status_code=502,
            detail="Unable to generate voice audio. Please try again."
        )
