# UiPath Coded App Deployment

This project can be deployed as a UiPath Coded Web App.

## Prerequisites

Install the UiPath CLI and coded app tool:

```bash
npm install -g @uipath/cli
uip tools install @uipath/codedapp-tool
uip tools install @uipath/orchestrator-tool
```

Log in:

```bash
uip login
uip login status --output json
```

## Build

```bash
npm install
npm run build
```

The build output is written to:

```text
dist/
```

## Pack

Choose an app name and version.

```bash
uip codedapp pack dist -n customer-document-value-calculator --version 0.1.0 --output json
```

This creates:

```text
.uipath/customer-document-value-calculator.0.1.0.nupkg
```

## Publish

```bash
uip codedapp publish -n customer-document-value-calculator -v 0.1.0 --output json
```

If the version already exists, bump the version and repeat `pack` and `publish`.

## Deploy

Resolve the target folder key:

```bash
uip or folders list --output json
```

Deploy non-interactively:

```bash
uip codedapp deploy -n customer-document-value-calculator --folder-key <FOLDER_KEY> --output json
```

## Important UiPath Hosting Notes

- `vite.config.ts` must keep `base: './'`.
- Do not delete `.uipath/` between publish and deploy.
- Use a new version number every time you publish a changed app.
- Keep customer-specific assumptions in `src/templateConfig.ts` so future changes are easy to review.
