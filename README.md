<div align="center">
  <img src="extension/public/icons/icon128.png" alt="VibeApply" width="96" />

  # 🚀 VibeApply

  ### AI-Powered Job Application Autofill Chrome Extension

  *Upload your resume once. Autofill any job application in under a minute.*

  [![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](LICENSE)
  [![PRs Welcome](https://img.shields.io/badge/PRs-welcome-brightgreen.svg)](CONTRIBUTING.md)
  [![TypeScript](https://img.shields.io/badge/TypeScript-5.6-blue.svg)](https://www.typescriptlang.org/)
  [![Python](https://img.shields.io/badge/Python-3.12-blue.svg)](https://www.python.org/)
  [![FastAPI](https://img.shields.io/badge/FastAPI-0.115-teal.svg)](https://fastapi.tiangolo.com/)
  [![React](https://img.shields.io/badge/React-18-61DAFB.svg)](https://reactjs.org/)
</div>

---

## 💡 The Problem

Job seekers spend **15–20 minutes** manually filling the same information on every application:

- Name, email, phone, location — again.
- Work history, education — copy-paste.
- Skills, links — re-type.
- *"Why do you want to work here?"* — dread.

Most ATS parsers fail on custom forms. Hours wasted. Applications abandoned.

## ✨ What VibeApply Does

| Before | After |
|---|---|
| ❌ Upload resume per application | ✅ Upload once |
| ❌ Manually copy-paste 20+ fields | ✅ One-click autofill |
| ❌ Write cover-letter answers from scratch | ✅ AI generates tailored responses |
| ❌ 15-20 minutes per application | ✅ **Under 1 minute** |

## 🎯 Features

### 🧠 Smart Resume Parsing
Drop your PDF or DOCX resume. AI extracts your **name, contact, work history, education, skills, projects, citizenship, work authorization, gender, pronouns**, and more into a structured universal profile.

### 🖱️ One-Click Autofill
Navigate to any job application page, click **"Fill Application"**, and VibeApply:
1. Detects every form field on the page (text, select, checkbox, radio, textarea)
2. Extracts the job description and company context
3. Maps your profile data to each field with confidence scoring
4. Fills everything in seconds

### ✍️ AI-Generated Responses
Open-ended questions like *"Tell us about your experience with ML"* or *"Why do you want this role?"* are answered with tailored responses that draw from your actual experience and the job description.

### 📎 Resume Auto-Attachment
File upload fields asking for your resume are automatically populated with your stored document.

### 🔀 Multi-Provider AI
Use **OpenAI** (GPT-4o) or **DeepSeek** (deepseek-chat) — switch with one env variable.

### 📝 Fully Editable Profile
Every extracted field is editable. Add, remove, or tweak work experiences, education, skills, projects, and job preferences (sponsorship, relocation, remote preference, salary expectations).

---

## 🏗️ Architecture

```
┌─────────────────────┐      ┌──────────────────────┐
│   Chrome Extension  │      │    FastAPI Backend    │
│                     │ HTTP │                      │
│  ┌───────────────┐  │─────▶│  /api/parse-resume    │
│  │  Popup (React)│  │      │  /api/analyze-form    │
│  ├───────────────┤  │      │  /api/generate        │
│  │ Content Script│  │      │  /api/extract-job     │
│  │ Background SW │  │      │  /api/profile/:id     │
│  └───────────────┘  │      └──────────┬───────────┘
└─────────────────────┘                 │
                              ┌─────────▼───────────┐
                              │    OpenAI / DeepSeek │
                              │    GPT-4o / Chat     │
                              └─────────────────────┘
```

```
vibeapply/
├── extension/                  # Chrome Extension (Manifest V3)
│   ├── src/
│   │   ├── popup/              # React UI — upload, profile, settings
│   │   │   ├── App.tsx
│   │   │   └── components/     # ResumeUpload, ProfileView, ProfileEdit, SettingsPanel, FillButton
│   │   ├── content/            # Injected into job pages
│   │   │   ├── index.ts        # Message handler
│   │   │   ├── formDetector.ts # DOM field discovery
│   │   │   └── formFiller.ts   # Value injection + file attachment
│   │   ├── background/         # Service worker
│   │   └── utils/storage.ts    # chrome.storage.local wrapper
│   ├── manifest.json
│   └── vite.config.ts
│
├── backend/                    # FastAPI (Python 3.12)
│   ├── app/
│   │   ├── routers/            # REST endpoints
│   │   │   ├── resume.py       # POST /api/parse-resume
│   │   │   ├── profile.py      # GET/PUT /api/profile/:id
│   │   │   ├── form.py         # POST /api/analyze-form, /api/extract-job
│   │   │   └── generation.py   # POST /api/generate
│   │   ├── services/           # AI-powered logic
│   │   │   ├── openai_service.py      # Multi-provider LLM client
│   │   │   ├── resume_parser.py       # Resume → structured profile
│   │   │   ├── form_analyzer.py       # Field → profile mapping
│   │   │   ├── response_generator.py  # Open-ended Q&A
│   │   │   ├── job_extractor.py       # Page → job context
│   │   │   └── profile_store.py       # JSON file-based storage
│   │   ├── models/schemas.py   # Pydantic data models
│   │   └── config.py           # Multi-provider settings
│   ├── main.py                 # Entrypoint
│   ├── requirements.txt
│   └── Dockerfile
│
├── docker-compose.yml          # One-command deployment
└── README.md
```

---

## 🚀 Quick Start

### Prerequisites
- **Chrome** (for the extension)
- **Python 3.12+** and **Node.js 20+**
- An API key from [OpenAI](https://platform.openai.com) or [DeepSeek](https://platform.deepseek.com)

### 1. Clone

```bash
git clone https://github.com/yourusername/vibeapply.git
cd vibeapply
```

### 2. Backend

```bash
cd backend
cp .env.example .env
# Edit .env — set AI_PROVIDER and add your API key

pip install -r requirements.txt
python main.py
# API running at http://localhost:8000
```

**Or with Docker:**

```bash
# OpenAI
OPENAI_API_KEY=sk-... docker compose up

# DeepSeek
AI_PROVIDER=deepseek DEEPSEEK_API_KEY=sk-... docker compose up
```

### 3. Extension

```bash
cd extension
npm install
npm run build
```

Then:
1. Open `chrome://extensions`
2. Enable **Developer mode** (top right)
3. Click **Load unpacked**
4. Select `extension/dist`

### 4. Use It

1. Click the VibeApply icon → **Upload** tab → upload your resume
2. Review/edit your extracted profile in the **Profile** tab
3. Navigate to any job application page
4. Click **Fill Application**

---

## 📡 API Reference

| Method | Endpoint | Description |
|---|---|---|
| `POST` | `/api/parse-resume` | Upload PDF/DOCX → structured profile |
| `GET` | `/api/profile/:id` | Get saved profile |
| `PUT` | `/api/profile/:id` | Update profile fields |
| `POST` | `/api/analyze-form` | Analyze form fields → field mappings + generated responses |
| `POST` | `/api/generate` | Generate AI response for a single question |
| `POST` | `/api/extract-job` | Extract job context from page text |
| `GET` | `/api/config-status` | Check which AI provider is active |
| `GET` | `/health` | Health check |

---

## ⚙️ Configuration

### Backend `.env`

| Variable | Default | Description |
|---|---|---|
| `AI_PROVIDER` | `openai` | `openai` or `deepseek` |
| `OPENAI_API_KEY` | — | OpenAI API key |
| `OPENAI_MODEL` | `gpt-4o` | Model for OpenAI |
| `OPENAI_BASE_URL` | `https://api.openai.com/v1` | OpenAI endpoint |
| `DEEPSEEK_API_KEY` | — | DeepSeek API key |
| `DEEPSEEK_MODEL` | `deepseek-chat` | Model for DeepSeek |
| `DEEPSEEK_BASE_URL` | `https://api.deepseek.com` | DeepSeek endpoint |
| `CORS_ORIGINS` | `*` | Allowed origins |

### Extension

- **Settings tab** → configure backend URL (default: `http://localhost:8000`)
- **Settings tab** → switch AI provider in the dropdown
- All data stored locally in `chrome.storage.local`

---

## 🧪 Profile Data Model

| Section | Fields |
|---|---|
| **Personal** | name, email, phone, location, linkedin, github, website, summary, **gender**, **pronouns** |
| **Job Preferences** | citizenship, work_authorization, requires_sponsorship, willing_to_relocate, remote_preference, desired_salary, desired_role, available_from, race_ethnicity, veteran_status, disability_status |
| **Work Experience** | company, title, dates, description, location |
| **Education** | school, degree, field, dates, gpa |
| **Skills** | `string[]` |
| **Projects** | name, description, url, technologies |

---

## 🗺️ Roadmap

### ✅ V0 (Current)
- [x] Resume PDF/DOCX parsing
- [x] Universal candidate profile
- [x] Form field detection & autofill
- [x] AI-generated responses for open-ended questions
- [x] Job description extraction
- [x] Resume file auto-attachment
- [x] Multi-provider AI (OpenAI + DeepSeek)
- [x] Full profile editing UI

### 🚧 V1 (Planned)
- [ ] Multiple resume versions for different roles
- [ ] Cover letter generation
- [ ] Application status tracker
- [ ] Greenhouse / Lever / Workday-specific field mapping
- [ ] User correction learning (adapts to your edits)
- [ ] OAuth / API key management in extension (no manual .env)
- [ ] Firefox support

---

## 🤝 Contributing

Contributions are welcome! Whether it's a bug fix, new feature, or documentation improvement — we'd love your help.

### Getting Started

```bash
# Fork & clone
git clone https://github.com/yourusername/vibeapply.git
cd vibeapply

# Backend
cd backend && pip install -r requirements.txt

# Extension
cd extension && npm install && npm run dev
```

### Development Flow
1. Create a branch: `git checkout -b feature/my-feature`
2. Make your changes
3. **Extension**: `npm run build` to verify compilation
4. **Backend**: `python -m pytest` (tests coming soon)
5. Submit a PR with a clear description

### Ideas for Contribution
- Add support for more ATS platforms (Lever, Greenhouse, Workday)
- Add test coverage
- Firefox extension port
- Improve form field detection heuristics
- Add localization / i18n
- Docker-compose with PostgreSQL instead of file-based storage

---

## 📄 License

MIT © VibeApply Contributors

---

<div align="center">
  <sub>Built with 💜 for job seekers everywhere. Star this repo if it saves you time!</sub>
</div>
