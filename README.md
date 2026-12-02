# 🤖 ChatBuddy — Full-Stack Customer Service AI Chatbot

A production-quality Customer Service Chatbot application built using **classical NLP techniques, FastAPI, React 19, Tailwind CSS v4, and SQLAlchemy**.

ChatBuddy demonstrates how to deliver an intelligent, deterministic, sub-15ms customer support platform **without relying on external LLM APIs**. It features automated intent classification, confidence thresholding, fallback handling, persistent conversation history, human support escalation, and an executive analytics dashboard.

---

## 🌟 Key Features

- **Classical NLP Intent Engine**: Unigram + bigram TF-IDF vectorization with cosine similarity scoring.
- **Configurable Confidence Thresholding**: Automatically determines whether to answer directly (confidence $\ge 0.65$) or trigger graceful fallback prompts.
- **Human Support Escalation**: Allows users to escalate problematic conversations to a human queue with full chat transcript handoff.
- **Conversation Persistence**: Full thread history, multi-session management, and message tracking in SQLite/PostgreSQL.
- **Interactive Chat Interface**: Modern Intercom/Linear-inspired interface with typing indicator, suggested follow-up chips, timestamps, and confidence diagnostics.
- **Knowledge Base (FAQ)**: Categorized self-service portal with instant live client-side search.
- **Executive Operations Dashboard**:
  - Live metric cards (total users, conversations, messages, average confidence, fallback rate)
  - Intent distribution breakdown
  - 7-day customer activity bar graph
  - Interactive NLP test playground for live inference testing
  - Support ticket escalation queue manager
  - FAQ article management
- **Enterprise Security**: Password hashing with bcrypt, JWT Bearer tokens, and Role-Based Access Control (`USER`, `ADMIN`, `AGENT`).

---

## 🏛️ Architecture & System Design

```text
                            ┌────────────────────────┐
                            │     React Frontend     │
                            │  Tailwind CSS + Vite   │
                            └───────────┬────────────┘
                                        │
                                 REST API / JSON
                                        │
                            ┌───────────▼────────────┐
                            │    FastAPI Backend     │
                            │                        │
                            │  • JWT Authentication  │
                            │  • Chat & History API  │
                            │  • Knowledge Base FAQ  │
                            │  • Admin & Analytics   │
                            └───────────┬────────────┘
                                        │
             ┌──────────────────────────┼──────────────────────────┐
             │                          │                          │
     ┌───────▼────────┐         ┌───────▼────────┐         ┌───────▼────────┐
     │   NLP Engine   │         │  Chat Service  │         │  Auth Service  │
     │                │         │                │         │                │
     │  Preprocess    │         │  Conversation  │         │  Bcrypt Hash   │
     │  TF-IDF        │         │  Persistence   │         │  JWT Tokens    │
     │  Cosine Sim    │         │  Escalations   │         │  RBAC Guards   │
     └────────────────┘         └────────────────┘         └────────────────┘
                                        │
                                 ┌──────▼──────┐
                                 │  Database   │
                                 │             │
                                 │ Users       │
                                 │ Conversations│
                                 │ Messages    │
                                 │ FAQs        │
                                 │ Intents     │
                                 │ Escalations │
                                 └─────────────┘
```

---

## 🔬 NLP Pipeline Explained

Instead of a non-deterministic generative model, ChatBuddy uses a transparent 5-stage NLP classification pipeline:

```text
User Message: "Where is my delivery package?"
     │
     ▼
[1. Text Preprocessing]
     • Lowercasing
     • Contraction expansion ("can't" → "can not", "what's" → "what is")
     • Punctuation removal
     • Intent-aware stopword filtering (preserves keywords like "where", "how", "return")
     • Suffix normalization & rule-based stemming
     • Result: "where deliveri packag"
     │
     ▼
[2. TF-IDF Vectorization]
     • Fits scikit-learn TfidfVectorizer(ngram_range=(1, 2), sublinear_tf=True)
     • Transforms query into normalized vector in the $N$-dimensional intent space
     │
     ▼
[3. Cosine Similarity Calculation]
     • Calculates dot product similarity against all training pattern vectors:
       $$\text{sim}(\vec{q}, \vec{d}) = \frac{\vec{q} \cdot \vec{d}}{\|\vec{q}\|_2 \|\vec{d}\|_2}$$
     • Aggregates top scores across all patterns for each intent category
     │
     ▼
[4. Confidence Thresholding]
     ├─────────────────────────────────┐
     │ Confidence >= 0.65              │ Confidence < 0.65
     ▼                                 ▼
High Confidence Match             Fallback Triggered
Selects tailored response         Provides polite clarification
Provides suggested follow-ups     Offers "Escalate to Human Agent" button
     │                                 │
     └────────────────┬────────────────┘
                      ▼
               Chat Response
```

---

## 🗄️ Database Schema

The database is built on SQLAlchemy and supports SQLite out-of-the-box for development and PostgreSQL for production:

