# Siegel Steingestaltung

The website for a stonemasonry studio in Neudenau, built with Nuxt and Nuxt UI.

[![Siegel Steingestaltung homepage with navigation, introductory text, and a stonemason at work](.github/assets/home-desktop.jpg)](https://www.siegel-steinmetz.de/)

![Nuxt UI](https://img.shields.io/badge/Made%20with-Nuxt%20UI-00DC82?logo=nuxt&labelColor=020420)

[Visit the website](https://www.siegel-steinmetz.de/) · [Verification guide](docs/verification.md)

## Setup

Make sure to install the dependencies:

```bash
pnpm install
```

## Development Server

Start the development server on http://localhost:3000

```bash
pnpm dev
```

Studio 1.8.2 uses Comark to edit the Nuxt Content collections. The pnpm patch
reads the current file when reopening local documents and connects the album
editor to Studio's active draft session. Preview builds can set
`STUDIO_GIT_BRANCH` to store Studio edits on the preview branch.

## Production

Build the application for production:

```bash
pnpm build
```

Locally preview production build:

```bash
pnpm preview
```

Checkout the [deployment documentation](https://nuxt.com/docs/getting-started/deployment) for more information.

## Refresh README screenshots

Run `pnpm exec playwright install chromium` once, then `pnpm media:readme`.
It captures the real home page at fixed desktop and mobile sizes, writing
review-only JPEGs beneath `artifacts/readme/`. The command does not commit
or publish any images.

Set `README_SCREENSHOT_BASE_URL` to capture an already running local preview
or an explicitly selected HTTPS URL, and `README_SCREENSHOT_OUTPUT_DIR` to
choose a different output directory. To refresh the README, review the output
and replace `.github/assets/home-desktop.jpg` with the generated
`home-desktop.jpg`. The mobile capture is for review only.
Do not use the reference gallery in published screenshots: some photos
include names and dates on the headstones.
