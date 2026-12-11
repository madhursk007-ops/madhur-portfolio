import os, json, re, hashlib
from datetime import datetime, timezone
from sqlalchemy import create_engine
from sqlalchemy.orm import sessionmaker
from google.oauth2.credentials import Credentials
from google.auth.transport.requests import Request as GoogleRequest
from googleapiclient.discovery import build
from main import OAuthCredential, MailEvent, SessionLocal, cipher, APP_EMAIL

STAGES = [
    ("Rejected", r"\b(rejected|unsuccessful|not selected|will not be moving forward|regret to inform)\b"),
    ("Offer", r"\b(offer letter|employment offer|job offer|congratulations.*offer)\b"),
    ("Interview", r"\b(interview|technical round|hiring manager round|schedule.*discussion)\b"),
    ("Assessment", r"\b(assessment|coding test|hackerrank|online test|technical test|take.?home)\b"),
    ("Shortlisted", r"\b(shortlisted|short.?listed|selected for the next round)\b"),
    ("Under Review", r"\b(under review|reviewing your application|application received|application confirmation|thank you for applying)\b"),
    ("Closed", r"\b(position has been filled|job requisition.*closed|role is now closed|application withdrawn)\b")
]

def parse_stage(text):
    for stage, pattern in STAGES:
        if re.search(pattern, text, re.I | re.S):
            return stage
    return None

def header(headers, name):
    return next((h.get("value","") for h in headers if h.get("name","").lower()==name.lower()), "")

def sync_account():
    with SessionLocal() as db:
        row = db.get(OAuthCredential, APP_EMAIL)
        if not row:
            return {"ok":False,"error":"Gmail is not connected yet."}
        token = json.loads(cipher().decrypt(row.encrypted_token.encode()).decode())
        creds = Credentials.from_authorized_user_info(token, scopes=["https://www.googleapis.com/auth/gmail.readonly"])
        if creds.expired and creds.refresh_token:
            creds.refresh(GoogleRequest())
            token["token"] = creds.token
            token["expiry"] = creds.expiry.strftime("%Y-%m-%dT%H:%M:%S.%fZ") if creds.expiry else None
            row.encrypted_token = cipher().encrypt(json.dumps(token).encode()).decode()
            db.commit()
        service = build("gmail","v1",credentials=creds,cache_discovery=False)
        result = service.users().messages().list(userId="me",q="newer_than:365d {application interview assessment rejected offer shortlisted} -in:sent",maxResults=500).execute()
        messages = result.get("messages",[])
        added = 0
        for item in messages:
            msg = service.users().messages().get(userId="me",id=item["id"],format="metadata",metadataHeaders=["From","Subject","Date"]).execute()
            payload = msg.get("payload",{})
            headers = payload.get("headers",[])
            subject = header(headers,"Subject")
            sender = header(headers,"From")
            snippet = msg.get("snippet","")
            text = (subject + " " + snippet + " " + sender).lower()
            stage = parse_stage(text)
            if not stage:
                continue
            raw_date = header(headers,"Date")
            try:
                from email.utils import parsedate_to_datetime
                date = parsedate_to_datetime(raw_date).astimezone(timezone.utc).date().isoformat()
            except Exception:
                date = datetime.now(timezone.utc).date().isoformat()
            # Derive a lightweight employer hint from the sender display name or employer domain.
            from email.utils import parseaddr
            display_name, sender_addr = parseaddr(sender)
            company = display_name.strip() if display_name and not re.search(r"no.?reply|notification|careers|recruitment|talent", display_name, re.I) else ""
            if not company and "@" in sender_addr:
                domain = sender_addr.rsplit("@",1)[1].lower().split(".")
                if len(domain) > 1 and domain[0] not in {"gmail","outlook","hotmail","yahoo","greenhouse","lever","workday","smartrecruiters","ashby","linkedin","indeed"}:
                    company = domain[0].replace("-"," ")
            role = ""
            m = re.search(r"(?:position|role|job title)\s*[:\-]\s*([^.;]{3,100})", snippet, re.I)
            if m: role = m.group(1).strip()
            event_id = hashlib.sha256(item["id"].encode()).hexdigest()
            if db.query(MailEvent).filter_by(message_id=item["id"]).first():
                continue
            db.add(MailEvent(id=event_id,message_id=item["id"],subject=subject[:500],snippet=(sender+" | "+snippet)[:1000],
                             company_hint=company[:120],role_hint=role[:160],stage=stage,email_date=date))
            added += 1
        db.commit()
        return {"ok":True,"checked":len(messages),"new_events":added}

if __name__ == "__main__":
    print(sync_account())
