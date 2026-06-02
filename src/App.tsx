import { useRef, useState, type ReactNode, type RefObject } from 'react';
import {
  Activity,
  ArrowRight,
  Calculator,
  CheckCircle2,
  Clock,
  DollarSign,
  Gauge,
  Printer,
  RotateCcw,
  SlidersHorizontal,
  Target,
  Timer,
  TrendingUp,
  Users,
} from 'lucide-react';
import {
  clamp,
  getAverageAhtForEffort,
  getDistributionExamples,
  getFteForEffortSensitivity,
  getModel,
  type CalculatorInputs,
  type CalculatorModel,
} from './calculatorModel';
import { templateConfig, type BenefitConfig, type ScenarioPreset } from './templateConfig';

type ScenarioName = string | 'Custom';

function formatNumber(value: number, digits = 0) {
  return new Intl.NumberFormat('en-US', {
    maximumFractionDigits: digits,
    minimumFractionDigits: digits,
  }).format(value);
}

function formatCurrency(value: number) {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
    maximumFractionDigits: 0,
  }).format(value);
}

function formatPct(value: number, digits = 0) {
  return `${formatNumber(value, digits)}%`;
}

function App() {
  const [inputs, setInputs] = useState<CalculatorInputs>(templateConfig.assumptions);
  const [activeScenario, setActiveScenario] = useState<ScenarioName>('Base Case');
  const [printReportHtml, setPrintReportHtml] = useState<string | null>(null);
  const printFrameRef = useRef<HTMLIFrameElement>(null);
  const model = getModel(inputs, templateConfig.settings);
  const targetMet = model.requiredFtes <= inputs.targetFtes;
  const utilizationWidth = clamp(model.targetUtilization, 0, 130);
  const distributionExamples = getDistributionExamples(
    inputs.baselineAht,
    inputs.effortReductionPct,
    templateConfig.noTouchDistributionExample.documentCount,
    templateConfig.noTouchDistributionExample.noTouchRates,
  );

  const setValue = (key: keyof CalculatorInputs, value: number) => {
    if (key === 'effortReductionPct') {
      setActiveScenario('Custom');
    }
    setInputs((current) => ({ ...current, [key]: value }));
  };

  const applyPreset = (preset: ScenarioPreset) => {
    setActiveScenario(preset.name);
    setInputs((current) => ({ ...current, effortReductionPct: preset.effortReductionPct }));
  };

  const resetInputs = () => {
    setActiveScenario('Base Case');
    setInputs(templateConfig.assumptions);
  };

  const previewPdf = () => {
    setPrintReportHtml(buildPrintReportHtml(inputs, model, activeScenario, targetMet));
  };

  const printReport = () => {
    printFrameRef.current?.contentWindow?.focus();
    printFrameRef.current?.contentWindow?.print();
  };

  return (
    <main className="app-shell">
      <header className="top-bar">
        <div>
          <div className="eyebrow">
            <Calculator size={16} aria-hidden="true" />
            <span>{templateConfig.app.eyebrow}</span>
          </div>
          <h1>{templateConfig.app.title}</h1>
          <p className="page-subtitle">{templateConfig.app.subtitle}</p>
        </div>
        <div className="header-actions">
          <button className="ghost-button pdf-button" type="button" onClick={previewPdf}>
            <Printer size={16} aria-hidden="true" />
            Preview PDF
          </button>
          <button className="ghost-button" type="button" onClick={resetInputs}>
            <RotateCcw size={16} aria-hidden="true" />
            Reset
          </button>
        </div>
      </header>

      <section className="metric-grid" aria-label="Business value outputs">
        <MetricCard
          icon={<Users size={20} aria-hidden="true" />}
          label="FTE required next year"
          value={formatNumber(model.requiredFtes, 1)}
          detail={`${targetMet ? 'At or below' : 'Above'} ${formatNumber(inputs.targetFtes, 0)} FTE target`}
          tone={targetMet ? 'success' : 'warning'}
        />
        <MetricCard
          icon={<Timer size={20} aria-hidden="true" />}
          label="Manual effort automated"
          value={formatPct(model.manualMinutesRemovedPct, 0)}
          detail={`${formatNumber(model.automatedAvgAht, 1)} min ${templateConfig.terminology.humanTouchAhtLabel.toLowerCase()}`}
          tone={inputs.effortReductionPct >= model.requiredEffortReductionForTarget ? 'success' : 'neutral'}
        />
        <MetricCard
          icon={<Clock size={20} aria-hidden="true" />}
          label={templateConfig.terminology.slaLabel}
          value={`${templateConfig.settings.targetSlaPct}%+`}
          detail={`${templateConfig.settings.currentSlaPct}% today · +${formatNumber(model.slaLift)} pt lift`}
          tone={model.dailyCapacityBuffer >= 0 ? 'success' : 'danger'}
        />
        <MetricCard
          icon={<DollarSign size={20} aria-hidden="true" />}
          label="Annual capacity value"
          value={formatCurrency(model.annualCapacityValue)}
          detail={`${formatNumber(Math.max(model.currentToFutureReduction, 0), 1)} FTE released · ${formatCurrency(
            model.nextYearLoadedCost,
          )}/FTE`}
          tone="info"
        />
      </section>

      <div className="workspace-grid">
        <section className="panel assumptions-panel" aria-label="Scenario assumptions">
          <div className="section-heading">
            <SlidersHorizontal size={18} aria-hidden="true" />
            <h2>Scenario Assumptions</h2>
          </div>

          <div className="preset-row" aria-label="Scenario presets">
            {templateConfig.scenarios.map((preset) => {
              const averageAht = getAverageAhtForEffort(inputs.baselineAht, preset.effortReductionPct);
              return (
                <button
                  aria-pressed={activeScenario === preset.name}
                  className={`preset-button ${activeScenario === preset.name ? 'preset-active' : ''}`}
                  type="button"
                  key={preset.name}
                  onClick={() => applyPreset(preset)}
                >
                  <span>{preset.name}</span>
                  <small>
                    {formatPct(preset.effortReductionPct)} effort · {formatNumber(averageAht, 1)}m avg AHT
                  </small>
                  {activeScenario === preset.name ? <strong>Selected</strong> : null}
                </button>
              );
            })}
          </div>
          {activeScenario === 'Custom' ? <div className="custom-scenario-pill">Custom scenario selected</div> : null}

          <div className="input-grid">
            <NumberField
              label={`${capitalize(templateConfig.terminology.documentPlural)} this year`}
              value={inputs.documentsThisYear}
              min={1000}
              step={5000}
              onChange={(value) => setValue('documentsThisYear', value)}
              formatter={(value) => formatNumber(value)}
            />
            <RangeField
              label="Next-year growth"
              value={inputs.growthPct}
              min={0}
              max={30}
              step={1}
              onChange={(value) => setValue('growthPct', value)}
              displayValue={formatPct(inputs.growthPct)}
            />
            <RangeField
              label="Current AHT"
              value={inputs.baselineAht}
              min={1}
              max={20}
              step={0.1}
              onChange={(value) => setValue('baselineAht', value)}
              displayValue={`${formatNumber(inputs.baselineAht, 1)} min`}
            />
            <NumberField
              label="Current FTE allocation"
              value={inputs.currentFtes}
              min={0.5}
              step={0.5}
              onChange={(value) => setValue('currentFtes', value)}
              formatter={(value) => formatNumber(value, 1)}
            />
            <NumberField
              label="Target FTE allocation"
              value={inputs.targetFtes}
              min={0.5}
              step={0.5}
              onChange={(value) => setValue('targetFtes', value)}
              formatter={(value) => formatNumber(value, 1)}
            />
            <NumberField
              label="Loaded cost per FTE"
              value={inputs.loadedCostPerFte}
              min={10000}
              step={5000}
              onChange={(value) => setValue('loadedCostPerFte', value)}
              formatter={formatCurrency}
            />
          </div>

          <div className="cost-note">
            <DollarSign size={16} aria-hidden="true" />
            <span>
              Applying {formatPct(inputs.costGrowthPct)} YoY cost growth gives a next-year cost basis of{' '}
              <strong>{formatCurrency(model.nextYearLoadedCost)} per FTE</strong>.
            </span>
          </div>

          <div className="lever-block">
            <RangeField
              label="Manual effort automated"
              value={inputs.effortReductionPct}
              min={30}
              max={90}
              step={1}
              onChange={(value) => setValue('effortReductionPct', value)}
              displayValue={formatPct(inputs.effortReductionPct)}
            />
            <div className="lever-summary-grid" aria-label="Derived automation outputs">
              <div className="lever-summary-card">
                <span>{templateConfig.terminology.humanTouchAhtLabel}</span>
                <strong>{formatNumber(model.automatedAvgAht, 1)} min</strong>
              </div>
              <div className="lever-summary-card">
                <span>Effort needed for target FTE</span>
                <strong>{formatPct(model.requiredEffortReductionForTarget, 1)}</strong>
              </div>
              <div className="lever-summary-card">
                <span>Daily capacity buffer</span>
                <strong>{formatNumber(model.dailyCapacityBuffer, 1)} hrs</strong>
              </div>
            </div>
          </div>
        </section>

        <section className="panel output-panel" aria-label="Scenario results">
          <div className="section-heading">
            <Gauge size={18} aria-hidden="true" />
            <h2>Operating Impact</h2>
          </div>

          <div className={`goal-banner ${targetMet ? 'goal-met' : 'goal-gap'}`}>
            <CheckCircle2 size={22} aria-hidden="true" />
            <div>
              <strong>{targetMet ? 'Target FTE goal is achievable' : 'Scenario needs more capacity'}</strong>
              <span>
                Field-level automation removes {formatPct(model.manualMinutesRemovedPct)} of manual processing effort,
                lowering average human-touch AHT to {formatNumber(model.automatedAvgAht, 2)} minutes across next-year
                volume.
              </span>
            </div>
          </div>

          <div className="utilization-block">
            <div className="split-label">
              <span>Target FTE utilization</span>
              <strong>{formatPct(model.targetUtilization, 0)}</strong>
            </div>
            <div className="utilization-track" aria-hidden="true">
              <div className="utilization-fill" style={{ width: `${utilizationWidth}%` }} />
              <span className="utilization-marker" style={{ left: '100%' }} />
            </div>
          </div>

          <div className="facts-grid">
            <FactItem label="Next-year volume" value={formatNumber(model.nextYearDocuments)} />
            <FactItem label="Daily volume" value={formatNumber(model.dailyDocuments, 0)} />
            <FactItem label="Human hours/day" value={formatNumber(model.dailyHumanHours, 1)} />
            <FactItem label="Target FTE hours/day" value={formatNumber(model.targetDailyHours, 1)} />
          </div>

          <div className="sla-block" aria-label="SLA goal">
            <div className="sla-label">
              <span>{templateConfig.terminology.slaWindowLabel}</span>
              <strong>
                {templateConfig.settings.currentSlaPct}% today <ArrowRight size={15} aria-hidden="true" />{' '}
                {templateConfig.settings.targetSlaPct}%+ target
              </strong>
            </div>
            <div className="sla-track" aria-hidden="true">
              <span className="sla-fill-target" style={{ width: `${templateConfig.settings.targetSlaPct}%` }} />
              <span className="sla-fill-current" style={{ width: `${templateConfig.settings.currentSlaPct}%` }} />
            </div>
            <p>
              At next-year volume, the target moves roughly{' '}
              <strong>{formatNumber(model.additionalDocumentsWithinSla)}</strong> more {templateConfig.terminology.documentPlural}{' '}
              per year into the target window.
            </p>
          </div>

          <div className="benefit-list" aria-label="Additional benefits">
            {templateConfig.benefits.map((benefit) => (
              <BenefitItem
                icon={getBenefitIcon(benefit.template)}
                title={benefit.title}
                copy={getBenefitCopy(benefit, inputs, model)}
                key={benefit.title}
              />
            ))}
          </div>
        </section>
      </div>

      <section className="panel sensitivity-panel" aria-label="Manual effort sensitivity">
        <div className="section-heading section-heading-spread">
          <div>
            <Target size={18} aria-hidden="true" />
            <h2>Effort Reduction Sensitivity</h2>
          </div>
        </div>
        <div className="sensitivity-layout">
          <div className="sensitivity-copy">
            <p>
              Read the grid by choosing a <strong>volume growth row</strong> and a{' '}
              <strong>manual effort automated column</strong>. The number in that cell is the FTE required next year.
              Green cells are at or below the {formatNumber(inputs.targetFtes, 0)} FTE target.
            </p>
            <div className="grid-callout" aria-label="Current scenario location">
              <span>Current scenario</span>
              <strong>
                {formatPct(inputs.growthPct)} growth x {formatPct(inputs.effortReductionPct)} effort automated ={' '}
                {formatNumber(model.requiredFtes, 1)} FTE
              </strong>
            </div>
            <div className="legend">
              <span>
                <i className="legend-dot success-dot" />
                At target
              </span>
              <span>
                <i className="legend-dot warning-dot" />
                Near target
              </span>
              <span>
                <i className="legend-dot danger-dot" />
                Capacity gap
              </span>
            </div>
            {templateConfig.noTouchDistributionExample.enabled ? <DistributionMini examples={distributionExamples} /> : null}
          </div>

          <div className="heatmap-wrap">
            <table className="heatmap">
              <caption>Required FTE by volume growth and manual effort automated</caption>
              <thead>
                <tr>
                  <th className="axis-header" scope="col" rowSpan={2}>
                    Next-year volume growth
                  </th>
                  <th className="axis-header" scope="col" colSpan={templateConfig.sensitivity.effortColumns.length}>
                    Manual effort automated
                  </th>
                </tr>
                <tr>
                  {templateConfig.sensitivity.effortColumns.map((effort) => (
                    <th scope="col" key={effort}>
                      {formatPct(effort)} effort
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {templateConfig.sensitivity.growthRows.map((growth) => (
                  <tr key={growth}>
                    <th scope="row">{formatPct(growth)} growth</th>
                    {templateConfig.sensitivity.effortColumns.map((effort) => {
                      const fte = getFteForEffortSensitivity(
                        model.effectiveHoursPerFte,
                        inputs.documentsThisYear,
                        growth,
                        inputs.baselineAht,
                        effort,
                      );
                      const tone =
                        fte <= inputs.targetFtes ? 'cell-success' : fte <= inputs.targetFtes + 0.5 ? 'cell-warning' : 'cell-danger';
                      return (
                        <td className={tone} key={`${growth}-${effort}`}>
                          <span>{formatNumber(fte, 1)}</span>
                          <small>FTE</small>
                        </td>
                      );
                    })}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </section>

      {printReportHtml ? (
        <PrintPreviewModal
          frameRef={printFrameRef}
          html={printReportHtml}
          onClose={() => setPrintReportHtml(null)}
          onPrint={printReport}
        />
      ) : null}
    </main>
  );
}

function getBenefitIcon(template: BenefitConfig['template']) {
  const icons: Record<BenefitConfig['template'], ReactNode> = {
    slaLift: <CheckCircle2 size={18} aria-hidden="true" />,
    effortReduction: <Timer size={18} aria-hidden="true" />,
    growthAbsorbed: <TrendingUp size={18} aria-hidden="true" />,
    hoursReturned: <Activity size={18} aria-hidden="true" />,
  };
  return icons[template];
}

function getBenefitCopy(benefit: BenefitConfig, inputs: CalculatorInputs, model: CalculatorModel) {
  const terms = templateConfig.terminology;
  switch (benefit.template) {
    case 'slaLift':
      return `Moving from ${templateConfig.settings.currentSlaPct}% to ${templateConfig.settings.targetSlaPct}%+ ${terms.slaWindowLabel} creates a ${formatNumber(
        model.slaLift,
      )} percentage-point improvement.`;
    case 'effortReduction':
      return `${formatPct(model.manualMinutesRemovedPct)} of manual processing minutes are removed through better extraction, fewer reviewed fields, and faster exception handling.`;
    case 'growthAbsorbed':
      return `${formatNumber(model.growthFtesAvoided, 1)} additional FTE of manual growth pressure is avoided at ${formatPct(
        inputs.growthPct,
      )} YoY volume growth.`;
    case 'hoursReturned':
      return `${formatNumber(model.annualHoursReturned)} annual staff hours shift away from processing mechanics and toward exception resolution, follow-up, and higher-value work.`;
    default:
      return '';
  }
}

function buildPrintReportHtml(inputs: CalculatorInputs, model: CalculatorModel, scenario: ScenarioName, targetMet: boolean) {
  const assumptions = [
    ['Scenario', scenario],
    [`${capitalize(templateConfig.terminology.documentPlural)} this year`, formatNumber(inputs.documentsThisYear)],
    ['Next-year growth', formatPct(inputs.growthPct)],
    ['Next-year volume', formatNumber(model.nextYearDocuments)],
    ['Current FTE allocation', formatNumber(inputs.currentFtes, 1)],
    ['Target FTE allocation', formatNumber(inputs.targetFtes, 1)],
    ['Current AHT', `${formatNumber(inputs.baselineAht, 1)} min`],
    ['Manual effort automated', formatPct(inputs.effortReductionPct)],
    [templateConfig.terminology.humanTouchAhtLabel, `${formatNumber(model.automatedAvgAht, 1)} min`],
    ['Loaded cost per FTE', formatCurrency(inputs.loadedCostPerFte)],
    ['Next-year cost basis', `${formatCurrency(model.nextYearLoadedCost)} per FTE`],
  ];

  const impact = [
    `${targetMet ? 'Achieves' : 'Does not yet achieve'} the ${formatNumber(inputs.targetFtes, 0)} FTE goal with ${formatNumber(
      model.requiredFtes,
      1,
    )} required FTE.`,
    `${formatPct(model.manualMinutesRemovedPct)} of manual processing effort automated, reducing average human-touch AHT to ${formatNumber(
      model.automatedAvgAht,
      1,
    )} minutes.`,
    `${formatNumber(model.annualHoursReturned)} annual staff hours returned for exception resolution, follow-up, and higher-value work.`,
    `${templateConfig.terminology.slaLabel} improves from ${templateConfig.settings.currentSlaPct}% today to ${templateConfig.settings.targetSlaPct}%+ target.`,
    `${formatNumber(model.additionalDocumentsWithinSla)} more ${templateConfig.terminology.documentPlural} per year move into the target window.`,
    `Daily human-touch load is ${formatNumber(model.dailyHumanHours, 1)} hours against ${formatNumber(model.targetDailyHours, 1)} hours of target FTE capacity.`,
  ];

  const heatmapRows = templateConfig.sensitivity.growthRows.map((growth) => {
    const cells = templateConfig.sensitivity.effortColumns.map((effort) => {
      const fte = getFteForEffortSensitivity(
        model.effectiveHoursPerFte,
        inputs.documentsThisYear,
        growth,
        inputs.baselineAht,
        effort,
      );
      const tone = fte <= inputs.targetFtes ? 'success' : fte <= inputs.targetFtes + 0.5 ? 'warning' : 'danger';
      return `<td class="${tone}"><strong>${escapeHtml(formatNumber(fte, 1))}</strong><span>FTE</span></td>`;
    }).join('');
    return `<tr><th>${escapeHtml(`${formatPct(growth)} growth`)}</th>${cells}</tr>`;
  }).join('');

  return `<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1" />
  <title>${escapeHtml(templateConfig.app.title)} - ${escapeHtml(scenario)}</title>
  <style>
    @page { size: letter landscape; margin: 0.32in; }
    * { box-sizing: border-box; }
    body {
      margin: 0;
      background: #f6f7f3;
      color: #1c2321;
      font-family: Inter, Arial, sans-serif;
      font-size: 10px;
    }
    .report {
      width: min(10.35in, 100%);
      min-height: 7.25in;
      margin: 0 auto;
      padding: 0.12in 0;
    }
    .report-header {
      display: flex;
      justify-content: space-between;
      gap: 20px;
      margin-bottom: 12px;
    }
    .eyebrow {
      color: #0f766e;
      font-size: 10px;
      font-weight: 800;
      margin-bottom: 3px;
    }
    h1 {
      margin: 0;
      font-size: 25px;
      line-height: 1;
    }
    .generated {
      color: #63706b;
      font-size: 9px;
      white-space: nowrap;
    }
    .metrics {
      display: grid;
      grid-template-columns: repeat(4, 1fr);
      gap: 10px;
      margin-bottom: 12px;
    }
    .metric,
    .panel {
      border: 1px solid #d8ded8;
      background: #ffffff;
    }
    .metric {
      min-height: 68px;
      padding: 10px 11px;
      border-left: 4px solid #2f7d4f;
    }
    .metric.blue { border-left-color: #2563a8; }
    .label {
      color: #63706b;
      font-size: 9px;
      font-weight: 800;
      margin-bottom: 3px;
    }
    .value {
      font-size: 24px;
      font-weight: 800;
      line-height: 1;
    }
    .detail {
      color: #46524e;
      font-size: 9px;
      margin-top: 6px;
    }
    .middle {
      display: grid;
      grid-template-columns: 0.9fr 1.35fr;
      gap: 12px;
      margin-bottom: 13px;
    }
    .panel { padding: 12px 14px; }
    h2 {
      margin: 0 0 8px;
      font-size: 15px;
      line-height: 1.1;
    }
    .assumptions {
      display: grid;
      gap: 4px;
    }
    .kv {
      display: grid;
      grid-template-columns: 1fr auto;
      gap: 16px;
      border-bottom: 1px solid #d8ded8;
      padding-bottom: 2px;
    }
    .kv span:first-child { color: #46524e; }
    .kv strong { font-weight: 800; }
    .impact-list {
      display: grid;
      gap: 7px;
      margin: 0;
      padding-left: 15px;
      line-height: 1.32;
    }
    .chart-title {
      display: flex;
      justify-content: space-between;
      align-items: flex-end;
      gap: 12px;
      margin: 0 0 7px;
    }
    .chart-title h2 { margin: 0; }
    .chart-note {
      max-width: 520px;
      color: #63706b;
      font-size: 9px;
      text-align: right;
    }
    table {
      width: 100%;
      border-collapse: collapse;
      table-layout: fixed;
      background: #ffffff;
      border: 1px solid #d8ded8;
    }
    th,
    td {
      padding: 9px 7px;
      text-align: center;
      border: 1px solid #ffffff;
      font-size: 10px;
    }
    thead th {
      background: #e8ece9;
      color: #46524e;
      font-size: 8px;
    }
    tbody th {
      background: #f0f2ef;
      font-weight: 800;
    }
    td { font-weight: 800; }
    td strong,
    td span { display: block; }
    td span {
      margin-top: 2px;
      color: inherit;
      font-size: 8px;
      font-weight: 700;
      opacity: 0.78;
    }
    td.success {
      background: #e0f0e5;
      color: #2f7d4f;
    }
    td.warning {
      background: #f7ead8;
      color: #b56916;
    }
    td.danger {
      background: #f5dddd;
      color: #b33434;
    }
    .legend {
      display: flex;
      gap: 10px;
      margin-top: 8px;
      color: #46524e;
      font-size: 9px;
    }
    .legend span::before {
      content: "";
      display: inline-block;
      width: 8px;
      height: 8px;
      margin-right: 4px;
      border-radius: 50%;
      vertical-align: -1px;
    }
    .legend .success::before { background: #2f7d4f; }
    .legend .warning::before { background: #b56916; }
    .legend .danger::before { background: #b33434; }
    @media print {
      body { background: #f6f7f3; }
      .report { width: auto; min-height: auto; padding: 0; }
    }
  </style>
</head>
<body>
  <main class="report">
    <header class="report-header">
      <div>
        <div class="eyebrow">${escapeHtml(templateConfig.app.customerName)} · ${escapeHtml(templateConfig.app.useCaseName)}</div>
        <h1>${escapeHtml(templateConfig.app.title)}</h1>
      </div>
      <div class="generated">Scenario: ${escapeHtml(scenario)} · Generated from calculator</div>
    </header>
    <section class="metrics">
      ${renderPrintMetric('FTE required', formatNumber(model.requiredFtes, 1), targetMet ? 'At or below target FTE' : 'Above target FTE')}
      ${renderPrintMetric('Manual effort automated', formatPct(model.manualMinutesRemovedPct), `${formatNumber(model.automatedAvgAht, 1)} min avg human AHT`)}
      ${renderPrintMetric(templateConfig.terminology.slaLabel, `${templateConfig.settings.targetSlaPct}%+`, `${templateConfig.settings.currentSlaPct}% today · +${formatNumber(model.slaLift)} pt lift`)}
      ${renderPrintMetric('Annual capacity value', formatCurrency(model.annualCapacityValue), `${formatNumber(Math.max(model.currentToFutureReduction, 0), 1)} FTE released`, 'blue')}
    </section>
    <section class="middle">
      <div class="panel">
        <h2>Assumptions Used</h2>
        <div class="assumptions">
          ${assumptions.map(([label, value]) => `<div class="kv"><span>${escapeHtml(label)}</span><strong>${escapeHtml(value)}</strong></div>`).join('')}
        </div>
      </div>
      <div class="panel">
        <h2>Expected Impact</h2>
        <ul class="impact-list">
          ${impact.map((line) => `<li>${escapeHtml(line)}</li>`).join('')}
        </ul>
      </div>
    </section>
    <section>
      <div class="chart-title">
        <h2>Effort Reduction Sensitivity</h2>
        <div class="chart-note">Cells show required FTE by next-year volume growth and manual effort automated.</div>
      </div>
      <table>
        <thead>
          <tr>
            <th>Next-year volume growth</th>
            ${templateConfig.sensitivity.effortColumns.map((effort) => `<th>${formatPct(effort)} effort</th>`).join('')}
          </tr>
        </thead>
        <tbody>${heatmapRows}</tbody>
      </table>
      <div class="legend">
        <span class="success">At target</span>
        <span class="warning">Near target</span>
        <span class="danger">Capacity gap</span>
      </div>
    </section>
  </main>
</body>
</html>`;
}

function renderPrintMetric(label: string, value: string, detail: string, tone = '') {
  return `<article class="metric ${tone}">
    <div class="label">${escapeHtml(label)}</div>
    <div class="value">${escapeHtml(value)}</div>
    <div class="detail">${escapeHtml(detail)}</div>
  </article>`;
}

function escapeHtml(value: string) {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#039;');
}

function capitalize(value: string) {
  return value.charAt(0).toUpperCase() + value.slice(1);
}

type MetricCardProps = {
  icon: ReactNode;
  label: string;
  value: string;
  detail: string;
  tone: 'success' | 'warning' | 'danger' | 'info' | 'neutral';
};

function MetricCard({ icon, label, value, detail, tone }: MetricCardProps) {
  return (
    <article className={`metric-card metric-${tone}`}>
      <div className="metric-icon">{icon}</div>
      <div>
        <span>{label}</span>
        <strong>{value}</strong>
        <small>{detail}</small>
      </div>
    </article>
  );
}

type NumberFieldProps = {
  label: string;
  value: number;
  min: number;
  step: number;
  formatter: (value: number) => string;
  onChange: (value: number) => void;
};

function NumberField({ label, value, min, step, formatter, onChange }: NumberFieldProps) {
  return (
    <label className="field">
      <span>{label}</span>
      <div className="number-field">
        <input
          type="number"
          min={min}
          step={step}
          value={value}
          onChange={(event) => onChange(Number(event.target.value))}
        />
        <strong>{formatter(value)}</strong>
      </div>
    </label>
  );
}

type RangeFieldProps = {
  label: string;
  value: number;
  min: number;
  max: number;
  step: number;
  displayValue: string;
  onChange: (value: number) => void;
};

function RangeField({ label, value, min, max, step, displayValue, onChange }: RangeFieldProps) {
  return (
    <label className="field range-field">
      <div className="split-label">
        <span>{label}</span>
        <strong>{displayValue}</strong>
      </div>
      <input
        type="range"
        min={min}
        max={max}
        step={step}
        value={value}
        onChange={(event) => onChange(Number(event.target.value))}
      />
    </label>
  );
}

type FactItemProps = {
  label: string;
  value: string;
};

function FactItem({ label, value }: FactItemProps) {
  return (
    <div className="fact-item">
      <span>{label}</span>
      <strong>{value}</strong>
    </div>
  );
}

type BenefitItemProps = {
  icon: ReactNode;
  title: string;
  copy: string;
};

function BenefitItem({ icon, title, copy }: BenefitItemProps) {
  return (
    <div className="benefit-item">
      <div className="benefit-icon">{icon}</div>
      <div>
        <strong>{title}</strong>
        <span>{copy}</span>
      </div>
    </div>
  );
}

type DistributionExample = ReturnType<typeof getDistributionExamples>[number];

type DistributionMiniProps = {
  examples: DistributionExample[];
};

function DistributionMini({ examples }: DistributionMiniProps) {
  return (
    <div className="distribution-mini" aria-label="No-touch distribution examples">
      <div className="distribution-mini-header">
        <strong>{templateConfig.noTouchDistributionExample.title}</strong>
        <span>{formatNumber(templateConfig.noTouchDistributionExample.documentCount)}-{templateConfig.terminology.documentSingular} example</span>
      </div>
      <div className="distribution-rows">
        {examples.map((example) => (
          <div className="distribution-row" key={example.noTouchRate}>
            <span>{formatPct(example.noTouchRate)} no-touch</span>
            <strong>{formatNumber(example.remainingMinutes, 0)} min left</strong>
            <small>
              {formatNumber(example.reviewedDocuments)} reviewed at {formatNumber(example.reviewAht, 1)}m
            </small>
          </div>
        ))}
      </div>
    </div>
  );
}

type PrintPreviewModalProps = {
  frameRef: RefObject<HTMLIFrameElement>;
  html: string;
  onClose: () => void;
  onPrint: () => void;
};

function PrintPreviewModal({ frameRef, html, onClose, onPrint }: PrintPreviewModalProps) {
  return (
    <div className="print-preview-backdrop" role="presentation">
      <section aria-label="PDF preview" aria-modal="true" className="print-preview-modal" role="dialog">
        <div className="print-preview-toolbar">
          <div>
            <span>Report Preview</span>
            <strong>Business value calculator one-page summary</strong>
          </div>
          <div className="print-preview-actions">
            <button className="ghost-button pdf-button" type="button" onClick={onPrint}>
              <Printer size={16} aria-hidden="true" />
              Print / Save as PDF
            </button>
            <button className="ghost-button" type="button" onClick={onClose}>
              Close
            </button>
          </div>
        </div>
        <iframe className="print-preview-frame" ref={frameRef} srcDoc={html} title="Business value PDF preview" />
      </section>
    </div>
  );
}

export default App;
