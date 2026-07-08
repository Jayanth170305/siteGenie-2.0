import os
import uuid
from datetime import datetime
from typing import Optional

from dotenv import load_dotenv
load_dotenv()

from fastapi import FastAPI, HTTPException, Depends, status
from fastapi.middleware.cors import CORSMiddleware
from fastapi.security import HTTPBearer, HTTPAuthorizationCredentials
from motor.motor_asyncio import AsyncIOMotorClient
from pydantic import BaseModel, EmailStr
import jwt

from auth_utils import hash_password, verify_password, create_token, decode_token
from llm_service import get_genie_response
from seed_data import CATEGORIES, WEBSITES

# ── App setup ────────────────────────────────────────────────────────────────
app = FastAPI(title="Site Genie API", version="1.0.0")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# ── DB ────────────────────────────────────────────────────────────────────────
MONGO_URL = os.getenv("MONGO_URL", "mongodb://localhost:27017")
DB_NAME = os.getenv("DB_NAME", "sitegenie")

@app.on_event("startup")
async def startup():
    app.state.client = AsyncIOMotorClient(MONGO_URL)
    app.state.db = app.state.client[DB_NAME]
    await seed_admin()

@app.on_event("shutdown")
async def shutdown():
    app.state.client.close()

async def get_db():
    return app.state.db

async def seed_admin():
    db = app.state.db
    admin_email = os.getenv("ADMIN_EMAIL", "admin@sitegenie.com")
    existing = await db.users.find_one({"email": admin_email})
    if not existing:
        await db.users.insert_one({
            "id": str(uuid.uuid4()),
            "email": admin_email,
            "name": "Admin",
            "password_hash": hash_password(os.getenv("ADMIN_PASSWORD", "Admin@123")),
            "role": "admin",
            "created_at": datetime.utcnow().isoformat(),
        })
        print("✅ Admin user seeded")
    
    demo_email = "demo@sitegenie.com"
    existing_demo = await db.users.find_one({"email": demo_email})
    if not existing_demo:
        await db.users.insert_one({
            "id": str(uuid.uuid4()),
            "email": demo_email,
            "name": "Demo User",
            "password_hash": hash_password("Demo@123"),
            "role": "user",
            "created_at": datetime.utcnow().isoformat(),
        })
        print("✅ Demo user seeded")

# ── Auth dependency ────────────────────────────────────────────────────────────
bearer = HTTPBearer()

async def current_user(
    credentials: HTTPAuthorizationCredentials = Depends(bearer),
    db=Depends(get_db)
):
    payload = decode_token(credentials.credentials)
    user = await db.users.find_one({"id": payload["sub"]})
    if not user:
        raise HTTPException(status_code=401, detail="User not found")
    return user

# ── Pydantic models ────────────────────────────────────────────────────────────
class RegisterBody(BaseModel):
    name: str
    email: str
    password: str

class LoginBody(BaseModel):
    email: str
    password: str

class StartChatBody(BaseModel):
    query: str

class MessageBody(BaseModel):
    session_id: str
    message: str

# ── Auth routes ────────────────────────────────────────────────────────────────
@app.post("/api/auth/register")
async def register(body: RegisterBody, db=Depends(get_db)):
    existing = await db.users.find_one({"email": body.email})
    if existing:
        raise HTTPException(status_code=400, detail="Email already registered")
    
    user_id = str(uuid.uuid4())
    user = {
        "id": user_id,
        "email": body.email,
        "name": body.name,
        "password_hash": hash_password(body.password),
        "role": "user",
        "created_at": datetime.utcnow().isoformat(),
    }
    await db.users.insert_one(user)
    token = create_token(user_id, body.email)
    return {"token": token, "user": {"id": user_id, "name": body.name, "email": body.email}}

@app.post("/api/auth/login")
async def login(body: LoginBody, db=Depends(get_db)):
    user = await db.users.find_one({"email": body.email})
    if not user or not verify_password(body.password, user["password_hash"]):
        raise HTTPException(status_code=401, detail="Invalid credentials")
    token = create_token(user["id"], user["email"])
    return {"token": token, "user": {"id": user["id"], "name": user["name"], "email": user["email"]}}

