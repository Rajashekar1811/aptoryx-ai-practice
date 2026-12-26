import { useEffect, useMemo, useState } from 'react'
import { UserRound, Mail, Languages, Volume2, Crown, ShieldCheck, LogOut, Save } from 'lucide-react'

const API_URL = 'http://127.0.0.1:8001'

function Profile({ student, onLogout, tutorLanguage, setTutorLanguage, tutorVoice, setTutorVoice }) {
  const [voices, setVoices] = useState([])
  const [loadingVoices, setLoadingVoices] = useState(true)
  const [voiceError, setVoiceError] = useState('')
  const [saved, setSaved] = useState(false)

  useEffect(() => {
    let active = true

    fetch(`${API_URL}/available-voices`)
      .then(response => {
        if (!response.ok) throw new Error('Unable to load voices')
        return response.json()
      })
      .then(data => {
        if (active) setVoices(data)
      })
      .catch(() => {
        if (active) setVoiceError('Voice list could not be loaded. Please check backend.')
      })
      .finally(() => {
        if (active) setLoadingVoices(false)
      })

    return () => { active = false }
  }, [])

  const languages = useMemo(() => {
    const unique = [...new Set(voices.map(voice => voice.locale))]
    return unique.sort()
  }, [voices])

  const selectedVoice = voices.find(voice => voice.name === tutorVoice)
  const gender = selectedVoice?.gender || 'Male'

  const changeLanguage = (locale) => {
    setTutorLanguage(locale)
    const matchingVoice = voices.find(voice => voice.locale === locale && voice.gender === gender)
      || voices.find(voice => voice.locale === locale)
    if (matchingVoice) setTutorVoice(matchingVoice.name)
    setSaved(false)
  }

  const changeGender = (nextGender) => {
    const matchingVoice = voices.find(voice => voice.locale === tutorLanguage && voice.gender === nextGender)
    if (matchingVoice) {
      setTutorVoice(matchingVoice.name)
      setSaved(false)
    }
  }

  const savePreferences = () => {
    localStorage.setItem('aptoryx_tutor_language', tutorLanguage)
    localStorage.setItem('aptoryx_tutor_voice', tutorVoice)
    setSaved(true)
  }

  const initials = (student?.name || 'Student')
    .split(' ')
    .filter(Boolean)
    .map(part => part[0])
    .slice(0, 2)
    .join('')
    .toUpperCase()

  return (
    <div className="profile-page">
      <section className="profile-hero">
        <div className="profile-large-avatar">{initials}</div>
        <div>
          <span className="profile-eyebrow">ACCOUNT SETTINGS</span>
          <h2>{student?.name || 'Student'}</h2>
          <p>Manage your APTORYX AI account and preferences.</p>
        </div>
        <span className="profile-plan-badge">{student?.account_type || 'Free Plan'}</span>
      </section>

      <section className="profile-card">
        <div className="profile-card-heading">
          <UserRound size={19} />
          <div><h3>Personal Information</h3><p>Your registered account details</p></div>
        </div>
        <div className="profile-detail-grid">
          <div className="profile-detail">
            <label>FULL NAME</label>
            <div><UserRound size={16} />{student?.name || 'Not available'}</div>
          </div>
          <div className="profile-detail">
            <label>REGISTERED EMAIL</label>
            <div><Mail size={16} />{student?.email || 'Not available'}</div>
          </div>
        </div>
      </section>

      <section className="profile-card">
        <div className="profile-card-heading">
          <Volume2 size={19} />
          <div><h3>AI Tutor Preferences</h3><p>Choose your preferred language and voice</p></div>
        </div>

        {loadingVoices ? <p className="profile-muted">Loading available languages and voices...</p> : (
          <>
            <div className="profile-setting">
              <label htmlFor="profile-language">AI TUTOR LANGUAGE</label>
              <select id="profile-language" value={tutorLanguage} onChange={event => changeLanguage(event.target.value)}>
                {!languages.includes(tutorLanguage) && <option value={tutorLanguage}>{tutorLanguage}</option>}
                {languages.map(locale => <option key={locale} value={locale}>{locale}</option>)}
              </select>
            </div>

            <div className="profile-setting">
              <label>AI TUTOR VOICE</label>
              <div className="profile-gender-options">
                <button type="button" className={gender === 'Male' ? 'selected' : ''} onClick={() => changeGender('Male')}>
                  Male Voice
                </button>
                <button type="button" className={gender === 'Female' ? 'selected' : ''} onClick={() => changeGender('Female')}>
                  Female Voice
                </button>
              </div>
              {!voices.some(voice => voice.locale === tutorLanguage && voice.gender === 'Male') &&
                !voices.some(voice => voice.locale === tutorLanguage && voice.gender === 'Female') &&
                <p className="profile-muted">Some languages may not support both voice options.</p>}
            </div>
            {selectedVoice && <p className="profile-voice-name">Selected voice: {selectedVoice.friendly_name || selectedVoice.name}</p>}
          </>
        )}
        {voiceError && <p className="profile-error">{voiceError}</p>}
        <button className="profile-save-btn" type="button" onClick={savePreferences} disabled={loadingVoices || !!voiceError}>
          <Save size={16} /> {saved ? 'Preferences Saved' : 'Save Preferences'}
        </button>
      </section>

      <section className="profile-card premium-profile-card">
        <div className="profile-card-heading">
          <Crown size={20} />
          <div><h3>APTORYX Premium</h3><p>Your current subscription and upgrade options</p></div>
        </div>
        <div className="premium-plan-row">
          <div><strong>{student?.account_type || 'Free Plan'}</strong><p>Current account plan</p></div>
          <span className="profile-plan-badge">ACTIVE</span>
        </div>
        <p className="profile-muted">Explore premium features and plans as they become available.</p>
      </section>

      <section className="profile-card profile-security-card">
        <div className="profile-card-heading">
          <ShieldCheck size={19} />
          <div><h3>Account & Security</h3><p>Manage your account access</p></div>
        </div>
        <p className="profile-muted">Password management settings will be available after secure password-update support is added.</p>
        <button className="profile-logout-btn" type="button" onClick={onLogout}>
          <LogOut size={16} /> Log Out
        </button>
      </section>
    </div>
  )
}

export default Profile

