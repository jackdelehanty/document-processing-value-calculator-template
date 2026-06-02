export type CalculatorInputs = {
  documentsThisYear: number;
  growthPct: number;
  currentFtes: number;
  baselineAht: number;
  targetFtes: number;
  effortReductionPct: number;
  loadedCostPerFte: number;
  costGrowthPct: number;
};

export type CalculatorSettings = {
  workDaysPerYear: number;
  currentSlaPct: number;
  targetSlaPct: number;
};

export function clamp(value: number, min: number, max: number) {
  return Math.min(Math.max(value, min), max);
}

export function getAverageAhtForEffort(baselineAht: number, effortReductionPct: number) {
  return baselineAht * (1 - effortReductionPct / 100);
}

export function getFteForEffortSensitivity(
  effectiveHoursPerFte: number,
  documentsThisYear: number,
  growthPct: number,
  baselineAht: number,
  effortReductionPct: number,
) {
  const documents = documentsThisYear * (1 + growthPct / 100);
  const averageAht = getAverageAhtForEffort(baselineAht, effortReductionPct);
  const annualHours = (documents * averageAht) / 60;
  return annualHours / effectiveHoursPerFte;
}

export function getDistributionExamples(
  baselineAht: number,
  effortReductionPct: number,
  documentCount: number,
  noTouchRates: number[],
) {
  const remainingMinutes = documentCount * getAverageAhtForEffort(baselineAht, effortReductionPct);

  return noTouchRates.map((noTouchRate) => {
    const reviewedDocuments = documentCount * (1 - noTouchRate / 100);
    const reviewAht = reviewedDocuments === 0 ? 0 : remainingMinutes / reviewedDocuments;

    return {
      noTouchRate,
      reviewedDocuments,
      reviewAht,
      remainingMinutes,
    };
  });
}

export function getModel(inputs: CalculatorInputs, settings: CalculatorSettings) {
  const nextYearDocuments = inputs.documentsThisYear * (1 + inputs.growthPct / 100);
  const currentAnnualHours = (inputs.documentsThisYear * inputs.baselineAht) / 60;
  const effectiveHoursPerFte = currentAnnualHours / inputs.currentFtes;
  const manualNextYearHours = (nextYearDocuments * inputs.baselineAht) / 60;
  const manualNextYearFtes = manualNextYearHours / effectiveHoursPerFte;
  const automatedAvgAht = getAverageAhtForEffort(inputs.baselineAht, inputs.effortReductionPct);
  const automatedAnnualHours = (nextYearDocuments * automatedAvgAht) / 60;
  const requiredFtes = automatedAnnualHours / effectiveHoursPerFte;
  const targetAnnualHours = inputs.targetFtes * effectiveHoursPerFte;
  const maxAvgAhtForTarget = (targetAnnualHours * 60) / nextYearDocuments;
  const requiredEffortReductionForTarget = clamp(
    (1 - maxAvgAhtForTarget / inputs.baselineAht) * 100,
    0,
    100,
  );
  const currentToFutureReduction = inputs.currentFtes - requiredFtes;
  const growthFtesAvoided = manualNextYearFtes - inputs.currentFtes;
  const annualHoursReturned = manualNextYearHours - automatedAnnualHours;
  const manualMinutesRemovedPct = (annualHoursReturned / manualNextYearHours) * 100;
  const nextYearLoadedCost = inputs.loadedCostPerFte * (1 + inputs.costGrowthPct / 100);
  const annualCapacityValue = Math.max(currentToFutureReduction, 0) * nextYearLoadedCost;
  const dailyDocuments = nextYearDocuments / settings.workDaysPerYear;
  const dailyHumanHours = automatedAnnualHours / settings.workDaysPerYear;
  const targetDailyHours = targetAnnualHours / settings.workDaysPerYear;
  const dailyCapacityBuffer = targetDailyHours - dailyHumanHours;
  const targetUtilization = targetAnnualHours === 0 ? 0 : (automatedAnnualHours / targetAnnualHours) * 100;
  const currentDocumentsWithinSla = nextYearDocuments * (settings.currentSlaPct / 100);
  const targetDocumentsWithinSla = nextYearDocuments * (settings.targetSlaPct / 100);
  const additionalDocumentsWithinSla = targetDocumentsWithinSla - currentDocumentsWithinSla;
  const slaLift = settings.targetSlaPct - settings.currentSlaPct;

  return {
    additionalDocumentsWithinSla,
    annualCapacityValue,
    annualHoursReturned,
    automatedAnnualHours,
    automatedAvgAht,
    currentAnnualHours,
    currentDocumentsWithinSla,
    currentToFutureReduction,
    dailyCapacityBuffer,
    dailyDocuments,
    dailyHumanHours,
    effectiveHoursPerFte,
    growthFtesAvoided,
    manualMinutesRemovedPct,
    manualNextYearFtes,
    manualNextYearHours,
    maxAvgAhtForTarget,
    nextYearDocuments,
    nextYearLoadedCost,
    requiredEffortReductionForTarget,
    requiredFtes,
    slaLift,
    targetDailyHours,
    targetDocumentsWithinSla,
    targetUtilization,
  };
}

export type CalculatorModel = ReturnType<typeof getModel>;