@app.get("/api/auth/me")
async def me(user=Depends(current_user)):
    return {"id": user["id"], "name": user["name"], "email": user["email"], "role": user.get("role", "user")}

# ── Chat routes ────────────────────────────────────────────────────────────────
@app.post("/api/chat/start")
async def start_chat(body: StartChatBody, user=Depends(current_user), db=Depends(get_db)):
    session_id = str(uuid.uuid4())
    
    # Call LLM
    result = await get_genie_response([], user_query=body.query)
    
    messages = [
        {"role": "user", "content": body.query},
    ]
    
    if result["type"] == "question":
        messages.append({"role": "assistant", "content": result["message"]})
        status_val = "active"
        genie_reply = result["message"]
        final_data = None
    else:
        messages.append({"role": "assistant", "content": str(result["data"])})
        status_val = "completed"
        genie_reply = None
        final_data = result["data"]
    
    session = {
        "id": session_id,
        "user_id": user["id"],
        "initial_query": body.query,
        "messages": messages,
        "status": status_val,
        "result": final_data,
        "created_at": datetime.utcnow().isoformat(),
        "updated_at": datetime.utcnow().isoformat(),
    }
    await db.sessions.insert_one(session)
    
    return {
        "session_id": session_id,
        "type": result["type"],
        "message": genie_reply,
        "result": final_data,
    }

@app.post("/api/chat/message")
async def send_message(body: MessageBody, user=Depends(current_user), db=Depends(get_db)):
    session = await db.sessions.find_one({"id": body.session_id, "user_id": user["id"]})
    if not session:
        raise HTTPException(status_code=404, detail="Session not found")
    if session["status"] == "completed":
        raise HTTPException(status_code=400, detail="Session already completed")
    
    messages = session["messages"]
    messages.append({"role": "user", "content": body.message})
    
    result = await get_genie_response(messages)
    
    if result["type"] == "question":
        messages.append({"role": "assistant", "content": result["message"]})
        status_val = "active"
        final_data = None
        genie_reply = result["message"]
    else:
        messages.append({"role": "assistant", "content": "Here are your recommendations!"})
        status_val = "completed"
        final_data = result["data"]
        genie_reply = None
    
    await db.sessions.update_one(
        {"id": body.session_id},
        {"$set": {
            "messages": messages,
            "status": status_val,
            "result": final_data,
            "updated_at": datetime.utcnow().isoformat(),
        }}
    )
    
    return {
        "type": result["type"],
        "message": genie_reply,
        "result": final_data,
    }

# ── Recommendations (history) ──────────────────────────────────────────────────
@app.get("/api/recommendations")
async def list_recommendations(user=Depends(current_user), db=Depends(get_db)):
    cursor = db.sessions.find({"user_id": user["id"]}).sort("created_at", -1)
    sessions = []
    async for s in cursor:
        s.pop("_id", None)
        sessions.append(s)
    return sessions

@app.get("/api/recommendations/{session_id}")
async def get_recommendation(session_id: str, user=Depends(current_user), db=Depends(get_db)):
    session = await db.sessions.find_one({"id": session_id, "user_id": user["id"]})
    if not session:
        raise HTTPException(status_code=404, detail="Not found")
    session.pop("_id", None)
    return session

@app.delete("/api/recommendations/{session_id}")
async def delete_recommendation(session_id: str, user=Depends(current_user), db=Depends(get_db)):
    result = await db.sessions.delete_one({"id": session_id, "user_id": user["id"]})
    if result.deleted_count == 0:
        raise HTTPException(status_code=404, detail="Not found")
    return {"message": "Deleted"}

# ── Browse ─────────────────────────────────────────────────────────────────────
@app.get("/api/categories")
async def get_categories():
    return CATEGORIES

@app.get("/api/websites")
async def get_websites(category: Optional[str] = None):
    if category:
        return [w for w in WEBSITES if w["category"] == category]
    return WEBSITES

@app.get("/")
async def root():
    return {"message": "Site Genie API is running 🧞"}
