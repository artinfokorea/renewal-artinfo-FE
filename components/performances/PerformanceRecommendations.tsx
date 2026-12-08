"use client"

import Link from "next/link"
import { useQuery } from "@tanstack/react-query"
import { queries } from "@/lib/queries"
import { pickPerformanceRecommendations, RECOMMENDATION_LIMIT, trackRecommendationClick } from "@/lib/recommendations"
import { PERFORMANCE, PerformanceCategory, RELATED_REASON_LABEL, RelatedReason } from "@/types/performances"
import PerformanceCard from "./PerformanceCard"

/**
 * 공연 상세 하단 "이 공연과 비슷한 공연" — 서버가 같은 출연자·공연장·시리즈·주최·장르·지역 순으로 고른다.
 * 연관 API 가 실패하면(구버전 서버 등) 곧 끝나는 공연 목록으로 대신한다.
 */
const PerformanceRecommendations = ({ performanceId }: { performanceId: number }) => {
  const related = useQuery({
    ...queries.performances.related(performanceId, RECOMMENDATION_LIMIT),
    staleTime: 5 * 60 * 1000,
    retry: false,
  })
  const fallback = useQuery({
    ...queries.performances.list({ page: 1, size: RECOMMENDATION_LIMIT + 1, categories: [PerformanceCategory.CLASSIC] }),
    enabled: related.isError,
    staleTime: 5 * 60 * 1000,
  })

  const items: (PERFORMANCE & { reason?: RelatedReason })[] = related.isError
    ? pickPerformanceRecommendations(performanceId, fallback.data?.performances ?? [])
    : (related.data ?? [])
  if (!items.length) return null

  return (
    <section aria-label="연관 공연" className="mt-12 border-t border-[#F2F4F6] px-4 pt-8 md:px-0">
      <div className="mb-4 flex items-end justify-between">
        <h2 className="text-[18px] font-extrabold text-[#191F28]">
          {related.isError ? "곧 열리는 다른 공연" : "이 공연과 비슷한 공연"}
        </h2>
        <Link href="/performances" className="text-[13px] font-medium text-[#6B7684] hover:text-main">
          전체 보기
        </Link>
      </div>
      <ul className="grid grid-cols-2 gap-x-3 gap-y-6 md:grid-cols-4 md:gap-x-5">
        {items.map((item, index) => (
          <PerformanceCard
            key={item.id}
            performance={item}
            isLastPage
            href={`/performances/${item.id}`}
            badge={item.reason ? RELATED_REASON_LABEL[item.reason] : undefined}
            onClick={() => trackRecommendationClick("performances", performanceId, item.id, index + 1)}
          />
        ))}
      </ul>
    </section>
  )
}

export default PerformanceRecommendations
