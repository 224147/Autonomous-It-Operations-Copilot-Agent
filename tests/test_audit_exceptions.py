"""The pip-audit exception file must stay time-boxed and complete (see scripts/check_audit_exceptions.py)."""
from __future__ import annotations

import json
from datetime import date

from scripts.check_audit_exceptions import DEFAULT_FILE, validate

ENTRY = {
    "id": "PYSEC-0000-1", "package": "examplepkg", "last_affected_version": "1.5.9", "summary": "s",
    "mitigations": ["m"], "approved_by": "owner", "approved_on": "2026-12-01", "expires_on": "2027-01-31",
}


def test_repository_exceptions_are_valid_today():
    entries = json.loads(DEFAULT_FILE.read_text(encoding="utf-8"))["exceptions"]
    assert entries, "exception file must not be empty while it exists"
    assert validate(entries, date.today(), check_upstream=False) == []


def test_expired_exception_fails():
    assert "expired" in validate([ENTRY], date(2027, 2, 1), check_upstream=False)[0]


def test_exception_longer_than_90_days_fails():
    assert "longer than" in validate([{**ENTRY, "expires_on": "2027-06-01"}], date(2026, 12, 1), check_upstream=False)[0]


def test_missing_approval_fails():
    assert "missing fields" in validate([{**ENTRY, "approved_by": ""}], date(2026, 12, 1), check_upstream=False)[0]


def test_newer_upstream_release_fails(monkeypatch):
    monkeypatch.setattr("scripts.check_audit_exceptions._latest_release", lambda pkg: "1.5.10")
    assert "newer than the last affected" in validate([ENTRY], date(2026, 12, 1), check_upstream=True)[0]
