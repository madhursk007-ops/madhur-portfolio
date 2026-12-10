"""API Pulse: a small, dependency-free HTTP endpoint health monitor."""
from __future__ import annotations

import argparse
import json
import time
import urllib.error
import urllib.request
from dataclasses import asdict, dataclass
from datetime import datetime, timezone
from pathlib import Path
from typing import Any


@dataclass
class CheckResult:
    name: str
    url: str
    healthy: bool
    status_code: int | None
    latency_ms: float
    checked_at: str
    error: str | None = None


def load_targets(path: str | Path) -> list[dict[str, str]]:
    """Load and validate endpoint definitions from JSON."""
    try:
        payload = json.loads(Path(path).read_text(encoding="utf-8"))
    except (OSError, json.JSONDecodeError) as exc:
        raise ValueError(f"Could not read target configuration: {exc}") from exc

    targets = payload.get("targets") if isinstance(payload, dict) else None
    if not isinstance(targets, list) or not targets:
        raise ValueError("Configuration must contain a non-empty 'targets' array.")

    validated: list[dict[str, str]] = []
    for index, target in enumerate(targets, start=1):
        if not isinstance(target, dict):
            raise ValueError(f"Target {index} must be an object.")
        name, url = target.get("name"), target.get("url")
        if not isinstance(name, str) or not name.strip():
            raise ValueError(f"Target {index} needs a non-empty name.")
        if not isinstance(url, str) or not url.startswith(("http://", "https://")):
            raise ValueError(f"Target {index} needs a valid HTTP(S) URL.")
        validated.append({"name": name.strip(), "url": url.strip()})
    return validated


def check_endpoint(name: str, url: str, timeout: float = 5.0) -> CheckResult:
    """Check one endpoint and return a result instead of raising network errors."""
    if timeout <= 0:
        raise ValueError("timeout must be greater than zero")

    started = time.perf_counter()
    checked_at = datetime.now(timezone.utc).isoformat()
    request = urllib.request.Request(url, headers={"User-Agent": "API-Pulse/1.0"})

    try:
        with urllib.request.urlopen(request, timeout=timeout) as response:
            status = int(response.status)
            healthy = 200 <= status < 300
            error = None if healthy else f"Unexpected HTTP status: {status}"
    except urllib.error.HTTPError as exc:
        status = int(exc.code)
        healthy = False
        error = f"HTTP error: {status}"
    except (urllib.error.URLError, TimeoutError, OSError) as exc:
        status = None
        healthy = False
        error = str(getattr(exc, "reason", exc))

    elapsed = round((time.perf_counter() - started) * 1000, 2)
    return CheckResult(name, url, healthy, status, elapsed, checked_at, error)


def run_checks(targets: list[dict[str, str]], timeout: float = 5.0) -> list[CheckResult]:
    """Run checks in configuration order for predictable output."""
    return [check_endpoint(item["name"], item["url"], timeout) for item in targets]


def write_report(results: list[CheckResult], output: str | Path) -> None:
    payload: dict[str, Any] = {
        "generated_at": datetime.now(timezone.utc).isoformat(),
        "summary": {
            "total": len(results),
            "healthy": sum(result.healthy for result in results),
            "unhealthy": sum(not result.healthy for result in results),
        },
        "checks": [asdict(result) for result in results],
    }
    Path(output).write_text(json.dumps(payload, indent=2), encoding="utf-8")


def main() -> int:
    parser = argparse.ArgumentParser(description="Check HTTP endpoint health and export a JSON report.")
    parser.add_argument("--config", default="targets.example.json", help="Path to target JSON configuration")
    parser.add_argument("--timeout", type=float, default=5.0, help="Per-endpoint timeout in seconds")
    parser.add_argument("--output", default="api-pulse-report.json", help="Output JSON report path")
    args = parser.parse_args()

    try:
        results = run_checks(load_targets(args.config), args.timeout)
        write_report(results, args.output)
    except ValueError as exc:
        parser.error(str(exc))

    for result in results:
        state = "UP" if result.healthy else "DOWN"
        status = result.status_code if result.status_code is not None else "—"
        print(f"{state:4}  {result.name:24} HTTP {status!s:>3}  {result.latency_ms:8.2f} ms")
    print(f"Report written to {args.output}")
    return 0 if all(result.healthy for result in results) else 1


if __name__ == "__main__":
    raise SystemExit(main())
