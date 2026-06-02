# Business Value Model

This calculator estimates staffing impact from total manual minutes left in the process.

## Core Idea

```text
Required FTE = annual human-touch hours after automation / effective annual hours per FTE
```

The model uses the customer's current process to estimate effective annual hours per FTE:

```text
current annual hours = current annual documents x current AHT / 60
effective annual hours per FTE = current annual hours / current FTE
```

Then it applies next-year volume growth and automation assumptions:

```text
next-year documents = current annual documents x (1 + growth %)
average human-touch AHT after automation = current AHT x (1 - manual effort automated %)
post-automation annual hours = next-year documents x average human-touch AHT / 60
required FTE = post-automation annual hours / effective annual hours per FTE
```

## Why Use Manual Effort Automated?

For document processing, no-touch rate can be useful, but it is not always the best planning lever for FTE impact.

FTE demand follows the total human minutes left in the workflow. A document can still need a human review while requiring far less effort because most fields are already extracted, validated, and presented clearly.

That is why this template centers the calculator around:

```text
manual effort automated -> average human-touch AHT -> required FTE
```

## Outputs

### FTE required next year

The number of FTE required after volume growth and automation.

### Manual effort automated

The percentage of manual processing minutes removed from the workflow.

### SLA attainment

The target business outcome, such as documents indexed within 24 hours or invoices posted within a target window.

### Annual capacity value

Estimated value of FTE capacity released:

```text
max(current FTE - required FTE, 0) x next-year loaded cost per FTE
```

### Hours returned

Manual annual hours avoided versus the next-year manual baseline:

```text
manual next-year hours - post-automation annual hours
```

## Caveats

- This is a directional business-case model.
- It does not model shift schedules, PTO, queue arrival patterns, or peak-day variability.
- It assumes the current process provides a reasonable basis for effective annual hours per FTE.
- Validate final assumptions with process owners before using externally.
