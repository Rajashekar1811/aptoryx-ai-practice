import os
import json
import sqlite3
import asyncio
import urllib.request
import urllib.error
import re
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

app.add_middleware(
    CORSMiddleware,
   allow_origins=[
    "http://localhost:5173",
    "http://localhost:5174",
    "https://aptoryx-ai-practice.vercel.app",
    "https://localhost",
    "capacitor://localhost",
],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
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

class CodeExecutionRequest(BaseModel):
    language: str = Field(min_length=1, max_length=30)
    version: str = Field(default="*", max_length=30)
    code: str = Field(min_length=1, max_length=20000)
    stdin: str = Field(default="", max_length=5000)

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
            "compile_stderr": compile_stderr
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
