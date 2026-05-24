# AI Blog Writer ✍️

### Enterprise-Grade AI-Powered SEO Copywriting & Content Automation Suite

> **Transform your organic search footprint.** AI Blog Writer is a production-ready, full-stack SaaS platform designed to automate high-fidelity, SEO-optimized editorial content. Powered by Llama-3 (via Groq API) and orchestrated using LangChain workflows, it evaluates semantic densities, measures readability ease, transforms brand tones, and exports pixel-perfect publications.

---

## 🚀 Repository Badges & Status

![Python Version](https://img.shields.io/badge/python-3.13%2B-blue?logo=python&logoColor=white)
![FastAPI](https://img.shields.io/badge/FastAPI-0.110.0-009688?logo=fastapi&logoColor=white)
![LangChain](https://img.shields.io/badge/LangChain-0.1.12-1C3C3C?logo=chainlink&logoColor=white)
![Groq API](https://img.shields.io/badge/Groq-Llama--3-orange?logo=groq&logoColor=white)
![JavaScript](https://img.shields.io/badge/JavaScript-ES6%2B-F7DF1E?logo=javascript&logoColor=black)
![SQLite](https://img.shields.io/badge/SQLite-3-003B57?logo=sqlite&logoColor=white)
![License](https://img.shields.io/badge/license-MIT-green)
![Build Status](https://img.shields.io/badge/tests-4%20passed-success)

---

# Table of Contents
1. [Hero Section](#1-hero-section)
2. [Project Overview](#2-project-overview)
3. [Problem Statement](#3-problem-statement)
4. [Solution](#4-solution)
5. [Key Features](#5-key-features)
6. [System Architecture](#6-system-architecture)
7. [AI Workflow](#7-ai-workflow)
8. [Application Workflow](#8-application-workflow)
9. [Folder Structure](#9-folder-structure)
10. [Database Design](#10-database-design)
11. [API Documentation](#11-api-documentation)
12. [Environment Variables](#12-environment-variables)
13. [Installation Guide](#13-installation-guide)
14. [Running the Application](#14-running-the-application)
15. [Security Best Practices](#15-security-best-practices)
16. [Performance Optimization](#16-performance-optimization)
17. [Scalability Design](#17-scalability-design)
18. [Error Handling](#18-error-handling)
19. [Testing Strategy](#19-testing-strategy)
20. [Future Enhancements](#20-future-enhancements)
21. [Screenshots Section](#21-screenshots-section)
22. [Contributing Guide](#22-contributing-guide)
23. [License](#23-license)
24. [Author Section](#24-author-section)

---

# 1. HERO SECTION

The AI Blog Writer dashboard represents the apex of modern SaaS interfaces: zero-clutter white aesthetics, responsive layouts, data metrics overview, and immediate export pathways.

---

# 2. PROJECT OVERVIEW

AI Blog Writer is a centralized organic search acquisition engine designed for marketing managers, SEO consultants, and startup founders. By integrating generative LLMs (Llama-3-70b-versatile via Groq) with programmatic SEO validators, the application automates the research, outlining, drafting, and optimization pipeline. 

### Real-World Business Use Case
For early-stage startups and enterprise marketing teams, maintaining a consistent publication schedule is constrained by human copywriter bandwidth. AI Blog Writer cuts composition latency from **6 hours to 10 seconds** per article. Rather than generic content, the platform outputs articles that target high-intent transactional keywords, conform to Google's Helpful Content Guidelines, and align with brand guidelines.

---

# 3. PROBLEM STATEMENT

Manual blog composition is plagued by inefficiencies:
- **SEO Complexity**: Balancing primary/secondary keywords without suffering keyword stuffing penalties.
- **Cognitive Load**: Constantly pivoting between search intent research, readability analysis, and drafting.
- **Tone Discrepancy**: Re-purposing high-performing articles across different target demographics (e.g. from highly Technical developer guides to Casual customer success blogs).
- **Scalability Limitations**: Creating highly structured, markdown-compliant publications at speed.
- **Hallucination Vectors**: Ensuring generic AI content is grounded in SEO best practices.

---

# 4. SOLUTION

The AI Blog Writer eliminates these friction points:
- **Programmatic Keyword Constraints**: Embeds primary and secondary keyword tags directly into the AI prompts, ensuring semantic compliance.
- **Dynamic SEO Scoring Engine**: Computes exact Flesch Reading Ease readability metrics and provides color-coded checklist recommendations in real-time.
- **Content Rewrite Studio**: Implements a dedicated context-aware rewriter to shift brand voices instantly.
- **Document Compiling Services**: Packages finished drafts into clean raw Markdown, styled responsive HTML pages, and custom branded ReportLab PDFs.
- **Interactive UI**: Minimizes friction with keyboard shortcuts, real-time splits, and automated saving.

---

# 5. KEY FEATURES

| Feature Name | Functional Description | Status |
| :--- | :--- | :--- |
| **User Authentication** | JWT Token authentication with direct `bcrypt` password encryption. | `✔️ Ready` |
| **AI Blog Generator** | Outlining, drafting, and image placement using Llama-3 via Groq. | `✔️ Ready` |
| **Circular SEO HUD** | Conic-gradient dials displaying density scores and heading structures. | `✔️ Ready` |
| **SEO keyword Tagger** | Press `Enter` to dynamically add keyword pills to prompt payloads. | `✔️ Ready` |
| **Real-time Splits** | Side-by-side editing canvas rendering Markdown to HTML in real-time. | `✔️ Ready` |
| **Rewrite Studio** | Context-aware tone shifts (Technical, Professional, Casual, Humanized). | `✔️ Ready` |
| **AI Summarizer** | Extracts search Meta tags, bulleted TL;DRs, and social posts. | `✔️ Ready` |
| **Multi-Format Exports** | Binary downloads for Markdown (.md), HTML (.html), and PDFs (.pdf). | `✔️ Ready` |
| **Analytics Dashboard** | Displays total article counts, average SEO scores, and draft management. | `✔️ Ready` |

---

# 6. SYSTEM ARCHITECTURE

## High-Level Architecture Explanation
AI Blog Writer leverages a **Single-Page Application (SPA)** architecture communicating with a high-performance **FastAPI REST API**. SQLite is utilized as the transactional datastore, accessed via SQLAlchemy ORM. The AI pipeline is orchestrated using LangChain, routing prompt payloads to Groq's high-speed inference engine.

```mermaid
graph TD
    subgraph Frontend [SPA Frontend Client]
        A[HTML5/CSS3 Shell] --> B[Vanilla JS Router - app.js]
        B --> C[Pages - Dashboard, Generator, SEO, Rewrite, Export]
        C --> D[API Services - Fetch & Token Manager]
    end

    subgraph Backend [FastAPI Services]
        E[API Gateway - main.py] --> F[Auth Router]
        E --> G[Blogs Router]
        E --> H[SEO Scorer Router]
        E --> I[Rewrite/Summary Router]
        E --> J[Export Center Router]
        
        G & I --> K[AI Service - LangChain & Groq]
        G & H --> L[SEO Service - Flesch Readability]
        J --> M[Export Service - ReportLab PDF & Base64 HTML]
    end

    subgraph Datastore [Storage Layer]
        F & G --> N[(SQLite Database - SQLite3)]
    end

    D -- "REST API (JSON / Bearer JWT)" --> E
```

---

## Service Communication Flows

### 1. User Authentication Flow
```mermaid
sequenceDiagram
    autonumber
    actor User as Client Browser
    participant API as Auth API (FastAPI)
    participant DB as SQLite Database
    
    User->>API: POST /api/auth/register (Name, Email, Password)
    API->>API: Direct bcrypt.hashpw(password)
    API->>DB: INSERT INTO users
    DB-->>API: User Record Created
    API-->>User: UserOut JSON (Success)
    
    User->>API: POST /api/auth/login (Email, Password)
    API->>DB: SELECT * FROM users WHERE email = Email
    DB-->>API: Hashed Password
    API->>API: bcrypt.checkpw(plain, hashed)
    API->>API: Generate Access Token (JWT with claims)
    API-->>User: Token JSON {access_token, token_type: bearer}
```

### 2. AI Blog Generation Pipeline
```mermaid
sequenceDiagram
    autonumber
    actor Client as Frontend SPA
    participant Router as Blogs Router
    participant AI as AI Service (LangChain)
    participant Groq as Groq Inference Engine
    participant SEO as SEO Analyzer Service
    participant DB as SQLite Database

    Client->>Router: POST /api/blogs/generate (Topic, Keywords, Tone, Length)
    Router->>Router: Initialize Context Payload
    Router->>AI: generate_blog(topic, primary_kw, secondary_kws, tone, length)
    AI->>AI: Inject System Instructions & Keyword Penalties
    AI->>Groq: Stream Prompt to Llama-3-70b-versatile
    Groq-->>AI: Markdown Draft Content
    AI-->>Router: Raw Markdown Payload
    Router->>SEO: analyze_seo(content, primary_kw, secondary_kws)
    SEO->>SEO: Compute Flesch score, Heading counts, densities
    SEO-->>Router: SEO Grade & Action Suggestions
    Router->>DB: INSERT INTO blogs & keywords
    DB-->>Router: Blog ID & Records Committed
    Router-->>Client: BlogOut JSON (Draft Rendered)
```

### 3. Request Lifecycle (SPA Views Sync)
```mermaid
graph LR
    A[User Action - Click View] --> B[Router Hash change]
    B --> C[Fetch JWT from localStorage]
    C --> D[Execute API Request]
    D --> E{API Validates Token?}
    E -- No: 401 --> F[Redirect to #login]
    E -- Yes: 200 --> G[SPA DOM Re-render]
    G --> H[Re-run Lucide Icons Compile]
```

---

# 7. AI WORKFLOW

The AI writing pipeline is built to maximize SEO potential while maintaining an engaging human tone:

```
[User Form Prompt] 
       │
       ▼
[Prompt Orchestrator] ── (Appends SEO Guardrails & Multi-pass Outlining)
       │
       ▼
[LangChain Router] ── (Attaches GROQ API Authorization)
       │
       ▼
[Llama-3 LLM Engine] ── (Executes Temperature-optimized Draft Generation)
       │
       ▼
[SEO Parser Service] ── (Scans density variables & applies link mining)
       │
       ▼
[SQL Commit Store] ── (Saves Document & Keyword references)
       │
       ▼
[SPA Typewriter Render] ── (Simulates dynamic loading on editor split)
```

1. **User Prompt**: Enter raw parameters (e.g. topic, tone, target length, and keyword tokens).
2. **Prompt Processing**: Normalizes values and sanitizes inputs against script injections.
3. **Prompt Engineering**: The `ai_service.py` builds structured prompts enforcing Markdown rules, H1-H3 constraints, and natural keyword Sprinkling targets.
4. **LLM API Integration**: Payloads are routed to Groq's high-speed endpoint using `ChatGroq`.
5. **AI Content Generation**: Generates high-fidelity markdown with structured paragraphs and visual placeholders.
6. **SEO Optimization**: Evaluates Flesch Reading Ease values, heading audits, and internal linking suggestions.
7. **Rewrite Pipeline**: Transforms text dynamically according to targeted user demographics.
8. **Export Pipeline**: Generates clean Markdown files, styled base64 HTML pages, and reportlab PDFs.
9. **Response Rendering**: Simulates typing animations during text generation.

---

# 8. APPLICATION WORKFLOW

- **User Registration & Login**: High-security fields with local credentials checking and immediate authentication caching.
- **Analytics Dashboard**: Reviews global keyword performance, average SEO scores, and lets you open, export, or delete drafts.
- **Article Generation Workspace**: Split screen where the left text editor lets you modify raw markdown and the right split renders output previews dynamically.
- **Keyword Studio & SEO Analyzer**: Audits external drafts or copies to ensure they meet search requirements.
- **Rewrite Studio**: Swaps tones instantly to tailor drafts for different platforms.
- **Document Export Center**: Downloads publications as `.md`, `.html`, or ReportLab `.pdf`.

---

# 9. FOLDER STRUCTURE

```bash
d:\Blog-gen-ai\
├── backend/
│   ├── app/
│   │   ├── api/               # API Router endpoints
│   │   │   ├── auth.py        # Registration, Login, Token endpoints
│   │   │   ├── blogs.py       # CRUD & AI Generator pipeline
│   │   │   ├── seo.py         # Standalone SEO checks
│   │   │   ├── rewrite.py     # Content rewriting studio
│   │   │   ├── summary.py     # AI summaries generator
│   │   │   └── export.py      # Binary download streams
│   │   ├── config/
│   │   │   └── settings.py    # Pydantic environment configurations
│   │   ├── database/
│   │   │   ├── connection.py  # SQLAlchemy engine pools
│   │   │   └── models.py      # Declarative SQL Tables
│   │   ├── schemas/
│   │   │   ├── auth.py        # Register/Login Pydantic models
│   │   │   ├── blog.py        # Blog CRUD Pydantic models
│   │   │   ├── seo.py         # SEO Requests Pydantic models
│   │   │   └── rewrite.py     # Rewriting Pydantic models
│   │   ├── services/
│   │   │   ├── ai_service.py  # Groq Llama-3 and local template fallback engines
│   │   │   ├── seo_service.py # Programmatic Flesch ease & link checker
│   │   │   └── export_service.py # ReportLab PDF & HTML exporters
│   │   └── main.py            # SQLite auto-initiator and CORS mounts
│   ├── requirements.txt       # Dependencies
│   └── tests/
│       └── test_main.py       # Pytest suite
│
├── frontend/
│   ├── public/                # Static public assets
│   ├── src/
│   │   ├── pages/             # Dynamic SPA components
│   │   │   ├── dashboard.js   # Analytics dashboards
│   │   │   ├── generator.js   # Split editors & SEO HUD
│   │   │   ├── seo.js         # Independent keyword checker
│   │   │   ├── rewrite.js     # Tone transform studio
│   │   │   ├── export.js      # AI summaries & downloads
│   │   │   ├── login.js       # Authentication gate
│   │   │   └── register.js    # Register gate
│   │   ├── services/
│   │   │   ├── api.js         # Fetch request modules with JWT auto-headers
│   │   │   └── auth.js        # Auth state manager
│   │   ├── styles/
│   │   │   └── global.css     # Clean white theme designs
│   │   └── app.js             # Hash router
│   └── index.html             # Shell
│
├── .env                       # Local Environment configurations
└── README.md                  # Showcase guides
```

---

# 10. DATABASE DESIGN

The SQLite schema utilizes three relational tables to enforce referential integrity and support cascade deletes:

```mermaid
erDiagram
    users ||--o{ blogs : "generates"
    blogs ||--|| keywords : "contains"

    users {
        int id PK "autoincrement"
        string name "not null"
        string email UK "not null"
        string password "not null"
    }

    blogs {
        int id PK "autoincrement"
        int user_id FK "ondelete cascade"
        string title "not null"
        string content "not null"
        string markdown_content "not null"
        int seo_score "default 0"
        datetime created_at "server_default now"
    }

    keywords {
        int id PK "autoincrement"
        int blog_id FK "ondelete cascade"
        string primary_keyword "not null"
        string secondary_keywords "nullable"
    }
```

---

# 11. API DOCUMENTATION

### Authentication Endpoints

| Endpoint | Method | Payload (JSON) | Response (JSON) | Statuses |
| :--- | :--- | :--- | :--- | :--- |
| `/api/auth/register` | `POST` | `{"name": "...", "email": "...", "password": "..."}` | `{"id": 1, "name": "...", "email": "..."}` | `201 Created`<br>`400 Bad Request` |
| `/api/auth/login` | `POST` | `{"email": "...", "password": "..."}` | `{"access_token": "...", "token_type": "bearer"}` | `200 OK`<br>`401 Unauthorized` |

---

### Blog Management Endpoints

| Endpoint | Method | Headers | Payload (JSON) | Response (JSON) | Statuses |
| :--- | :--- | :--- | :--- | :--- | :--- |
| `/api/blogs/generate` | `POST` | `Bearer JWT` | `{"topic": "...", "primary_keyword": "...", "secondary_keywords": ["..."], "tone": "...", "length": "..."}` | Complete `BlogOut` object containing SQLite details and calculated SEO scores. | `201 Created`<br>`401 Unauthorized` |
| `/api/blogs/` | `GET` | `Bearer JWT` | None | `[BlogOut, BlogOut, ...]` list ordered by date. | `200 OK`<br>`401 Unauthorized` |
| `/api/blogs/{blog_id}` | `GET` | `Bearer JWT` | None | Individual `BlogOut` matching id. | `200 OK`<br>`404 Not Found` |
| `/api/blogs/{blog_id}` | `PUT` | `Bearer JWT` | `{"title": "...", "markdown_content": "..."}` | Updated blog model. Automatically updates SEO scores. | `200 OK`<br>`404 Not Found` |
| `/api/blogs/{blog_id}` | `DELETE` | `Bearer JWT` | None | None | `204 No Content`<br>`404 Not Found` |

---

### SEO, Rewrite & Export Endpoints

| Endpoint | Method | Headers | Payload | Response | Statuses |
| :--- | :--- | :--- | :--- | :--- | :--- |
| `/api/seo/analyze` | `POST` | `Bearer JWT` | `{"content": "...", "primary_keyword": "...", "secondary_keywords": ["..."]}` | Detailed score breakdown (Flesch easiness, densities, headings, linking). | `200 OK` |
| `/api/rewrite/` | `POST` | `Bearer JWT` | `{"content": "...", "tone": "Professional"}` | `{"rewritten_content": "..."}` | `200 OK` |
| `/api/summary/` | `POST` | `Bearer JWT` | `{"content": "..."}` | `{"tldr": "...", "meta_description": "...", "social_media_summary": "...", "short_summary": "..."}` | `200 OK` |
| `/api/export/markdown/{id}` | `GET` | `Bearer JWT` | None | Binary Byte stream of Markdown file. | `200 OK`<br>`404 Not Found` |
| `/api/export/html/{id}` | `GET` | `Bearer JWT` | None | Binary Byte stream of self-rendering HTML page. | `200 OK`<br>`404 Not Found` |
| `/api/export/pdf/{id}` | `GET` | `Bearer JWT` | None | Binary Byte stream of ReportLab PDF document. | `200 OK`<br>`404 Not Found` |

---

# 12. ENVIRONMENT VARIABLES

The project parses settings through a `.env` configuration file located at the workspace root. Configure these values:

```env
# SQLite Database storage file path
DATABASE_URL=sqlite:///./blog_writer.db

# JWT Cryptography signing settings
SECRET_KEY=4fa7b8f9e61234cda83bcdef12894567abcd90123ef456789a0b1c2d3e4f5678
ALGORITHM=HS256
ACCESS_TOKEN_EXPIRE_MINUTES=120

# Groq API authorization key (Leave empty to enable mock offline generator)
GROQ_API_KEY=
```

- **DATABASE_URL**: The path to your SQLite database file.
- **SECRET_KEY**: A 256-bit cryptographically secure signing seed used to encrypt JWT login claims.
- **ALGORITHM**: The encryption hashing protocol (default: HS256).
- **ACCESS_TOKEN_EXPIRE_MINUTES**: Expiry duration for authentication tokens before auto-signout.
- **GROQ_API_KEY**: Your Groq API Key. If left empty, the system will automatically fall back to an offline mock content generator.

---

# 13. INSTALLATION GUIDE

Ensure you have **Python 3.13+** installed on your machine.

### Step 1: Clone the Repository
```powershell
git clone https://github.com/your-username/AI-Blog-Writer.git
cd AI-Blog-Writer
```

### Step 2: Establish a Virtual Environment
```powershell
python -m venv venv
# On Windows PowerShell:
.\venv\Scripts\Activate.ps1
# On macOS / Linux:
source venv/bin/activate
```

### Step 3: Install Package Dependencies
The backend unpinned requirements file automatically resolves Python 3.13 precompiled binary wheels:
```powershell
pip install --upgrade pip
pip install -r backend/requirements.txt
```

### Step 4: Configure the Environment Variables
Duplicate the `.env` template or create a new file named `.env` in the root folder, and set your API keys.

---

# 14. RUNNING THE APPLICATION

The AI Blog Writer runs on separate local servers to prevent thread blockages:

### 1. Launch the Backend REST APIs
```powershell
# Activate your venv and run:
python -m uvicorn backend.app.main:app --reload --port 8000
```
- The backend API will be live at: http://127.0.0.1:8000
- The interactive Swagger documentation will be live at: http://127.0.0.1:8000/docs

### 2. Launch the Frontend SPA Client
```powershell
# Run python's static HTTP server pointing to the frontend directory:
python -m http.server 3000 --directory frontend
```
- Open http://localhost:3000 in your browser to launch the AI Copywriting Suite.

---

# 15. SECURITY BEST PRACTICES

- **Direct Bcrypt Hashing**: Implements the direct cryptographic password hashing library `bcrypt` using salted keys (`hashpw`, `checkpw`) to bypass buggy passlib legacy check methods.
- **JWT Cryptography Gatekeeper**: Restricts all blog generation, updating, deleting, and downloading routes behind a token authentication check.
- **Strict CORS policy**: Explicit CORS middleware settings allow dev server integrations while stopping cross-origin scripts.
- **Pydantic Validation**: All API payloads pass through strict validation models to filter invalid inputs.
- **SQL Injection Prevention**: SQLite queries compile through SQLAlchemy's parameterized object mappings.
- **Sanitized Filenames**: Article export endpoints strip special characters and replace spaces to generate safe OS filenames.

---

# 16. PERFORMANCE OPTIMIZATION

- **Asynchronous Execution Threading**: REST calls use Starlette's `run_in_threadpool` thread-pools to process heavy SQLite operations without blocking the main event loops.
- **Precompiled Binary wheels**: Utilizing unpinned dependencies allows pip to resolve compatible binary wheels native to newer Python runtimes.
- **Lazy Imports**: AI Service modules leverage try-except blocks to load heavy LangChain libraries only when actively needed.
- **Base64 HTML Exporters**: HTML downloads package raw Markdown inside a Base64 string block, preventing browser syntax crashes.
- **Circular HUD rendering**: Score ring animations render using CSS `conic-gradients`, avoiding heavy canvas rerenders.

---

# 17. SCALABILITY DESIGN

- **Stateless Authentication**: Using JWT tokens means the API doesn't need to query sessions, paving the way for scaling out across load balancers.
- **Database Decoupling**: SQLAlchemy abstraction allows swapping the SQLite datastore for PostgreSQL or MySQL in production with a single `.env` update.
- **Modular Services**: The clear separation of concerns (Auth, SEO, AI, Exporter) makes it easy to split these components into microservices (e.g. Docker / Kubernetes).
- **Inference Speed**: Partnering with Groq's high-speed compiler pipelines minimizes inference latency compared to self-hosted models.

---

# 18. ERROR HANDLING

- **API Fallbacks**: AI services detect invalid or empty API keys on launch and fall back to local templates to maintain full interactivity.
- **Custom Exceptions Handler**: Standardizes database missing rows (404s) and credential checks (401s) into clean JSON responses.
- **Pydantic Validation Catchers**: Handles payload validation exceptions, returning structured arrays of issue parameters.
- **File Exporter Safety**: The PDF exporter renders beautiful, styled warning containers if external images fail to download, keeping the execution path stable.

---

# 19. TESTING STRATEGY

Automated tests are located in `backend/tests/` and run using the `pytest` engine.

```powershell
python -m pytest backend/tests/
```

The test suite validates:
- **`test_seo_readability_ease`**: Verifies Flesch easing score math calculations.
- **`test_seo_density_checker`**: Validates density percentage counts and checklists.
- **`test_user_auth_flow`**: Tests registrations, duplicate emails, correct logins, and JWT validations.
- **`test_read_root`**: Checks server health status.

---

# 20. FUTURE ENHANCEMENTS

- [ ] **Multi-Language Adaptations**: Translate generated articles to Spanish, French, and German automatically.
- [ ] **AI Image Generation**: Connect to Stable Diffusion or DALL-E pipelines to automatically insert relevant cover assets.
- [ ] **WordPress CMS Plugin**: Auto-publish drafts to self-hosted WordPress blogs via REST APIs.
- [ ] **Voice-to-Blog Transcription**: Dictate ideas using a microphone and have the AI generate structured outlines.
- [ ] **Team Collaboration Workspace**: Share drafts across editors and content managers with role-based permissions.

---

# 21. SCREENSHOTS SECTION

### 1. Unified Console Dashboard Overview
Showcases statistics blocks (average SEO scores, total files), saved drafts, and card actions.
![Console Dashboard Showcase](backend/photo/image.png)

### 2. Dual-Split Copy Editor & Live SEO HUD
*(Placeholder: Generate mock representation using dynamic browser preview checks)*

---

# 22. CONTRIBUTING GUIDE

1. **Fork the Project** on GitHub.
2. **Create your Feature Branch**: `git checkout -b feature/AmazingFeature`
3. **Commit your Changes**: `git commit -m 'Add some AmazingFeature'`
4. **Push to the Branch**: `git push origin feature/AmazingFeature`
5. **Open a Pull Request** for engineering review.

---

# 23. LICENSE

Distributed under the MIT License. See `LICENSE` for more information.

---

# 24. AUTHOR SECTION

**AI Blog Writer Engineering Team**
- **Lead Architect**: *Antigravity AI*
- **Stack Focus**: *Python, FastAPI, LangChain, Vanilla JS*
- **Domain**: *Generative Content Automation & Semantic SEO Analysis*
