import type { CalculatorInputs } from './calculatorModel';

export type ScenarioPreset = {
  name: string;
  description: string;
  effortReductionPct: number;
};

export type BenefitConfig = {
  title: string;
  template: 'slaLift' | 'effortReduction' | 'growthAbsorbed' | 'hoursReturned';
};

export type TemplateConfig = {
  app: {
    eyebrow: string;
    title: string;
    subtitle: string;
    customerName: string;
    useCaseName: string;
  };
  terminology: {
    documentSingular: string;
    documentPlural: string;
    slaLabel: string;
    slaWindowLabel: string;
    humanTouchAhtLabel: string;
  };
  assumptions: CalculatorInputs;
  settings: {
    workDaysPerYear: number;
    currentSlaPct: number;
    targetSlaPct: number;
  };
  scenarios: ScenarioPreset[];
  sensitivity: {
    effortColumns: number[];
    growthRows: number[];
  };
  noTouchDistributionExample: {
    enabled: boolean;
    title: string;
    documentCount: number;
    noTouchRates: number[];
  };
  benefits: BenefitConfig[];
};

export const templateConfig: TemplateConfig = {
  app: {
    eyebrow: 'Document processing automation',
    title: 'Business Value Calculator',
    subtitle:
      'Model how field-level automation removes manual effort, lowers average human-touch AHT, and supports target staffing at growing document volume.',
    customerName: 'Customer Name',
    useCaseName: 'Document intake',
  },
  terminology: {
    documentSingular: 'document',
    documentPlural: 'documents',
    slaLabel: 'SLA attainment',
    slaWindowLabel: 'within target window',
    humanTouchAhtLabel: 'Average human-touch AHT',
  },
  assumptions: {
    documentsThisYear: 120000,
    growthPct: 8,
    currentFtes: 8,
    baselineAht: 7.5,
    targetFtes: 3,
    effortReductionPct: 70,
    loadedCostPerFte: 85000,
    costGrowthPct: 3,
  },
  settings: {
    workDaysPerYear: 260,
    currentSlaPct: 35,
    targetSlaPct: 85,
  },
  scenarios: [
    {
      name: 'Conservative',
      description: 'More review-heavy operating model',
      effortReductionPct: 65,
    },
    {
      name: 'Base Case',
      description: 'Expected field-level automation',
      effortReductionPct: 70,
    },
    {
      name: 'Aggressive',
      description: 'Faster review and exception handling',
      effortReductionPct: 76,
    },
  ],
  sensitivity: {
    effortColumns: [55, 60, 65, 70, 75, 80],
    growthRows: [0, 5, 10, 15, 20],
  },
  noTouchDistributionExample: {
    enabled: true,
    title: 'Same effort savings, different no-touch rates',
    documentCount: 100,
    noTouchRates: [0, 25, 50],
  },
  benefits: [
    { title: 'SLA lift', template: 'slaLift' },
    { title: 'Field-level automation', template: 'effortReduction' },
    { title: 'Growth absorbed', template: 'growthAbsorbed' },
    { title: 'Hours returned', template: 'hoursReturned' },
  ],
};
