# Document Processing Value Calculator Template

Reusable React/Vite template for building business value calculators around UiPath document processing automation use cases.

This template helps sales engineers quickly model:

- Current and future document volume
- Current staffing and average handle time
- Target staffing after automation
- Manual effort automated through field-level extraction and assisted review
- SLA or turnaround-time improvement
- Annual capacity value and FTE impact

The app is intentionally config-driven. Most customer-specific changes should happen in `src/templateConfig.ts`.

## Who This Is For

This repo is intended for UiPath sales engineering teams who need a fast starting point for customer-specific document processing value calculators.

Recommended GitHub setup:

- Keep this repository as the clean source template.
- In GitHub, enable **Template repository** so peers can create their own calculator repos from it.
- Do not commit customer confidential data, final proposal numbers, or environment-specific UiPath credentials.
- For customer work, create a new repo or fork from this template and customize that copy.

## Quick Start

```bash
npm install
npm run dev
```

Open the local URL printed by Vite, usually:

```text
http://127.0.0.1:5173/
```

## Customize for a Customer

Edit:

```text
src/templateConfig.ts
```

Start with these sections:

- `app`: customer name, use case name, page copy
- `terminology`: document labels and SLA wording
- `assumptions`: default volume, AHT, FTE, cost, and effort automation assumptions
- `scenarios`: conservative/base/aggressive assumptions
- `sensitivity`: grid rows and columns
- `benefits`: benefit cards shown in the operating impact panel

Then run:

```bash
npm run build
```

## Create Your Own Calculator From This Template

If this repository is marked as a GitHub template, use **Use this template** and create a new repository for the customer or use case.

If you prefer to clone it directly:

```bash
git clone <repo-url> my-customer-value-calculator
cd my-customer-value-calculator
npm install
npm run dev
```

Then update `src/templateConfig.ts`, run `npm run build`, and share the local preview with the account team.

## Suggested Sales Engineering Workflow

1. Clone or copy this template into a new customer-specific repo.
2. Update `src/templateConfig.ts` with discovery assumptions.
3. Run the app locally and review the story with the account team.
4. Use `Preview PDF` for a one-page summary.
5. Publish to UiPath Coded Apps only when the team wants a hosted version.

## Repository Structure

```text
.
├── docs/
│   ├── business-value-model.md
│   ├── customization-guide.md
│   └── uipath-coded-app-deployment.md
├── src/
│   ├── App.tsx
│   ├── calculatorModel.ts
│   ├── main.tsx
│   ├── styles.css
│   └── templateConfig.ts
├── index.html
├── package.json
├── tsconfig.json
└── vite.config.ts
```

## Deploying to UiPath Cloud

This can be deployed as a UiPath Coded Web App. See:

```text
docs/uipath-coded-app-deployment.md
```

Important: `vite.config.ts` already uses `base: './'`, which is required for UiPath-hosted coded apps.

## Notes

- This is a business-case calculator, not a workforce scheduling model.
- The default model estimates capacity from the customer's current process, using current volume, current AHT, and current FTE allocation.
- For most document processing use cases, effort automation and average human-touch AHT are better planning levers than no-touch document rate alone.
