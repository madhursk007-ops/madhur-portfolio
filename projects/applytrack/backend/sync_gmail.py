import os, json, re, hashlib, argparse
from datetime import datetime, timezone
from email.utils import parsedate_to_datetime, parseaddr
from google.oauth2.credentials import Credentials
from google.auth.transport.requests import Request as GoogleRequest
from googleapiclient.discovery import build
from main import OAuthCredential, MailEvent, SessionLocal, cipher

SCOPES = ["https://www.googleapis.com/auth/gmail.readonly"]
STAGES = [
    ("Rejected", r"\\b(rejected|unsuccessful|not selected|will not be moving forward|regret to inform)\\b"),
    ("Offer", r"\\b(offer letter|employment offer|job offer|congratulations.*offer)\\b"),
    ("Interview", r"\\b(interview|technical round|hiring manager round|schedule.*discussion)\\b"),
    ("Assessment", r"\\b(assessment|coding test|hackerrank|online test|technical test|take.?home)\\b"),
    ("Shortlisted", r"\\b(shortlisted|short.?listed|selected for the next round)\\b"),
    ("Under Review", r"\\b(under review|reviewing your application|application received|application confirmation|thank you for applying)\\b"),
    ("Closed", r"\\b(position has been filled|job requisition.*closed|role is now closed|application withdrawn)\\b")
]

def parse_stage(value):
    for stage, pattern in STAGES:
        if re.search(pattern, value, re.I | re.S):
            return stage
    return None

def header(headers, name):
    return next((h.get("value", "") for h in headers if h.get("name", "").lower() == name.lower()), "")

def sync_account(account):
    account = account.lower().strip()
    with SessionLocal() as db:
        row = db.get(OAuthCredential, account)
        if not row:
            return {"ok": False, "account": account, "error": "Gmail is not connected."}
        token = json.loads(cipher().decrypt(row.encrypted_token.encode()).decode())
        creds = Credentials.from_authorized_user_info(token, scopes=SCOPES)
        if creds.expired and creds.refresh_token:
            creds.refresh(GoogleRequest())
            token["token"] = creds.token
            token["expiry"] = creds.expiry.strftime("%Y-%m-%dT%H:%M:%S.%fZ") if creds.expiry else None
            row.encrypted_token = cipher().encrypt(json.dumps(token).encode()).decode()
            db.commit()
        service = build("gmail", "v1", credentials=creds, cache_discovery=False)
        result = service.users().messages().list(userId="me", q="newer_than:365d {application interview assessment rejected offer shortlisted} -in:sent", maxResults=500).execute()
        messages = result.get("messages", [])
        added = 0
        for item in messages:
            msg = service.users().messages().get(userId="me", id=item["id"], format="metadata", metadataHeaders=["From", "Subject", "Date"]).execute()
            headers = msg.get("payload", {}).get("headers", [])
            subject, sender, snippet = header(headers, "Subject"), header(headers, "From"), msg.get("snippet", "")
            stage = parse_stage((subject + " " + snippet + " " + sender).lower())
            if not stage:
                continue
            raw_date = header(headers, "Date")
            try:
                date = parsedate_to_datetime(raw_date).astimezone(timezone.utc).date().isoformat()
            except Exception:
                date = datetime.now(timezone.utc).date().isoformat()
            display_name, sender_addr = parseaddr(sender)
            company = display_name.strip() if display_name and not re.search(r"no.?reply|notification|careers|recruitment|talent", display_name, re.I) else ""
            if not company and "@" in sender_addr:
                domain = sender_addr.rsplit("@", 1)[1].lower().split(".")
                if len(domain) > 1 and domain[0] not in {"gmail", "outlook", "hotmail", "yahoo", "greenhouse", "lever", "workday", "smartrecruiters", "ashby", "linkedin", "indeed"}:
                    company = domain[0].replace("-", " ")
            role = ""
            match = re.search(r"(?:position|role|job title)\\s*[:\\-]\\s*([^.;]{3,100})", snippet, re.I)
            if match:
                role = match.group(1).strip()
            scoped_message_id = account + ":" + item["id"]
            if db.query(MailEvent).filter_by(message_id=scoped_message_id).first():
                continue
            event_id = hashlib.sha256(scoped_message_id.encode()).hexdigest()
            db.add(MailEvent(id=event_id, message_id=scoped_message_id, account=account, subject=subject[:500],
                             snippet=(sender + " | " + snippet)[:1000], company_hint=company[:120],
                             role_hint=role[:160], stage=stage, email_date=date))
            added += 1
        db.commit()
        return {"ok": True, "account": account, "checked": len(messages), "new_events": added}

def sync_all_accounts():
    with SessionLocal() as db:
        accounts = [row.account for row in db.query(OAuthCredential).all()]
    results = [sync_account(account) for account in accounts]
    return {"ok": all(r.get("ok") for r in results), "accounts": len(accounts), "results": results}

if __name__ == "__main__":
    parser = argparse.ArgumentParser()
    parser.add_argument("--all", action="store_true", help="Sync every connected mailbox (hourly scheduler)")
    parser.add_argument("--account", help="Sync one exact email account")
    args = parser.parse_args()
    if args.all:
        print(json.dumps(sync_all_accounts()))
    elif args.account:
        print(json.dumps(sync_account(args.account)))
    else:
        raise SystemExit("Pass --all or --account.")
