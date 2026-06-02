# Customization Guide

Most customer-specific changes should be made in:

```text
src/templateConfig.ts
```

The React code is designed to read from this config so SEs can adapt the calculator without refactoring the app.

## 1. App and Customer Copy

Update:

```ts
app: {
  eyebrow: 'Document processing automation',
  title: 'Business Value Calculator',
  subtitle: '...',
  customerName: 'Customer Name',
  useCaseName: 'Document intake',
}
```

Examples:

- `Prior authorization intake`
- `Referral intake`
- `Claims attachment indexing`
- `Invoice processing`
- `Member enrollment document review`

## 2. Terminology

Update:

```ts
terminology: {
  documentSingular: 'document',
  documentPlural: 'documents',
  slaLabel: 'SLA attainment',
  slaWindowLabel: 'within target window',
  humanTouchAhtLabel: 'Average human-touch AHT',
}
```

Use the customer's own language. For example, a healthcare referral use case might use `referral packet`; an insurance use case might use `claim attachment`.

## 3. Default Assumptions

Update:

```ts
assumptions: {
  documentsThisYear: 120000,
  growthPct: 8,
  currentFtes: 8,
  baselineAht: 7.5,
  targetFtes: 3,
  effortReductionPct: 70,
  loadedCostPerFte: 85000,
  costGrowthPct: 3,
}
```

Definitions:

- `documentsThisYear`: annual document volume before next-year growth
- `growthPct`: expected YoY volume growth
- `currentFtes`: FTE currently allocated to the process
- `baselineAht`: current average handle time per document, in minutes
- `targetFtes`: desired staffing level after automation
- `effortReductionPct`: expected manual effort automated by UiPath
- `loadedCostPerFte`: fully loaded annual cost per FTE
- `costGrowthPct`: expected YoY cost increase

## 4. SLA or Turnaround Goal

Update:

```ts
settings: {
  workDaysPerYear: 260,
  currentSlaPct: 35,
  targetSlaPct: 85,
}
```

If the customer does not have an SLA metric, you can rename this section through `terminology`, for example:

- `Documents processed same day`
- `Cases ready for review`
- `Invoices posted within target`

## 5. Scenarios

Update:

```ts
scenarios: [
  { name: 'Conservative', description: 'More review-heavy operating model', effortReductionPct: 65 },
  { name: 'Base Case', description: 'Expected field-level automation', effortReductionPct: 70 },
  { name: 'Aggressive', description: 'Faster review and exception handling', effortReductionPct: 76 },
]
```

The scenarios intentionally control `effortReductionPct`, not no-touch rate. This keeps the story tied to the staffing model: fewer manual minutes means lower FTE demand.

## 6. Sensitivity Grid

Update:

```ts
sensitivity: {
  effortColumns: [55, 60, 65, 70, 75, 80],
  growthRows: [0, 5, 10, 15, 20],
}
```

How to read the grid:

- Rows show next-year volume growth.
- Columns show manual effort automated.
- Each cell shows required FTE.
- Green means the scenario is at or below the target FTE.

## 7. No-Touch Distribution Example

Update or disable:

```ts
noTouchDistributionExample: {
  enabled: true,
  title: 'Same effort savings, different no-touch rates',
  documentCount: 100,
  noTouchRates: [0, 25, 50],
}
```

This box is optional. It helps explain that no-touch rate and effort reduction are not the same thing. Disable it by setting `enabled: false`.

## 8. Benefit Cards

Update:

```ts
benefits: [
  { title: 'SLA lift', template: 'slaLift' },
  { title: 'Field-level automation', template: 'effortReduction' },
  { title: 'Growth absorbed', template: 'growthAbsorbed' },
  { title: 'Hours returned', template: 'hoursReturned' },
]
```

If you need custom benefit language beyond these templates, edit `getBenefitCopy` in `src/App.tsx`.
