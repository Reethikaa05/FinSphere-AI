# 🌌 FinSphere AI: Advanced Financial Intelligence Engine

**FinSphere AI** is a state-of-the-art, multi-agent financial analysis platform. Built with **CrewAI**, **FastAPI**, and a high-performance **React** frontend, it transforms raw corporate PDF reports into structured, strategic intelligence.

![Status: Production Ready](https://img.shields.io/badge/Status-Production--Ready-emerald)
![Engine: CrewAI](https://img.shields.io/badge/Engine-CrewAI-indigo)
![UI: Premium Glassmorphism](https://img.shields.io/badge/UI-Premium--Design-purple)
![Model: Gemini Flash](https://img.shields.io/badge/Model-Gemini--Flash-blue)

---

## �️ Performance & Evolution (The "Strength" Report)

This project was evolved from a basic prototype into a high-performance system. The following optimizations make it stand out:

### 1. Architectural Consolidation (Speed Optimization)
*   **The Problem**: Original 4-agent sequential flow had high latency (>2 min per report).
*   **The Fix**: Consolidated intelligence into two "Super Agents": **Principal Financial Strategist** and **Senior Investment & Risk Advisor**.
*   **Result**: Reduced analysis time by ~50% while maintaining reasoning depth.

### 2. Service Resilience (The 503 Fix)
*   **The Problem**: Gemini API frequent "503 Service Unavailable" errors during peak demand.
*   **The Fix**: Implemented a **Resilient Retry Protocol** using `ChatGoogleGenerativeAI` with `max_retries=5` and exponential backoff handling.

### 3. Professional UI/UX Overhaul
*   **Design System**: Transitioned from a standard dark theme to a **Premium Glassmorphism** aesthetic using **Tailwind CSS v4**.
*   **Visual Polish**: Implemented dynamic mesh gradients, Framer Motion animations, and a "Neural Chain" processing visualizer to enhance user engagement.

---

## 🐛 Technical Bug Fixes (Detailed)

### Deterministic Bugs Resolved
- **LLM Context Extraction**: Fixed a critical bug where CrewAI results weren't being captured in the database. Implemented `.raw` result extraction to ensure text persistence.
- **Tailwind v4 PostCSS Integration**: Resolved compilation errors caused by the new Tailwind v4 engine by implementing `@tailwindcss/postcss` and refining standard CSS `@apply` rules.
- **PyPDF Path Handling**: Fixed incorrect PDF path resolution and implemented optimized string cleaning to prevent token bloat during analysis.
- **Windows File Locking**: Implemented a retry-based cleanup logic to handle `PermissionError` during temporary PDF deletion on Windows systems.

### Prompt Engineering & Logic
- **Eliminated Placeholder Prompts**: Replaced all "troll" or generic prompts with professional, sector-specific instructions.
- **Contextual Reasoning**: Enabled agent memory and built task contexts so the Risk Assessor actually "reads" the Analyst's findings before forming conclusions.

---

## ⚙️ Setup & Installation

### 1. API Configuration
Create a `.env` file in the root:
```env
GEMINI_API_KEY=your_google_ai_key
DATABASE_URL=sqlite:///./financial_analysis.db
```

### 2. Backend (FastAPI)
```bash
# Activate Virtual Environment
.\venv\Scripts\activate  # Windows

# Install Dependencies
pip install -r requirements.txt

# Run the Intelligence Engine
python main.py
```

### 3. Frontend (Vite + Tailwind v4)
```bash
cd frontend
npm install
npm run dev
```

---

## 📖 API Reference

| Endpoint | Method | Description |
| --- | --- | --- |
| `/analyze` | `POST` | Upload PDF and initiate neural analysis chain. |
| `/results/{id}` | `GET` | Fetch real-time status and final markdown report. |
| `/results` | `GET` | Retrieve complete history of analyzed documents. |

---

## 🚀 Key Features
- **Multi-Agent Reasoning**: Specialized AI agents collaborate in a sequential pipeline.
- **Interactive Markdown**: Full support for tables, blockquotes, and highlights in reports.
- **Persistent Memory**: Historical analysis storage via SQLAlchemy/SQLite.
- **Reactive UI**: Real-time polling for background task completion.

---
**Built for the next generation of financial analysts.**
