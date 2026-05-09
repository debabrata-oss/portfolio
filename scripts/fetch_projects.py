#!/usr/bin/env python3
"""
fetch_projects.py

Fetches public repos for GITHUB_USER from the GitHub API and writes
src/data/projects.json in the shape the frontend expects.

Run automatically during `docker build` (builder stage).

Environment variables:
  GITHUB_USER   default: debabrata-oss
  GITHUB_TOKEN  optional — raises rate limit from 60 to 5000 req/hr
  OUTPUT_PATH   default: src/data/projects.json
"""

import json
import os
import sys
import urllib.error
import urllib.request

GITHUB_USER = os.getenv("GITHUB_USER", "debabrata-oss")
OUTPUT_PATH = os.getenv("OUTPUT_PATH", "src/data/projects.json")
GITHUB_TOKEN = os.getenv("GITHUB_TOKEN", "")

API_URL = (
    f"https://api.github.com/users/{GITHUB_USER}/repos"
    "?type=public&per_page=100&sort=pushed"
)


def fetch_repos():
    req = urllib.request.Request(API_URL)
    req.add_header("Accept", "application/vnd.github+json")
    req.add_header("X-GitHub-Api-Version", "2022-11-28")
    if GITHUB_TOKEN:
        req.add_header("Authorization", f"Bearer {GITHUB_TOKEN}")
    with urllib.request.urlopen(req, timeout=15) as resp:
        return json.loads(resp.read())


def transform(repos):
    projects = []
    for r in repos:
        if r.get("fork"):
            continue
        projects.append(
            {
                "name": r["name"],
                "description": r.get("description"),
                "language": r.get("language"),
                "html_url": r["html_url"],
                "topics": r.get("topics", []),
                "stargazers_count": r.get("stargazers_count", 0),
                "fork": False,
            }
        )
    return projects


def main():
    try:
        repos = fetch_repos()
    except urllib.error.HTTPError as e:
        print(f"GitHub API error: {e.code} {e.reason}", file=sys.stderr)
        # Exit 0 — build continues using the committed seed projects.json
        sys.exit(0)
    except Exception as e:
        print(f"Network error: {e}", file=sys.stderr)
        sys.exit(0)

    projects = transform(repos)

    out_dir = os.path.dirname(OUTPUT_PATH)
    if out_dir:
        os.makedirs(out_dir, exist_ok=True)

    with open(OUTPUT_PATH, "w") as f:
        json.dump({"projects": projects}, f, indent=2)

    print(f"Wrote {len(projects)} projects to {OUTPUT_PATH}")


if __name__ == "__main__":
    main()
