import { AD } from "@/types/ads"
import { PERFORMANCE } from "@/types/performances"

/** 홈 공연 줄은 데스크톱에서 4칸 — 광고가 이보다 적으면 인기 진행 중 공연으로 채운다 */
export const HOME_POSTER_MIN = 4

export type HomePoster = {
  key: string
  href: string
  imageUrl: string
  title: string
  /** 광고는 외부 예매처로 새 탭, 채운 공연은 사이트 안 상세 */
  external: boolean
}

const linkedPerformanceIds = (ads: AD[]) =>
  new Set(
    ads.flatMap(
      ad =>
        /\/performances\/(\d+)(?:[/?#]|$)/
          .exec(ad.redirectUrl)
          ?.slice(1, 2)
          .map(Number) ?? [],
    ),
  )

export function fillConcertPosters(
  ads: AD[],
  popular: PERFORMANCE[],
  min = HOME_POSTER_MIN,
): HomePoster[] {
  const posters: HomePoster[] = ads.map(ad => ({
    key: `ad-${ad.id}`,
    href: ad.redirectUrl,
    imageUrl: ad.imageUrl,
    title: ad.title,
    external: true,
  }))
  if (posters.length >= min) return posters
  const linked = linkedPerformanceIds(ads)
  const fill = popular
    .filter(p => p.posterImageUrl && !linked.has(p.id))
    .slice(0, min - posters.length)
    .map(p => ({
      key: `performance-${p.id}`,
      href: `/performances/${p.id}`,
      imageUrl: p.posterImageUrl,
      title: p.title,
      external: false,
    }))
  return [...posters, ...fill]
}
