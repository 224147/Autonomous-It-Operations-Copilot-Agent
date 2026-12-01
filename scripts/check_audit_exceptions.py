"""Validate the time-boxed pip-audit exceptions in security/pip-audit-exceptions.json.

    python scripts/check_audit_exceptions.py                   # validate entries and expiry
    python scripts/check_audit_exceptions.py --check-upstream  # also fail if a newer (possibly fixed) release exists
    python scripts/check_audit_exceptions.py --ignore-args     # print "--ignore-vuln ID ..." for pip-audit

Exceptions only cover advisories with no released fix. They never silence anything else: pip-audit still fails on
every finding not listed here.
"""
from __future__ import annotations

import argparse
import json
import re
import sys
import urllib.request
from datetime import date, timedelta
from pathlib import Path

DEFAULT_FILE = Path(__file__).resolve().parent.parent / "security" / "pip-audit-exceptions.json"
REQUIRED = ("id", "package", "last_affected_version", "summary", "mitigations", "approved_by", "approved_on", "expires_on")
MAX_DURATION = timedelta(days=90)


def _version_key(v: str) -> tuple[int, ...]:
    return tuple(int(p) for p in re.findall(r"\d+", v.split("+")[0])[:4])


def _latest_release(package: str) -> str:
    with urllib.request.urlopen(f"https://pypi.org/pypi/{package}/json", timeout=20) as resp:  # fixed https host
        data = json.load(resp)
    releases = [v for v, files in data["releases"].items() if files and re.fullmatch(r"[\d.]+", v)]
    return max(releases, key=_version_key)


def validate(entries: list[dict], today: date, check_upstream: bool) -> list[str]:
    errors: list[str] = []
    latest: dict[str, str] = {}
    for e in entries:
        missing = [k for k in REQUIRED if not e.get(k)]
        if missing:
            errors.append(f"{e.get('id', '?')}: missing fields {missing}")
            continue
        approved, expires = date.fromisoformat(e["approved_on"]), date.fromisoformat(e["expires_on"])
        if expires - approved > MAX_DURATION:
            errors.append(f"{e['id']}: exception lasts longer than {MAX_DURATION.days} days")
        if today > expires:
            errors.append(f"{e['id']}: exception expired on {expires}; re-assess the risk and renew or remove it")
        if check_upstream:
            pkg = e["package"]
            if pkg not in latest:
                latest[pkg] = _latest_release(pkg)
            if _version_key(latest[pkg]) > _version_key(e["last_affected_version"]):
                errors.append(
                    f"{e['id']}: {pkg} {latest[pkg]} is newer than the last affected version {e['last_affected_version']}; "
                    "upgrade, re-run pip-audit and remove this exception if it is fixed"
                )
    return errors


def main() -> int:
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("--file", type=Path, default=DEFAULT_FILE)
    ap.add_argument("--ignore-args", action="store_true", help="print pip-audit --ignore-vuln arguments and exit")
    ap.add_argument("--check-upstream", action="store_true", help="query PyPI for releases newer than the affected range")
    args = ap.parse_args()

    entries = json.loads(args.file.read_text(encoding="utf-8"))["exceptions"]
    errors = validate(entries, date.today(), args.check_upstream)
    if errors:
        print("pip-audit exception check FAILED:", *errors, sep="\n  - ", file=sys.stderr)
        return 1
    if args.ignore_args:
        print(" ".join(f"--ignore-vuln {e['id']}" for e in entries))
        return 0
    print("Accepted residual risks (temporary pip-audit exceptions):")
    for e in entries:
        print(f"  - {e['id']} ({', '.join(e.get('aliases', []))}) {e['package']}<={e['last_affected_version']} "
              f"{e.get('severity', '')}: expires {e['expires_on']}, approved by {e['approved_by']}")
    return 0


if __name__ == "__main__":
    sys.exit(main())
