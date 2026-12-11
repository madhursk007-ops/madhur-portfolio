# ApplyTrack Gmail Sync backend

This service requests only the Gmail `gmail.readonly` scope. It never sends, modifies, labels, or deletes mail. OAuth refresh tokens are encrypted at rest with Fernet; message bodies are not stored. The sync worker stores only message ID, sender-derived hint, subject, short Gmail snippet, detected stage and date.

## Google Cloud setup
1. Create/select a Google Cloud project and enable the Gmail API.
2. Configure the OAuth consent screen. Add `madhursk007@gmail.com` as a test user while the app is in Testing.
3. Create an OAuth Client ID of type Web application.
4. Add the exact `GOOGLE_REDIRECT_URI` from the Render service as an Authorized redirect URI.
5. Set the client ID and secret as Render environment variables. Never commit them or paste them into chat.

## Required environment
See `.env.example`. Generate `TOKEN_ENCRYPTION_KEY` with:
`python -c "from cryptography.fernet import Fernet; print(Fernet.generate_key().decode())"`
Generate `SESSION_SECRET` with:
`python -c "import secrets; print(secrets.token_urlsafe(48))"`

## Run
`pip install -r requirements.txt && uvicorn main:app --host 0.0.0.0 --port $PORT`

Scheduled sync command:
`python sync_gmail.py`
