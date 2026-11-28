#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
OMNISAVALON 24/7 Cloud Registry Sentinel (Zero Personal Credentials)
Checks public standards registries around the clock even when the Creator's laptop is off:
  1. IANA Media Types Registry (vnd.omnisavalon.*)
  2. CERN Zenodo Record (DOI 10.5281/zenodo.24628193)
  3. Software Heritage Archive (SWHID swh:1:snp:db13b926ff33b5419054b9b3ab0207f1efd10ebb)
"""

from __future__ import annotations

import json
import os
import re
import sys
import urllib.request
from datetime import datetime, timezone


IANA_URL = "https://www.iana.org/assignments/media-types/media-types.xhtml"
ZENODO_URL = "https://zenodo.org/api/records/24628193"
SWH_URL = "https://archive.softwareheritage.org/api/1/origin/save/2701974/"


def fetch_text(url: str, accept: str = "text/html,application/json") -> str:
    req = urllib.request.Request(
        url,
        headers={
            "User-Agent": "OMNISAVALON-CloudRegistrySentinel/1.0",
            "Accept": accept,
        },
    )
    with urllib.request.urlopen(req, timeout=25) as resp:
        return resp.read().decode("utf-8", errors="replace")


def maybe_open_iana_issue(repo: str, token: str, subtypes: list[str]) -> None:
    api_issues = f"https://api.github.com/repos/{repo}/issues"
    hdrs = {
        "Authorization": f"Bearer {token}",
        "Accept": "application/vnd.github+json",
        "User-Agent": "OMNISAVALON-CloudRegistrySentinel/1.0",
    }
    req_list = urllib.request.Request(f"{api_issues}?state=all&per_page=30", headers=hdrs)
    with urllib.request.urlopen(req_list, timeout=20) as resp:
        existing = json.loads(resp.read().decode("utf-8", errors="replace"))
    marker = "[IANA-PUBLISHED] vnd.omnisavalon.qholo"
    if any(marker in str(item.get("title", "")) for item in existing if isinstance(item, dict)):
        return
    body = json.dumps({
        "title": f"{marker} is now live in the official IANA Media Types registry",
        "body": (
            "Automated 24/7 Cloud Sentinel detected `vnd.omnisavalon.qholo` in "
            "`https://www.iana.org/assignments/media-types/media-types.xhtml`.\n\n"
            f"- Detected subtypes: `{', '.join(subtypes)}`\n"
            "- Next step: submit the 5 companion formats (`.avl`, `.w9p`, `.emo`, `.xeno`, `.qfield`)."
        ),
    }).encode("utf-8")
    req_post = urllib.request.Request(
        api_issues,
        data=body,
        method="POST",
        headers={**hdrs, "Content-Type": "application/json"},
    )
    with urllib.request.urlopen(req_post, timeout=20) as _:
        pass


def main() -> int:
    iana_html = fetch_text(IANA_URL, accept="text/html,application/xhtml+xml")
    subtypes = sorted(set(re.findall(r"vnd\.omnisavalon\.[a-z0-9._-]+", iana_html, flags=re.I)))
    qholo_live = "vnd.omnisavalon.qholo" in [s.lower() for s in subtypes]

    zen_doc = json.loads(fetch_text(ZENODO_URL, accept="application/json"))
    zen_ok = zen_doc.get("doi") == "10.5281/zenodo.24628193"

    swh_doc = json.loads(fetch_text(SWH_URL, accept="application/json"))
    swh_ok = swh_doc.get("save_task_status") == "succeeded"

    report = {
        "checked_utc": datetime.now(timezone.utc).isoformat(),
        "iana_qholo_published": qholo_live,
        "iana_subtypes": subtypes,
        "zenodo_doi_live": zen_ok,
        "zenodo_doi": zen_doc.get("doi"),
        "software_heritage_live": swh_ok,
        "snapshot_swhid": swh_doc.get("snapshot_swhid"),
    }
    print(json.dumps(report, indent=2))

    gh_repo = os.environ.get("GITHUB_REPOSITORY", "").strip()
    gh_token = os.environ.get("GITHUB_TOKEN", "").strip()
    if qholo_live and gh_repo and gh_token:
        maybe_open_iana_issue(gh_repo, gh_token, subtypes)
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
