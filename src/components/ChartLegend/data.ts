import type { ChartColor } from './ChartLegend';

/** Sample data shared by the chart stories (from the Figma Chart Card). */
export const engagement: { label: string; value: number; color: ChartColor }[] = [
  { label: 'Likes', value: 24820, color: 1 },
  { label: 'Comments', value: 4380, color: 3 },
  { label: 'Saves', value: 3660, color: 2 },
  { label: 'Shares', value: 3650, color: 5 },
];

export const impressions = [
  { label: 'Nov', value: 280000 },
  { label: 'Dec', value: 264000 },
  { label: 'Jan', value: 300000 },
  { label: 'Feb', value: 330000 },
  { label: 'Mar', value: 317000 },
  { label: 'Apr', value: 390000 },
  { label: 'May', value: 377000 },
  { label: 'Jun', value: 450000 },
  { label: 'Jul', value: 427000 },
  { label: 'Aug', value: 484000 },
  { label: 'Sep', value: 510000 },
  { label: 'Oct', value: 734000 },
];

export const thousands = (v: number) => `${Math.round(v / 1000)}K`;
