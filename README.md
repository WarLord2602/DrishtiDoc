```markdown
# DrishtiDoc

**DrishtiDoc** is a full-stack, AI-powered document OCR and form auto-filling web application. Users store their identity documents once in a secure vault and automatically populate any blank form by uploading a file or snapping a photo with their camera.

## How It Works

1. **My IDs Vault:** Upload or capture an ID (Aadhaar, PAN, Passport, Student ID, etc.). DrishtiDoc runs OCR and uses Gemini to extract structured personal details into your reusable profile.
2. **Fill a Form:** Upload or snap a photo of any blank form (image or PDF). The backend bundles your saved ID profile and sends it alongside the form to the AI microservice.
3. **Intelligent Mapping:** Gemini exhaustively extracts every field on the form, splits compound values (such as breaking a full address into Street, City, State, ZIP/PIN, and Country), formats dates to ISO `YYYY-MM-DD`, and maps matching ID details.
4. **Review & Export:** Fields are clearly tagged as **From ID** or **Needs Input**. Users can edit values, add custom fields, save drafts or confirmed forms, inspect raw OCR text, and copy or download the filled data as JSON.

---

## Tech Stack

| Layer | Technologies |
| :--- | :--- |
| **Frontend** | React, TypeScript, Vite, Tailwind CSS, React Router, Axios, Lucide React |
| **Backend** | Node.js, Express, TypeScript, MongoDB (Mongoose), JWT, Bcrypt, Multer |
| **OCR & AI Microservice** | Python, FastAPI, Tesseract OCR, Pillow, PyMuPDF, Google Gemini API (`google-genai`) |
| **Deployment** | Vercel (Frontend), Render (Node Backend & Dockerized OCR Service), MongoDB Atlas |

---

## Key Features

* **Two-Stage AI Pipeline:** Separates identity extraction (`/extract-id`) from cross-document form mapping (`/autofill-form`) using structured Pydantic JSON schemas.
* **Mobile-First Camera Support:** Includes a live in-browser camera scanner (`getUserMedia`) with a framing overlay and front/rear camera toggle, plus a native mobile camera fallback (`capture="environment"`).
* **Image Preprocessing:** Automatically upscales low-resolution form templates and applies grayscale + auto-contrast before OCR for sharper text recognition.
* **Resilient Gemini Integration:** Implements retry/backoff logic and automatic model fallback to handle transient API spikes.
* **Secure Authentication:** Stateless JWT authentication with password hashing and per-user data isolation in MongoDB.

---

## Project Structure

```text
DrishtiDoc/
├── frontend/          # React + TypeScript + Tailwind CSS (Vite)
│   ├── public/
│   ├── src/
│   │   ├── components/  # Navbar, CameraCapture, UploadDropzone
│   │   ├── context/     # AppContext (Auth & Axios client)
│   │   ├── pages/       # Login, Dashboard, MyIds, Upload, ReviewForm
│   │   └── types/       # Shared TypeScript interfaces
│   └── vercel.json
├── backend/           # Node.js + Express + TypeScript API
│   └── src/
│       ├── config/      # MongoDB connection
│       ├── controllers/ # Auth, IDs, Forms
│       ├── middlewares/ # JWT auth, Multer memory storage
│       ├── models/      # User, IdDocument, DocumentRecord
│       └── routes/      # /api/auth, /api/ids, /api/forms
└── ocr-service/       # Python FastAPI + Tesseract + Gemini microservice
    ├── app/
    │   ├── main.py
    │   ├── ocr_pipeline.py
    │   ├── gemini_service.py
    │   └── schemas.py
    ├── Dockerfile
    └── requirements.txt

```

---

## Local Setup

### Prerequisites

* Node.js (v18+)
* Python (3.11+)
* [Tesseract OCR](https://github.com/tesseract-ocr/tesseract) installed locally
* MongoDB Atlas URI & Google Gemini API Key

### 1. Clone the Repository

```bash
git clone [https://github.com/WarLord2602/DrishtiDoc.git](https://github.com/WarLord2602/DrishtiDoc.git)
cd DrishtiDoc

```

### 2. Run the OCR & AI Microservice (`ocr-service/`)

```bash
cd ocr-service
python -m venv venv
# Windows:
.\venv\Scripts\activate
# macOS/Linux:
source venv/bin/activate

pip install -r requirements.txt

```

Create `ocr-service/.env`:

```env
GEMINI_API_KEY=your_gemini_api_key
GEMINI_MODEL=gemini-3.5-flash-lite

```

Start the service:

```bash
uvicorn app.main:app --reload --port 8000

```

### 3. Run the Backend (`backend/`)

```bash
cd backend
npm install

```

Create `backend/.env`:

```env
PORT=5000
MONGODB_URI=your_mongodb_atlas_uri
JWT_SECRET=your_jwt_secret
OCR_SERVICE_URL=http://localhost:8000
FRONTEND_URL=http://localhost:5173

```

Start the backend:

```bash
npm run dev

```

### 4. Run the Frontend (`frontend/`)

```bash
cd frontend
npm install

```

Create `frontend/.env`:

```env
VITE_API_URL=http://localhost:5000

```

Start the frontend:

```bash
npm run dev

```

Open `http://localhost:5173` in your browser.

---

## API Overview

| Service | Method | Endpoint | Description |
| --- | --- | --- | --- |
| **Backend** | `POST` | `/api/auth/register` | Register a new user |
| **Backend** | `POST` | `/api/auth/login` | Authenticate user & return JWT |
| **Backend** | `GET` | `/api/auth/me` | Fetch current authenticated user |
| **Backend** | `POST` | `/api/ids/extract` | Upload ID, run OCR + Gemini, save to vault |
| **Backend** | `GET/PUT/DELETE` | `/api/ids/:id` | List, update, or delete saved IDs |
| **Backend** | `POST` | `/api/forms/autofill` | Upload blank form & auto-fill using saved IDs |
| **Backend** | `GET/PUT/DELETE` | `/api/forms/:id` | Retrieve, edit/confirm, or delete filled forms |
| **OCR Service** | `POST` | `/extract-id` | Extract structured identity fields from an ID |
| **OCR Service** | `POST` | `/autofill-form` | Map user profile JSON onto blank form fields |

---

## Deployment

* **OCR Microservice:** Deployed on **Render** via `ocr-service/Dockerfile` (installs `tesseract-ocr` on `python:3.11-slim`).
* **Backend:** Deployed on **Render** as a Node Web Service (`npm install && npm run build`, start with `npm start`).
* **Frontend:** Deployed on **Vercel** with `frontend/vercel.json` SPA rewrites and `VITE_API_URL` pointing to the Render backend.

```

```