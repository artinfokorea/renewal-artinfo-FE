import { ExplorationPoint, ExplorationSummary } from "@/types/admin"

/** 동선(paths) 수집 시작일 — 이보다 앞은 데이터가 없다 */
export const EXPLORATION_TRACKING_START = "2026-11-03"
/** 콩쿠르·공연 상세 하단 추천 배포일 — 관리자 화면의 기본 변경일 */
export const RECOMMENDATION_RELEASED_AT = "2026-12-08"

const rate = (part: number, whole: number) => (whole ? Math.round((part / whole) * 1000) / 10 : null)

/** from~to(포함) 구간 합계 기준 요약 (서버 summarizeExploration 과 같은 식) */
export function summarize(points: ExplorationPoint[], from: string, to: string): ExplorationSummary {
  const inRange = points.filter(p => p.date >= from && p.date <= to)
  const sum = (key: keyof Omit<ExplorationPoint, "date">) => inRange.reduce((acc, p) => acc + p[key], 0)
  const visitors = sum("visitors")
  return {
    from,
    to,
    visitors,
    singlePageRate: rate(sum("singlePage"), visitors),
    multiDetailRate: rate(sum("multiDetail"), visitors),
    hopRate: rate(sum("hopped"), visitors),
    avgDetails: visitors ? Math.round((sum("details") / visitors) * 100) / 100 : null,
  }
}

/** 하루 전 날짜 YYYY-MM-DD */
export function previousDay(date: string): string {
  return new Date(new Date(`${date}T00:00:00Z`).getTime() - 86400000).toISOString().slice(0, 10)
}

/** 변경 후 − 변경 전. 한쪽이라도 없으면 null. 부동소수 오차를 없애려고 소수 둘째 자리에서 반올림 */
export function diff(after: number | null, before: number | null): number | null {
  if (after === null || before === null) return null
  return Math.round((after - before) * 100) / 100
}

/** 일별 비율 시리즈 (차트용). 방문이 없는 날은 0 */
export function dailyRates(points: ExplorationPoint[]) {
  return points.map(p => ({
    date: p.date,
    visitors: p.visitors,
    singlePageRate: rate(p.singlePage, p.visitors) ?? 0,
    multiDetailRate: rate(p.multiDetail, p.visitors) ?? 0,
    hopRate: rate(p.hopped, p.visitors) ?? 0,
  }))
}
