import { COMPETITION } from "@/types/competitions"
import { PERFORMANCE } from "@/types/performances"
import * as gtag from "@/lib/gtag"

/** 상세 하단 추천 카드 수 — 데스크톱 4칸 한 줄, 모바일 2칸 두 줄 */
export const RECOMMENDATION_LIMIT = 4

/**
 * 콩쿠르 추천 — 같은 부문(첫 부문)의 접수 예정·접수중 대회를 먼저, 모자라면 전체 목록(마감임박순)으로 채운다.
 * 지금 보고 있는 대회와 종료된 대회는 뺀다.
 */
export function pickCompetitionRecommendations(
  currentId: number,
  sameDivision: COMPETITION[],
  general: COMPETITION[],
  limit = RECOMMENDATION_LIMIT,
): COMPETITION[] {
  const picked: COMPETITION[] = []
  const seen = new Set<number>([currentId])
  for (const competition of [...sameDivision, ...general]) {
    if (picked.length >= limit) break
    if (seen.has(competition.id) || competition.phase === "CLOSED") continue
    seen.add(competition.id)
    picked.push(competition)
  }
  return picked
}

/** 공연 추천 — 서버 목록 순서(광고 우선, 곧 끝나는 순)를 그대로 쓰고 지금 보고 있는 공연만 뺀다 */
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