- **`users`**: `id`, `name`, `email`, `password_hash`, `role` (`USER`, `ADMIN`, `AGENT`), `created_at`, `updated_at`.
- **`conversations`**: `id`, `user_id`, `title`, `status` (`active`, `resolved`, `escalated`, `closed`), timestamps.
- **`messages`**: `id`, `conversation_id`, `sender` (`user`, `bot`, `agent`), `message`, `intent`, `confidence`, `is_fallback`, `created_at`.
- **`faqs`**: `id`, `question`, `answer`, `category` (`Orders`, `Shipping`, `Returns & Refunds`, `Payments`, `Account`, `General`), timestamps.
- **`intents`**: `id`, `tag`, `description`, `patterns` (JSON array), `responses` (JSON array), `suggested_questions` (JSON array).
- **`escalations`**: `id`, `conversation_id`, `user_id`, `reason`, `status` (`pending`, `in_progress`, `resolved`), `notes`, timestamps.

---

## 🚀 Quickstart: Running Locally

### Prerequisites

- **Python**: 3.11 or 3.12 recommended
- **Node.js**: v18+ and `npm`

### 1. Backend Setup

```bash
# Navigate to backend
cd backend

# Create virtual environment (or use uv)
python -m venv venv
# On Windows:
venv\Scripts\activate
# On Linux/macOS:
source venv/bin/activate

# Install dependencies
pip install -r requirements.txt

# Seed database with 21 intents, 20 FAQs, and default accounts
python -m backend.database_seed

# Start the FastAPI server
uvicorn backend.main:app --reload --port 8000
```

The API will now be running at:
- **API Base**: `http://localhost:8000`
- **Interactive Swagger Docs**: `http://localhost:8000/docs`
- **ReDoc**: `http://localhost:8000/redoc`

---

### 2. Frontend Setup

In a new terminal window:

```bash
cd frontend

# Install packages
npm install

# Start Vite development server
npm run dev
```

The frontend will be running at:
- `http://localhost:5173`

---

## 🔑 Pre-seeded Demo Accounts

For immediate testing, use the 1-click login buttons on the sign-in page or enter credentials manually:

| Role | Email | Password | Access Level |
| :--- | :--- | :--- | :--- |
| **Customer (Demo)** | `user@chatbuddy.com` | `User123!` | Live Chat, Chat History, FAQs |
| **Support Agent** | `agent@chatbuddy.com` | `Agent123!` | Chat, FAQs, Escalations Queue, Analytics |
| **Admin Manager** | `admin@chatbuddy.com` | `Admin123!` | Full Access (NLP Model, FAQ CRUD, Users) |

---

## 🧪 Automated Testing

ChatBuddy includes an automated test suite verifying auth tokens, intent classification accuracy, confidence thresholds, fallback behavior, conversation lifecycles, and admin endpoints.

To run the test suite:

```bash
cd backend
python -m pytest backend/tests -v
```

---

## 🐳 Running with Docker

Start the complete frontend and backend stack with Docker Compose:

```bash
docker compose up --build
```

- **Frontend**: `http://localhost`
- **Backend API**: `http://localhost:8000`
- **Interactive API Documentation**: `http://localhost:8000/docs`

---

## 📡 REST API Reference

### Authentication (`/api/auth`)
- `POST /api/auth/register`: Create new user account.
- `POST /api/auth/login`: Authenticate credentials and receive JWT Bearer token.
- `GET /api/auth/me`: Get profile of currently authenticated user.

### Chat & History (`/api/chat`)
- `POST /api/chat/message`: Submit query, run NLP pipeline, persist user & bot messages.
- `GET /api/chat/conversations`: List past conversations for authenticated user.
- `GET /api/chat/conversations/{id}`: Fetch message history for specific conversation.
- `DELETE /api/chat/conversations/{id}`: Delete conversation thread.
- `POST /api/chat/escalate`: Escalate conversation to human support queue.

### FAQs (`/api/faqs`)
- `GET /api/faqs`: List FAQs with optional `?category=` and `?search=` filters.
- `POST /api/faqs`: Create FAQ (Admin/Agent only).
- `PUT /api/faqs/{id}`: Update FAQ (Admin/Agent only).
- `DELETE /api/faqs/{id}`: Delete FAQ (Admin only).

### Admin Operations (`/api/admin`)
- `GET /api/admin/analytics`: Executive metrics, fallback rates, intent distribution, 7-day traffic.
- `GET /api/admin/escalations`: Support ticket queue with status filter.
- `PUT /api/admin/escalations/{id}`: Update ticket status (`pending`, `in_progress`, `resolved`) & notes.
- `GET /api/admin/users`: List registered users (Admin only).

### Intent Management (`/api/intents`)
- `GET /api/intents`: List all 21 intent datasets.
- `POST /api/intents/test`: Test raw text query in real-time inference playground.

---

## 🚢 Production Deployment

### Frontend (e.g. Vercel)
1. Point build command to `npm run build`.
2. Set output directory to `dist`.
3. Set environment variable `VITE_API_BASE_URL` to your production backend URL.

### Backend (e.g. Render, Railway, AWS ECS)
1. Set start command to `uvicorn backend.main:app --host 0.0.0.0 --port $PORT`.
2. Connect a managed PostgreSQL database and configure `DATABASE_URL=postgresql://user:pass@host:5432/dbname`.
3. Generate a secure secret for `SECRET_KEY`.

---

## 📜 License

MIT License. Developed as an educational, high-quality demonstration of classical NLP and full-stack software architecture.

