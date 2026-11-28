import type {AcademyContent} from '../data/content';
import type {BoardTopper, YearlyResult} from '../data/academyData';

export interface BoardPerformanceEntry extends Omit<YearlyResult, 'passRate'> {
  passRate?: number;
  percentile?: number;
  recordCount?: number;
  topper?: BoardTopper;
}

export function boardPerformance(content: AcademyContent, cls: '10' | '12'): BoardPerformanceEntry[] {
  const byYear = new Map<number, BoardPerformanceEntry>(content.results[cls].map(row => [row.year, {...row}]));
  const groups = new Map<number, Array<{topper: BoardTopper; percentile: number}>>();
  for (const topper of content.toppers) {
    const match = /^(\d+(?:\.\d+)?)\s+PR$/i.exec(topper.score.trim());
    if (topper.cls !== cls || !match || Number(match[1]) > 100) continue;
    const records = groups.get(topper.year) ?? [];
    records.push({topper, percentile:Number(match[1])}); groups.set(topper.year, records);
  }
  for (const [year, records] of groups) {
    const highest = Math.max(...records.map(r => r.percentile));
    const leaders = records.filter(r => r.percentile === highest);
    const topper = leaders[0].topper;
    byYear.set(year, {
      year, percentile:highest, topScore:topper.score,
      topperName:leaders.map(r => r.topper.name).join(' & '), initials:topper.initials,
      photo:topper.photo, topper, recordCount:records.length,
      distinctionCount:`${records.length} documented ${cls === '10' ? 'SSC' : 'HSC Science'} ${records.length === 1 ? 'achievement' : 'achievements'} for ${year}`,
      highlightSubject:leaders.length > 1 ? 'Joint highest documented percentile rank' : topper.distinction,
    });
  }
  return [...byYear.values()].sort((a,b) => a.year - b.year);
}
