Here is the updated, production-ready **`README.md`** branded as **Huddle by Microland**:

```markdown
# ⚡ Huddle — by Microland
### Autonomous Team Builder & Skill-Match Platform with Agentic AI Concierge
*Built for the Microland Hackathon 2026 • 24 Hours of Coding, Creativity, and Collaboration*

[![Huddle](https://img.shields.io/badge/Project-Huddle_by_Microland-E11D48?style=for-the-badge)](https://github.com/shauryaadi99/Microland_Hackathon)
[![Next.js](https://img.shields.io/badge/Next.js-15.1-black?logo=next.js)](https://nextjs.org/)
[![LangChain.js](https://img.shields.io/badge/LangChain.js-AI_Orchestration-blue?logo=langchain)](https://js.langchain.com/)
[![Groq](https://img.shields.io/badge/Groq-Llama--3-orange)](https://groq.com/)
[![MongoDB](https://img.shields.io/badge/MongoDB-Atlas-green?logo=mongodb)](https://www.mongodb.com/)
[![Socket.io](https://img.shields.io/badge/Socket.io-Realtime-white?logo=socket.io)](https://socket.io/)
[![Tailwind CSS](https://img.shields.io/badge/TailwindCSS-Microland_Dark-38bdf8?logo=tailwindcss)](https://tailwindcss.com/)

---

## 💡 What is Huddle?

In fast-paced hackathons, forming the right squad with complementary skills is the difference between winning and stalling. 

**Huddle by Microland** is a hybrid platform that pairs a real-time team collaboration hub with an **Agentic AI Concierge**. Instead of browsing through endless student directories, leaders simply enter their project vision, and Huddle's AI deconstructs the architecture, provisions a public mobile QR code, sources top-matching candidates, and drafts personalized invitations for human review.

---

## 🏗️ Dual-Server Architecture

Huddle runs on a decoupled dual-server microservices pattern for maximum speed and independent scaling:

```
                    ┌────────────────────────────────────────────────────────┐
                    │               Client (Mobile & Web UI)                │
                    │   • Hybrid Native Shell & Web Views                   │
                    │   • Live Feeds, Teammate Cards & QR Scanner            │
                    └──────────────┬─────────────────────────┬───────────────┘
                                   │                         │
                                   ▼                         ▼
         ┌───────────────────────────────────┐    ┌──────────────────────────────────┐
         │     Server 1: Huddle Core         │    │    Server 2: Huddle AI Concierge │
         │          (Port :3000)             │    │           (Port :5000)           │
         ├───────────────────────────────────┤    ├──────────────────────────────────┤
         │ • Next.js & Express Gateway       │    │ • Express.js Microservice        │
         │ • MongoDB Atlas (Users & Teams)   │    │ • LangChain.js + ChatGroq (Llama)│
         │ • Socket.io Real-Time Messaging   │    │ • Public QR Generator (qrcode)   │
         │ • Nodemailer System Mailer        │    │ • Skill Ranking & Scoring Engine │
         │ • Convex Cloud File Attachments   │    │ • Human-in-the-Loop Drafter      │
         └─────────────────┬─────────────────┘    └────────────────┬─────────────────┘
                           │                                       │
                           └─────────────── Bridge ────────────────┘
                              POST /api/teamMates (Candidate Pool)
