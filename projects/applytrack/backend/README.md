# ApplyTrack Gmail Sync backend

This service requests only the Gmail `gmail.readonly` scope. It never sends, modifies, labels, or deletes mail. OAuth refresh tokens are encrypted at rest with Fernet. The sync worker stores only message IDs, sender-derived company hints, subject, short Gmail snippet, detected stage and date; it does not persist full message bodies.

## Hosting and schedule
- Deploy the FastAPI service on Render's **Free** web-service plan (it may sleep after inactivity; the first request can take about a minute).
- Use a Supabase **Free** Postgres project for durable token/event storage. Supabase free projects can pause after a week of insufficient database activity; the hourly GitHub Action should keep the database active, but this is not a production uptime guarantee.
- The GitHub Actions workflow in `.github/workflows/applytrack-gmail-sync.yml` scans once per hour and can also be run manually. It uses no paid cron service.
- Render Free Postgres is deliberately not used because it expires after 30 days. Render scheduled cron jobs are paid.

## Google Cloud setup
1. Create/select a Google Cloud project and enable the Gmail API.
2. Configure the OAuth consent screen. Add `madhursk007@gmail.com` as a test user while the app is in Testing.
3. Create an OAuth Client ID of type **Web application**.
4. Add the exact `GOOGLE_REDIRECT_URI` from Render as an Authorized redirect URI.
5. Set the client ID and secret as Render environment variables. Never commit them or paste them into chat. Gmail `gmail.readonly` is a restricted scope; Google may show an unverified-app warning. This is configured as a personal-use app for one account, not a public integration.
6. Important: Google documents that refresh tokens for External apps left in Testing expire after 7 days. After confirming the personal integration works, move the consent screen to In production for ongoing use. Do not distribute this app to other users; public use can trigger verification and security-assessment requirements.

## Required Render environment variables
- `DATABASE_URL`: Supabase Postgres connection string (use the Session Pooler connection string if the direct host is not reachable from Render).
- `SESSION_SECRET`: long random value.
- `TOKEN_ENCRYPTION_KEY`: Fernet key.
- `API_ACCESS_TOKEN`: long random bearer key. Enter this same value in the ApplyTrack Gmail panel; it protects the API from public access.
- `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET`.
- `GOOGLE_REDIRECT_URI`: `https://YOUR-RENDER-SERVICE.onrender.com/oauth2callback`.
- `GMAIL_ACCOUNT_EMAIL`: `madhursk007@gmail.com`.
- `APPLYTRACK_RETURN_URL`: `https://madhursk007-ops.github.io/madhur-portfolio/projects/applytrack/`.

## Required GitHub Actions secrets
Add these under Repository Settings → Secrets and variables → Actions:
- `APPLYTRACK_DATABASE_URL` — same Supabase connection string.
- `APPLYTRACK_TOKEN_ENCRYPTION_KEY` — same Fernet key.
- `APPLYTRACK_SESSION_SECRET` — same session secret.

## Generate secure values
`python -c "from cryptography.fernet import Fernet; print(Fernet.generate_key().decode())"`
`python -c "import secrets; print(secrets.token_urlsafe(48))"`
`python -c "import secrets; print(secrets.token_urlsafe(32))"  # API_ACCESS_TOKEN`

## Run locally
`pip install -r requirements.txt && uvicorn main:app --host 0.0.0.0 --port 8000`

The ApplyTrack page stores the API access key only in that browser's local storage. Do not commit the key to the repository or share it. If it is exposed, rotate `API_ACCESS_TOKEN` in Render and update the key in ApplyTrack.
