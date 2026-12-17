# ApplyTrack Gmail Sync backend

ApplyTrack supports separate Google-account sessions. Each connected account has its own encrypted OAuth refresh token and mailbox events are filtered by that account. The service requests only the Gmail `gmail.readonly` scope; it never sends, modifies, labels, or deletes mail. It stores message IDs, sender-derived company hints, subject, a short Gmail snippet, detected stage and date—not full message bodies.

## Multi-user OAuth and Google verification

- Google sign-in is account-selectable. Each user must explicitly authorise their own mailbox.
- The browser uses a secure, HttpOnly, cross-site session cookie. Do not replace this with a shared API key.
- Add the exact Render callback URL (`https://applytrack-gmail-sync.onrender.com/oauth2callback`) as an authorised redirect URI in Google Cloud.
- While the OAuth consent screen is in Testing, add each tester's Google address under Test users. Google refresh tokens for External apps in Testing expire after 7 days, so this is suitable only for a limited test.
- Before allowing general users, publish the OAuth consent screen and complete Google's verification requirements for the restricted Gmail read-only scope. Google may require a security assessment. Do not invite public users until approval is complete.
- Keep the OAuth app's app name, support email, privacy policy and authorised domains accurate. Never commit credentials or paste secrets into chat.

## Hosting and scheduled sync

- Render hosts the FastAPI web service.
- Supabase Postgres stores encrypted credentials and mailbox events.
- The GitHub Actions workflow `.github/workflows/applytrack-gmail-sync.yml` scans every connected mailbox once per hour and can also be run manually.
- The existing database is migrated in place: old mailbox events are assigned to `GMAIL_ACCOUNT_EMAIL` (the original account). No application history is intentionally deleted.
- Render Free services may sleep after inactivity. Supabase Free projects may pause after prolonged inactivity; this is not a production uptime guarantee.

## Required Render environment variables

- `DATABASE_URL`: Supabase Postgres connection string (use the Session Pooler connection string if the direct host is not reachable from Render).
- `SESSION_SECRET`: long random value used to sign browser sessions.
- `TOKEN_ENCRYPTION_KEY`: Fernet key used to encrypt OAuth refresh tokens.
- `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET`.
- `GOOGLE_REDIRECT_URI`: `https://applytrack-gmail-sync.onrender.com/oauth2callback`.
- `GMAIL_ACCOUNT_EMAIL`: original account email, used only to backfill existing events during the database migration.
- `APPLYTRACK_RETURN_URL`: `https://madhursk007-ops.github.io/madhur-portfolio/projects/applytrack/`.

## Required GitHub Actions secrets

- `APPLYTRACK_DATABASE_URL` — same Supabase connection string.
- `APPLYTRACK_TOKEN_ENCRYPTION_KEY` — same Fernet key.
- `APPLYTRACK_SESSION_SECRET` — same session secret.

## Generate secure values

```bash
python -c "from cryptography.fernet import Fernet; print(Fernet.generate_key().decode())"
python -c "import secrets; print(secrets.token_urlsafe(48))"
```

## Run locally

```bash
pip install -r requirements.txt
uvicorn main:app --host 0.0.0.0 --port 8000
```
