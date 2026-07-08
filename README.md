# Site Genie — AI-powered Website Recommender

**Site Genie** is a conversational web app that helps users discover the perfect website for any need — buying shoes, converting images to PDFs, learning Python, streaming sports and more. Users describe what they want, the Genie (Claude Sonnet 4.5) asks 2–4 clarifying questions (quality vs price, volume, features), then returns 3–5 ranked websites with reasons, pros and prices in Indian Rupees (₹).

Built as a final-year BCA group project.

---

## Features

- Conversational Q&A recommendation flow (multi-turn with Claude Sonnet 4.5)
- Curated library of 40+ websites across 10 categories (shopping, tools, learning, entertainment, news, finance, travel, food, health, social)
- User accounts with JWT-based auth
- Recommendation history per user (save, revisit, delete)
- Browse categories with filters
- Prices displayed in ₹ (Indian users first)
- Premium dark "jewel" theme (Midnight Blue + Sahara Gold) with Playfair Display + Outfit fonts

---

## Tech stack

| Layer | Tech |
| --- | --- |
| Frontend | React 19 (JavaScript) + React Router + Tailwind CSS + lucide-react + sonner |
| Backend | FastAPI (Python 3.11) + Motor (async Mongo driver) + PyJWT + bcrypt |
| Database | MongoDB |
| LLM | Claude Sonnet 4.5 via the official `anthropic` Python SDK |
| Auth | Custom email/password with JWT Bearer tokens |
| Styling | Tailwind CSS, custom CSS variables, Google Fonts (Playfair Display, Outfit) |

**Languages used:** JavaScript (frontend), Python (backend), CSS (Tailwind utility classes).

---

## Project structure

```
sitegenie/
├── backend/
│   ├── server.py              # FastAPI app, routes, startup seed
│   ├── auth_utils.py          # bcrypt + JWT helpers, get_current_user
│   ├── llm_service.py         # Claude Sonnet 4.5 Genie service
│   ├── seed_data.py           # Curated categories & websites (40+)
│   ├── requirements.txt
│   └── .env                   # MONGO_URL, DB_NAME, ANTHROPIC_API_KEY, JWT_SECRET
├── frontend/
│   ├── src/
│   │   ├── App.js             # Router
│   │   ├── index.js / index.css (Tailwind + theme)
│   │   ├── context/AuthContext.jsx
│   │   ├── lib/api.js         # Axios instance with Bearer token
│   │   ├── components/        # Navbar, ProtectedRoute, RecommendationCard
│   │   └── pages/             # Landing, Login, Register, Chat, History, Categories
│   ├── public/index.html
│   ├── package.json
│   └── tailwind.config.js
└── README.md
```

---

## Run locally

### Prerequisites
- Node.js 18+ and yarn (or npm)
- Python 3.11+
- MongoDB running locally on `mongodb://localhost:27017`
- An Anthropic API key from https://console.anthropic.com

### 1. Backend

```bash
cd backend

# Install dependencies
pip install -r requirements.txt

# Set your Anthropic API key in .env
# Edit .env and replace: ANTHROPIC_API_KEY=your_anthropic_api_key_here

# Start the server
uvicorn server:app --reload --host 0.0.0.0 --port 8001
```

### 2. Frontend

```bash
cd frontend
yarn install
yarn start
```

Open http://localhost:3000.

### Test credentials (auto-seeded on first boot)

| Role | Email | Password |
| --- | --- | --- |
| Admin | `admin@sitegenie.com` | `Admin@123` |
| User  | `demo@sitegenie.com`  | `Demo@123`  |

Or register your own account via the `/register` page.

---

## Key API endpoints (all under `/api`)

| Method | Path | Description |
| --- | --- | --- |
| POST | `/auth/register` | Create account, returns JWT |
| POST | `/auth/login` | Exchange email/password for JWT |
| GET  | `/auth/me` | Current user (Bearer token) |
| POST | `/chat/start` | Start a new wish with initial query |
| POST | `/chat/message` | Send follow-up answer in a session |
| GET  | `/recommendations` | List user's past sessions |
| GET  | `/recommendations/{id}` | Fetch full session + final picks |
| DELETE | `/recommendations/{id}` | Delete a session |
| GET  | `/categories` | All categories |
| GET  | `/websites?category=<id>` | Curated websites (filter by category) |

---

## How the AI flow works

1. User types a need → frontend calls `POST /api/chat/start`.
2. Backend spins up an Anthropic `AsyncAnthropic` client, primed with a system prompt that includes the curated website library as grounding context.
3. Genie responds with a short clarifying question (≤ 40 words).
4. User answers → `POST /api/chat/message` continues the conversation (history replayed for context).
5. After 2–4 turns, Genie emits a fenced ` ```json ``` ` block with `{ type: "final", summary, recommendations: [...] }`.
6. Backend parses, persists the final result into `sessions.result`, marks session `completed`.
7. Frontend hides the input, renders recommendation cards with name, URL, match score, pros, and ₹ price range.

---

## Screens

- **Landing** – starry hero, features, how-it-works, category tiles, final CTA
- **Login / Register** – bordered glass cards, Playfair headings
- **Chat** – suggestion chips, message bubbles (gold-tinted Genie vs. navy user), live "Genie is thinking…" state, recommendation grid on completion
- **History** – list of past wishes, click to replay conversation + picks, delete
- **Categories** – filterable grid of curated sites with tags and ₹ prices

---

## Environment variables (backend/.env)

| Variable | Description |
| --- | --- |
| `MONGO_URL` | MongoDB connection string (default: `mongodb://localhost:27017`) |
| `DB_NAME` | Database name (default: `sitegenie`) |
| `ANTHROPIC_API_KEY` | Your Anthropic API key (get from console.anthropic.com) |
| `JWT_SECRET` | Secret key for signing JWT tokens |
| `JWT_EXPIRE_HOURS` | Token expiry in hours (default: 72) |
| `ADMIN_EMAIL` | Admin account email (auto-seeded) |
| `ADMIN_PASSWORD` | Admin account password (auto-seeded) |

---

## Credits

Team project — BCA Final Year, Seshadripuram Education Trust (SET), Bangalore.
AI brains: Claude Sonnet 4.5 via the official Anthropic Python SDK.
