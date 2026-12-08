"use client"

import Link from "next/link"
import { useQuery } from "@tanstack/react-query"
import { queries } from "@/lib/queries"
import { pickPerformanceRecommendations, RECOMMENDATION_LIMIT, trackRecommendationClick } from "@/lib/recommendations"
import { PerformanceCategory } from "@/types/performances"
import PerformanceCard from "./PerformanceCard"

/**
 * 공연 상세 하단 "다른 공연 보기" — 상세 한 페이지만 보고 나가는 방문을 줄이려고 붙인다.
 * 아직 끝나지 않은 클래식 공연을 서버 목록 순서(광고 우선, 곧 끝나는 순)대로 보여준다.
 */
const PerformanceRecommendations = ({ performanceId }: { performanceId: number }) => {
  const { data } = useQuery({
    ...queries.performances.list({ page: 1, size: RECOMMENDATION_LIMIT + 1, categories: [PerformanceCategory.CLASSIC] }),
    staleTime: 5 * 60 * 1000,
  })

  const items = pickPerformanceRecommendations(performanceId, data?.performances ?? [])
  if (!items.length) return null

  return (
    <section aria-label="추천 공연" className="mt-12 border-t border-[#F2F4F6] px-4 pt-8 md:px-0">
      <div className="mb-4 flex items-end justify-between">
        <h2 className="text-[18px] font-extrabold text-[#191F28]">곧 열리는 다른 공연</h2>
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
            onClick={() => trackRecommendationClick("performances", performanceId, item.id, index + 1)}
          />
        ))}
      </ul>
    </section>
  )
}

export default PerformanceRecommendations
