import { COMPETITION } from "@/types/competitions"
import { PERFORMANCE } from "@/types/performances"
import * as gtag from "@/lib/gtag"

/** 상세 하단 추천 카드 수 — 데스크톱 4칸 한 줄, 모바일 2칸 두 줄 */
export const RECOMMENDATION_LIMIT = 4

export interface CompetitionRecommendation {
  competition: COMPETITION
  score: number
  /** 카드에 붙이는 추천 이유 */
  reason: "같은 부문" | "같은 연령" | "같은 지역" | "같은 주최" | "비슷한 대회"
}

/**
 * 콩쿠르 추천 — 지금 보는 대회와 연관도 순.
 * 부문 겹침 4(개당) · 연령 겹침 2(개당) · 같은 지역 2 · 같은 주최 1, 약한 연관: 종합 부문 1 · 전국 대회 1.
 * 0점·지금 보는 대회·종료된 대회는 빼고, 같은 점수면 접수중 → 접수예정, 그다음 목록 순서(마감임박순).
 */
export function pickCompetitionRecommendations(
  source: COMPETITION,
  candidates: COMPETITION[],
  limit = RECOMMENDATION_LIMIT,
): CompetitionRecommendation[] {
  const divisions = new Set(source.divisions)
  const ages = new Set(source.ages)
  const host = source.host?.replace(/\s+/g, "")
  const seen = new Set<number>([source.id])
  const picks: (CompetitionRecommendation & { order: number; open: boolean })[] = []

  candidates.forEach((competition, order) => {
    if (seen.has(competition.id) || competition.phase === "CLOSED") return
    seen.add(competition.id)
    const sharedDivisions = competition.divisions.filter(d => divisions.has(d) && d !== "종합").length
    const sharedAges = competition.ages.filter(a => ages.has(a)).length
    const sameArea = !!source.area && source.area !== "전국" && competition.area === source.area
    const sameHost = !!host && competition.host?.replace(/\s+/g, "") === host
    const general = competition.divisions.includes("종합") || source.divisions.includes("종합")
    const nationwide = competition.area === "전국" || source.area === "전국"

    const score =
      sharedDivisions * 4 + sharedAges * 2 + (sameArea ? 2 : 0) + (sameHost ? 1 : 0) + (general ? 1 : 0) + (nationwide ? 1 : 0)
    if (score <= 0) return
    const reason: CompetitionRecommendation["reason"] = sharedDivisions
      ? "같은 부문"
      : sameArea
        ? "같은 지역"
        : sharedAges
          ? "같은 연령"
          : sameHost
            ? "같은 주최"
            : "비슷한 대회"
    picks.push({ competition, score, reason, order, open: competition.phase === "OPEN" || competition.phase === "SOON" })
  })

  return picks
    .sort((a, b) => b.score - a.score || Number(b.open) - Number(a.open) || a.order - b.order)
    .slice(0, limit)
    .map(({ competition, score, reason }) => ({ competition, score, reason }))
}

/** 공연 추천 대체용 — 연관 API 를 못 쓸 때 서버 목록 순서(광고 우선, 곧 끝나는 순)에서 지금 보고 있는 공연만 뺀다 */
export function pickPerformanceRecommendations(
  currentId: number,
  performances: PERFORMANCE[],
  limit = RECOMMENDATION_LIMIT,
): PERFORMANCE[] {
  return performances.filter(p => p.id !== currentId).slice(0, limit)
}

/** GA4 로 추천 클릭을 남긴다 (GA 가 없는 환경에서는 조용히 넘어간다) */
export function trackRecommendationClick(section: "competitions" | "performances", fromId: number, toId: number, position: number) {
  if (typeof window === "undefined" || typeof window.gtag !== "function") return
  gtag.event({ action: "recommendation_click", category: section, label: `${fromId}->${toId}`, value: position })
}
