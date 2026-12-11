import os, json, base64, hashlib, re, hmac
from datetime import datetime, timezone
from urllib.parse import urlencode
from fastapi import FastAPI, Request, HTTPException, Depends, Header
from fastapi.responses import RedirectResponse, JSONResponse
from starlette.middleware.sessions import SessionMiddleware
from fastapi.middleware.cors import CORSMiddleware
from sqlalchemy import create_engine, Column, String, Text, DateTime, UniqueConstraint
from sqlalchemy.orm import declarative_base, sessionmaker
from cryptography.fernet import Fernet
from google_auth_oauthlib.flow import Flow
from googleapiclient.discovery import build

APP_EMAIL = os.getenv("GMAIL_ACCOUNT_EMAIL", "madhursk007@gmail.com").lower()
SCOPES = ["https://www.googleapis.com/auth/gmail.readonly"]
DATABASE_URL = os.getenv("DATABASE_URL", "sqlite:///./applytrack-local.db").replace("postgres://", "postgresql+psycopg://", 1)
engine = create_engine(DATABASE_URL, pool_pre_ping=True, connect_args={"check_same_thread": False} if DATABASE_URL.startswith("sqlite") else {})
SessionLocal = sessionmaker(bind=engine, expire_on_commit=False)
Base = declarative_base()

class OAuthCredential(Base):
    __tablename__ = "oauth_credentials"
    account = Column(String, primary_key=True)
    encrypted_token = Column(Text, nullable=False)
    updated_at = Column(DateTime(timezone=True), default=lambda: datetime.now(timezone.utc))

class MailEvent(Base):
    __tablename__ = "mail_events"
    id = Column(String, primary_key=True)
    message_id = Column(String, nullable=False, unique=True)
    subject = Column(Text, default="")
    snippet = Column(Text, default="")
    company_hint = Column(String, default="")
    role_hint = Column(String, default="")
    stage = Column(String, nullable=False)
    email_date = Column(String, default="")
    created_at = Column(DateTime(timezone=True), default=lambda: datetime.now(timezone.utc))

Base.metadata.create_all(engine)
app = FastAPI(title="ApplyTrack Gmail Sync", version="1.0.0")
app.add_middleware(CORSMiddleware, allow_origins=["https://madhursk007-ops.github.io"], allow_credentials=True, allow_methods=["GET","POST"], allow_headers=["*","X-ApplyTrack-Key"])
app.add_middleware(SessionMiddleware, secret_key=os.getenv("SESSION_SECRET", "development-only-change-before-oauth"), https_only=True, same_site="lax")

def verify_api_key(api_key: str = Header(default="", alias="X-ApplyTrack-Key")):
    expected = os.getenv("API_ACCESS_TOKEN", "")
    if not expected:
        raise HTTPException(503, "API access key is not configured.")
    if not hmac.compare_digest(api_key, expected):
        raise HTTPException(401, "Invalid ApplyTrack sync key.")
    return True

def cipher():
    key = os.getenv("TOKEN_ENCRYPTION_KEY")
    if not key:
        raise HTTPException(503, "Backend encryption key is not configured.")
    return Fernet(key.encode())

def flow_for(request: Request, state=None):
    if not all(os.getenv(k) for k in ["GOOGLE_CLIENT_ID","GOOGLE_CLIENT_SECRET","GOOGLE_REDIRECT_URI","DATABASE_URL","TOKEN_ENCRYPTION_KEY"]):
        raise HTTPException(503, "Google OAuth credentials are not configured yet.")
    client = {"web": {
        "client_id": os.environ["GOOGLE_CLIENT_ID"],
        "client_secret": os.environ["GOOGLE_CLIENT_SECRET"],
        "auth_uri": "https://accounts.google.com/o/oauth2/auth",
        "token_uri": "https://oauth2.googleapis.com/token",
        "redirect_uris": [os.environ["GOOGLE_REDIRECT_URI"]]
    }}
    f = Flow.from_client_config(client, scopes=SCOPES, state=state)
    f.redirect_uri = os.environ["GOOGLE_REDIRECT_URI"]
    return f

@app.get("/")
def health():
    return {"service":"ApplyTrack Gmail Sync","status":"ok","gmail_scope":"gmail.readonly"}

@app.get("/auth/google")
def auth_google(request: Request):
    f = flow_for(request)
    url, state = f.authorization_url(
        access_type="offline", include_granted_scopes="true",
        prompt="consent", login_hint=APP_EMAIL
    )
    request.session["oauth_state"] = state
    return RedirectResponse(url)

@app.get("/oauth2callback")
def oauth_callback(request: Request, state: str, code: str):
    expected = request.session.pop("oauth_state", None)
    if not expected or state != expected:
        raise HTTPException(400, "OAuth state validation failed")
    f = flow_for(request, state=state)
    f.fetch_token(code=code)
    creds = f.credentials
    profile = build("gmail", "v1", credentials=creds, cache_discovery=False).users().getProfile(userId="me").execute()
    if profile.get("emailAddress", "").lower() != APP_EMAIL:
        raise HTTPException(403, "You authorised a different Google account. Connect "+APP_EMAIL+".")
    if not creds.refresh_token:
        raise HTTPException(400, "Google did not return a refresh token. Reconnect and approve offline access.")
    token = {
        "token":creds.token, "refresh_token":creds.refresh_token,
        "token_uri":creds.token_uri, "client_id":creds.client_id,
        "client_secret":creds.client_secret, "scopes":creds.scopes,
        "expiry": creds.expiry.strftime("%Y-%m-%dT%H:%M:%S.%fZ") if creds.expiry else None
    }
    with SessionLocal() as db:
        row = db.get(OAuthCredential, APP_EMAIL)
        encrypted = cipher().encrypt(json.dumps(token).encode()).decode()
        if row:
            row.encrypted_token = encrypted
            row.updated_at = datetime.now(timezone.utc)
        else:
            db.add(OAuthCredential(account=APP_EMAIL, encrypted_token=encrypted))
        db.commit()
    return RedirectResponse(os.getenv("APPLYTRACK_RETURN_URL", "https://madhursk007-ops.github.io/madhur-portfolio/projects/applytrack/") + "?gmail=connected")

@app.get("/api/status")
def status(_: bool = Depends(verify_api_key)):
    with SessionLocal() as db:
        connected = db.get(OAuthCredential, APP_EMAIL) is not None
        count = db.query(MailEvent).count()
        latest = db.query(MailEvent).order_by(MailEvent.created_at.desc()).first()
    return {"connected":connected,"account":APP_EMAIL,"events":count,"last_sync":latest.created_at.isoformat() if latest else None}

@app.get("/api/events")
def events(_: bool = Depends(verify_api_key)):
    with SessionLocal() as db:
        rows = db.query(MailEvent).order_by(MailEvent.email_date.desc()).limit(300).all()
        return [{"id":r.id,"message_id":r.message_id,"subject":r.subject,"snippet":r.snippet,
                 "company":r.company_hint,"role":r.role_hint,"stage":r.stage,"email_date":r.email_date}
                for r in rows]

@app.post("/api/sync")
def sync_now(_: bool = Depends(verify_api_key)):
    from sync_gmail import sync_account
    return sync_account()

@app.post("/api/disconnect")
def disconnect(_: bool = Depends(verify_api_key)):
    with SessionLocal() as db:
        row = db.get(OAuthCredential, APP_EMAIL)
        if row:
            db.delete(row)
            db.commit()
    return {"connected":False}