```

---

## ✨ Core Features & Workflow

### 1. 🤖 Agentic Architecture Decomposition
- The team leader inputs four basic parameters:
  - **Project Description**: Vision and problem statement.
  - **Preferred Tech Stack**: e.g., `React Native, Node.js, Express, MongoDB, Groq`.
  - **Members Needed**: e.g., `3 to 4 members`.
  - **Timeline**: e.g., `24 Hours Hackathon`.
- Powered by **LangChain.js** and **ChatGroq (Llama-3)**, Huddle decomposes the project into distinct technical tracks (`{ tracks: [{ name, skills[], description }] }`) using structured Zod outputs with built-in retry fallback.

### 2. 📱 Public QR Code & Mobile Join Link
- Instantly creates a unique team token, shareable join link (`/join/:teamId`), and high-resolution base64 PNG QR code.
- **Fail-safe Discovery**: If email invites are missed or delayed, any participant can scan the public QR code directly with their mobile camera to submit a join request to the team leader.

### 3. 🎯 Skill-Based Candidate Matching & Ranking
- Communicates with Server 1 (`POST /api/teamMates`) to analyze candidate skill sets against each architectural track.
- Calculates an exact match percentage (45%–98%) and generates a **"Why Matched"** badge for transparency.

### 4. 🛡️ Trust & Control Email Outreach (Human-in-the-Loop)
- Clicking **"Send Mail"** next to any candidate triggers an AI-generated personalized outreach draft.
- The email pitches the project vision, specifies the exact role and tech stack assigned to them, and embeds the public join link & QR code.
- **Review Modal**: The leader reviews and edits the draft before dispatching.
- **Anti-Duplicate Lock**: Once sent via Nodemailer, the card updates to a green checkmark (**`Sent ✓`**) and is disabled to prevent duplicate emails.

### 5. 💬 Real-Time Team Collaboration & Feed
- Real-time team chat room powered by **Socket.io**.
- Attachments, documents, and design links stored securely via **Convex Cloud**.
- Responsive, dark-themed UI built with **Tailwind CSS** and **NextUI**.

---

## 📡 Huddle AI Concierge API (Port 5000)

| Endpoint | Method | Payload / Params | Description |
| :--- | :--- | :--- | :--- |
| `/api/plan-team` | `POST` | `{ description, techStack, membersNeeded, timeline }` | Decomposes architecture via LangChain, generates QR code, and retrieves ranked candidates. |
| `/api/generate-draft` | `POST` | `{ teamId, candidate, role, projectInfo }` | Generates a personalized outreach email draft via ChatGroq. |
| `/api/send-invite` | `POST` | `{ teamId, candidateId, candidateEmail, subject, body }` | Dispatches invite via Nodemailer and activates the duplicate lock. |
| `/api/team-status/:teamId` | `GET` | `/:teamId` | Returns current invite counts and invited candidate records. |
| `/api/health` | `GET` | — | Microservice health and status check. |

---

## 🚀 Quick Start Guide

### Prerequisites
- Node.js (v18+ or v22+)
- MongoDB Atlas Connection URI
- Groq API Key ([Get a free key at Groq Console](https://console.groq.com))

---

### Step 1: Start Huddle Core (Server 1)

```bash
cd find-your-hackathonmates
npm install
npm run dev
```
*Core platform runs on **http://localhost:3000***

**Configuration (`find-your-hackathonmates/.env`):**
```env
PORT=3000
MONGO_URI=your_mongodb_connection_string
JWT_SECRET=your_jwt_secret
GOOGLE_ACCOUNT_USER=your_gmail@gmail.com
GOOGLE_ACCOUNT_PASS=your_gmail_app_password
```

---

### Step 2: Start Huddle AI Concierge (Server 2)

Open a new terminal window:
```bash
cd ai-teammates-service
npm install
npm run dev
```
*AI Concierge runs on **http://localhost:5000***

**Configuration (`ai-teammates-service/.env`):**
```env
PORT=5000
MAIN_SERVER_URL=http://localhost:3000
PUBLIC_APP_URL=http://localhost:3000

# LangChain.js & Groq
GROQ_API_KEY=your_groq_api_key
GROQ_MODEL=llama-3.3-70b-versatile

# Nodemailer / Gmail
GOOGLE_ACCOUNT_USER=your_gmail@gmail.com
GOOGLE_ACCOUNT_PASS=your_gmail_app_password
```

---

### Step 3: Run Automated Pipeline Tests

Execute the automated test suite verifying QR generation, LangChain decomposition, candidate scoring, and duplicate-locking:
```bash
cd ai-teammates-service
npm test
```

---

## 🛠️ Technology Stack

- **Client & Hybrid Web**: Next.js 15, React, Tailwind CSS, Lucide Icons, React-Toastify
- **Backend Services**: Node.js, Express.js
- **Agentic AI**: LangChain.js, ChatGroq, Llama-3 (`llama-3.3-70b-versatile`), Zod
- **Database**: MongoDB Atlas with Mongoose
- **Real-Time Communication**: Socket.io
- **Utilities**: QRCode, Nodemailer (Gmail / SMTP / Simulation)
- **Cloud Assets**: Convex Cloud

---

## 👥 Hackathon Team

- **Shaurya Aditya Verma** ([@shauryaadi99](https://github.com/shauryaadi99)) — AI System Architecture, LangChain Orchestration & Microservices
- **Pratham Agrawal** ([@prthm45-kanha](https://github.com/prthm45-kanha)) — Frontend Architecture, UI/UX & Integration

---

*Huddle — by Microland • Developed for the Microland Hackathon 2026.*
```
