FROM mcr.microsoft.com/devcontainers/typescript-node:22

# Chromium system dependencies for Playwright, installed at build time as
# root. postCreateCommand runs as the non-root `node` user and cannot apt-get,
# so it only downloads the browser binary (into the workspace-local
# PLAYWRIGHT_BROWSERS_PATH), never system packages.
RUN npx --yes playwright install-deps chromium