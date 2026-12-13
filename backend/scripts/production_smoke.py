"""Read-only production checks. This script sends GET and CORS OPTIONS only."""

from __future__ import annotations

import argparse
import sys
import time
from urllib.parse import urljoin

import requests


def check_request(session: requests.Session, label: str, method: str, url: str, **kwargs: object) -> tuple[bool | None, str]:
    started = time.monotonic()
    try:
        response = session.request(method, url, timeout=20, allow_redirects=True, **kwargs)
        elapsed = time.monotonic() - started
        accepted = response.status_code < 400 and elapsed <= 8
        details = f"{label}: status={response.status_code}, elapsed={elapsed:.2f}s"
        if "Origin" in kwargs.get("headers", {}):
            expected_origin = kwargs["headers"]["Origin"]
            actual_origin = response.headers.get("Access-Control-Allow-Origin", "")
            allowed_headers = response.headers.get("Access-Control-Allow-Headers", "").lower()
            allowed_methods = response.headers.get("Access-Control-Allow-Methods", "").lower()
            cors_ok = (
                actual_origin == expected_origin
                and "idempotency-key" in allowed_headers
                and "post" in allowed_methods
            )
            accepted = accepted and cors_ok
            details += f", cors_origin={'PASS' if actual_origin == expected_origin else 'FAIL'}"
            details += f", idempotency_key={'PASS' if 'idempotency-key' in allowed_headers else 'FAIL'}"
            details += f", post_method={'PASS' if 'post' in allowed_methods else 'FAIL'}"
        return accepted, details
    except requests.RequestException as exc:
        return None, f"{label}: network unavailable ({type(exc).__name__})"


def main() -> int:
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--frontend", default="https://craftbridge-ai.vercel.app")
    parser.add_argument("--backend", default="https://craftbridge-ai.onrender.com")
    args = parser.parse_args()

    frontend = args.frontend.rstrip("/")
    backend = args.backend.rstrip("/")
    session = requests.Session()
    checks = [
        ("Frontend root", "GET", frontend, {}),
        ("API health", "GET", urljoin(backend + "/", "api/health/"), {}),
        ("Public marketplace categories", "GET", urljoin(backend + "/", "api/marketplace/categories/"), {}),
        ("Public marketplace listing", "GET", urljoin(backend + "/", "api/marketplace/products/"), {}),
    ]
    for path in ("api/accounts/login/", "api/ai/transcribe/"):
        checks.append((
            f"CORS preflight {path}",
            "OPTIONS",
            urljoin(backend + "/", path),
            {
                "headers": {
                    "Origin": frontend,
                    "Access-Control-Request-Method": "POST",
                    "Access-Control-Request-Headers": "authorization,content-type,idempotency-key",
                }
            },
        ))

    failed = False
    blocked = False
    for label, method, url, kwargs in checks:
        ok, details = check_request(session, label, method, url, **kwargs)
        status = "PASS" if ok else "BLOCKED" if ok is None else "FAIL"
        print(f"{status} {details}")
        failed = failed or ok is False
        blocked = blocked or ok is None
    print("Safety: only GET and OPTIONS requests were sent; no login, write, payment, upload, or AI request was made.")
    if blocked:
        print("Result: BLOCKED by network connectivity; production behavior was not verified.")
        return 2
    if failed:
        print("Result: one or more production checks returned an unsuccessful response.")
        return 1
    print("Result: all read-only production checks passed.")
    return 0


if __name__ == "__main__":
    sys.exit(main())
