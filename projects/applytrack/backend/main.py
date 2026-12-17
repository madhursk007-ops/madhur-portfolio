import os, json, hmac
from datetime import datetime, timezone
from fastapi import FastAPI, Request, HTTPException, Depends
from fastapi.responses import RedirectResponse
from starlette.middleware.sessions import SessionMiddleware
from fastapi.middleware.cors import CORSMiddleware
from sqlalchemy import create_engine, Column, String, Text, DateTime, inspect, text
from sqlalchemy.orm import declarative_base, sessionmaker
from cryptography.fernet import Fernet
from google_auth_oauthlib.flow import Flow
from googleapiclient.discovery import build

DEFAULT_ACCOUNT = os.getenv("GMAIL_ACCOUNT_EMAIL", "madhursk007@gmail.com").lower()
FRONTEND_ORIGIN = "https://madhursk007-ops.github.io"
RETURN_URL = os.getenv("APPLYTRACK_RETURN_URL", FRONTEND_ORIGIN + "/madhur-portfolio/projects/applytrack/")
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
    account = Column(String, nullable=False, index=True)
    subject = Column(Text, default="")
    snippet = Column(Text, default="")
    company_hint = Column(String, default="")
    role_hint = Column(String, default="")
    stage = Column(String, nullable=False)
    email_date = Column(String, default="")
    created_at = Column(DateTime(timezone=True), default=lambda: datetime.now(timezone.utc))

Base.metadata.create_all(engine)

# Backfill the existing single-user table without dropping application history.
if "account" not in {c["name"] for c in inspect(engine).get_columns("mail_events")}:
    with engine.begin() as conn:
        conn.execute(text("ALTER TABLE mail_events ADD COLUMN account VARCHAR"))
        conn.execute(text("UPDATE mail_events SET account = :account WHERE account IS NULL"), {"account": DEFAULT_ACCOUNT})
with engine.begin() as conn:
    conn.execute(text("UPDATE mail_events SET message_id = account || ':' || message_id WHERE account IS NOT NULL AND message_id NOT LIKE account || ':%'"))
    conn.execute(text("CREATE INDEX IF NOT EXISTS ix_mail_events_account ON mail_events (account)"))

app = FastAPI(title="ApplyTrack Gmail Sync", version="2.0.0")
app.add_middleware(CORSMiddleware, allow_origins=[FRONTEND_ORIGIN], allow_credentials=True, allow_methods=["GET", "POST"], allow_headers=["Content-Type"])
app.add_middleware(SessionMiddleware, secret_key=os.getenv("SESSION_SECRET", "development-only-change-before-oauth"), https_only=True, same_site="none")

@app.middleware("http")
async def protect_cookie_mutations(request: Request, call_next):
    if request.method == "POST":
        origin = request.headers.get("origin")
        if origin != FRONTEND_ORIGIN:
            from fastapi.responses import JSONResponse
            return JSONResponse({"detail": "Invalid request origin."}, status_code=403)
    return await call_next(request)

def cipher():
    key = os.getenv("TOKEN_ENCRYPTION_KEY")
    if not key:
        raise HTTPException(503, "Backend encryption key is not configured.")
    return Fernet(key.encode())

def flow_for(state=None):
    required = ["GOOGLE_CLIENT_ID", "GOOGLE_CLIENT_SECRET", "GOOGLE_REDIRECT_URI", "DATABASE_URL", "TOKEN_ENCRYPTION_KEY"]
    if not all(os.getenv(k) for k in required):
        raise HTTPException(503, "Google OAuth credentials are not configured.")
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

def current_account(request: Request):
    account = (request.session.get("account") or "").lower()
    if not account:
        raise HTTPException(401, "Sign in with Google to access this mailbox.")
    with SessionLocal() as db:
        if db.get(OAuthCredential, account) is None:
            raise HTTPException(401, "Google account is not connected.")
    return account

@app.get("/")
def health():
    return {"service": "ApplyTrack Gmail Sync", "status": "ok", "version": "2.0.0"}

@app.get("/auth/google")
def auth_google(request: Request):
    f = flow_for()
    url, state = f.authorization_url(access_type="offline", include_granted_scopes="true", prompt="select_account consent")
    request.session["oauth_state"] = state
    return RedirectResponse(url)

@app.get("/oauth2callback")
def oauth_callback(request: Request, state: str, code: str):
    expected = request.session.pop("oauth_state", None)
    if not expected or state != expected:
        raise HTTPException(400, "OAuth state validation failed. Please start Google sign-in again.")
    f = flow_for(state=state)
    f.fetch_token(code=code)
    creds = f.credentials
    profile = build("gmail", "v1", credentials=creds, cache_discovery=False).users().getProfile(userId="me").execute()
    account = profile.get("emailAddress", "").lower().strip()
    if not account or not creds.refresh_token:
        raise HTTPException(400, "Google did not return a usable account and refresh token. Reconnect and approve offline access.")
    token = {
        "token": creds.token, "refresh_token": creds.refresh_token,
        "token_uri": creds.token_uri, "client_id": creds.client_id,
        "client_secret": creds.client_secret, "scopes": creds.scopes,
        "expiry": creds.expiry.strftime("%Y-%m-%dT%H:%M:%S.%fZ") if creds.expiry else None
    }
    with SessionLocal() as db:
        row = db.get(OAuthCredential, account)
        encrypted = cipher().encrypt(json.dumps(token).encode()).decode()
        if row:
            row.encrypted_token = encrypted
            row.updated_at = datetime.now(timezone.utc)
        else:
            db.add(OAuthCredential(account=account, encrypted_token=encrypted))
        db.commit()
    request.session.clear()
    request.session["account"] = account
    return RedirectResponse(RETURN_URL + "?gmail=connected")

@app.get("/api/status")
def status(account: str = Depends(current_account)):
    with SessionLocal() as db:
        count = db.query(MailEvent).filter(MailEvent.account == account).count()
        latest = db.query(MailEvent).filter(MailEvent.account == account).order_by(MailEvent.created_at.desc()).first()
    return {"connected": True, "account": account, "events": count, "last_sync": latest.created_at.isoformat() if latest else None}

@app.get("/api/events")
def events(account: str = Depends(current_account)):
    with SessionLocal() as db:
        rows = db.query(MailEvent).filter(MailEvent.account == account).order_by(MailEvent.email_date.desc()).limit(500).all()
        return [{"id": r.id, "message_id": r.message_id, "subject": r.subject, "snippet": r.snippet,
                 "company": r.company_hint, "role": r.role_hint, "stage": r.stage, "email_date": r.email_date}
                for r in rows]

@app.post("/api/sync")
def sync_now(account: str = Depends(current_account)):
    from sync_gmail import sync_account
    return sync_account(account)

@app.post("/api/disconnect")
def disconnect(request: Request, account: str = Depends(current_account)):
    with SessionLocal() as db:
        row = db.get(OAuthCredential, account)
        if row:
            db.delete(row)
            db.commit()
    request.session.clear()
    return {"connected": False}

@app.post("/api/logout")
def logout(request: Request):
    request.session.clear()
    return {"signed_out": True}
