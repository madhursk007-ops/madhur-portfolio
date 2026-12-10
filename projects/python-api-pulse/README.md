# API Pulse — Python Endpoint Monitor

A dependency-free Python command-line tool for checking HTTP endpoints and producing machine-readable health reports.

## Why this project
API Pulse demonstrates practical Python engineering for backend and operations work: configuration parsing, HTTP requests, timeout handling, latency measurement, structured reporting, and automated tests.

## Features
- Read endpoint targets from a JSON configuration file.
- Check each endpoint with a configurable timeout.
- Record HTTP status, latency, timestamp, and failure reason.
- Treat non-2xx responses as unhealthy.
- Export results as JSON.
- Unit tests use mocked HTTP responses; tests do not require internet access.

## Run
```bash
python --version
python api_pulse.py --config targets.example.json --timeout 5 --output report.json
python -m unittest discover -s tests -v
```

## Configuration
See `targets.example.json`. Each target has a descriptive `name` and an HTTP(S) `url`.

## Example output
Each result includes `name`, `url`, `healthy`, `status_code`, `latency_ms`, `checked_at`, and `error`.

Built with Python 3 standard library only.
