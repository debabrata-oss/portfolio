# ─────────────────────────────────────────────────────────────────────────────
# Stage 1 — builder
# Fetches GitHub repos via Python and generates src/data/projects.json.
# This stage is discarded after build; Python never reaches the runtime image.
# ─────────────────────────────────────────────────────────────────────────────
FROM python:3.12-slim AS builder

WORKDIR /build

# Copy only what the fetch script needs
COPY scripts/fetch_projects.py scripts/fetch_projects.py
COPY src/data/projects.json    src/data/projects.json

# Pass a GitHub token at build time to raise API rate limit (optional):
#   docker compose build --build-arg GITHUB_TOKEN=ghp_xxx
ARG GITHUB_TOKEN=""
ARG GITHUB_USER="debabrata-oss"

ENV GITHUB_TOKEN=${GITHUB_TOKEN}
ENV GITHUB_USER=${GITHUB_USER}
ENV OUTPUT_PATH=src/data/projects.json

RUN python scripts/fetch_projects.py

# ─────────────────────────────────────────────────────────────────────────────
# Stage 2 — runtime
# Clean nginx image. No Python, no scripts, minimal attack surface.
# ─────────────────────────────────────────────────────────────────────────────
FROM nginx:1.27-alpine AS runtime

# Remove default nginx static assets
RUN rm -rf /usr/share/nginx/html/*

# Copy static site source
COPY src/ /usr/share/nginx/html/

# Overwrite seed projects.json with the freshly fetched version from builder.
# If the API call failed in Stage 1, the committed seed file is used instead.
COPY --from=builder /build/src/data/projects.json /usr/share/nginx/html/data/projects.json

# Custom nginx config
COPY nginx.conf /etc/nginx/conf.d/default.conf

EXPOSE 80

CMD ["nginx", "-g", "daemon off;"]
