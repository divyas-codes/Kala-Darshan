import { EcoScore } from '../types';

/**
 * Formatting helpers for Indian Rupees, GST math, and Craft Passport metadata.
 */

export function formatINR(amount: number): string {
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0,
  }).format(Math.round(amount));
}

export function calculateGst(taxableAmount: number, ratePercent = 5): number {
  return Math.round((taxableAmount * ratePercent) / 100);
}

export function formatDateShort(isoOrString: string): string {
  const parsed = new Date(isoOrString);
  if (Number.isNaN(parsed.getTime())) return isoOrString;
  return parsed.toLocaleDateString('en-IN', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  });
}

export const ECO_SCORE_DETAILS: Record<
  EcoScore,
  { label: string; summary: string }
> = {
  A: {
    label: 'Score A · Earth Positive',
    summary: 'Natural plant/mineral materials, zero synthetic dyes, minimal water & kiln footprint.',
  },
  B: {
    label: 'Score B · Low Footprint',
    summary: 'Small-batch artisanal heating or recycled metals with plastic-free packaging.',
  },
  C: {
    label: 'Score C · Balanced Craft',
    summary: 'Traditional workshop curing with sustainably sourced regional materials.',
  },
  D: {
    label: 'Score D · Moderate Energy',
    summary: 'High-temperature firing required; offset through verified reforestation.',
  },
  E: {
    label: 'Score E · Heavy Material',
    summary: 'Energy-intensive smelting craft preserved in limited runs.',
  },
};
