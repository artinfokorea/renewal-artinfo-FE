"use client"

import Link from "next/link"
import { useQuery } from "@tanstack/react-query"
import { queries } from "@/lib/queries"
import { pickCompetitionRecommendations, RECOMMENDATION_LIMIT, trackRecommendationClick } from "@/lib/recommendations"
import { COMPETITION } from "@/types/competitions"
import CompetitionCard from "./CompetitionCard"

/**
 * 콩쿠르 상세 하단 "이런 콩쿠르도 있어요" — 상세 한 페이지만 보고 나가는 방문을 줄이려고 붙인다.
 * 같은 부문(첫 부문) 접수 예정·접수중을 먼저, 모자라면 전체(마감임박순)로 채운다.
 */
const CompetitionRecommendations = ({ competition }: { competition: COMPETITION }) => {
  const division = competition.divisions[0]
  const size = RECOMMENDATION_LIMIT + 4
  const { data: sameDivision } = useQuery({
    ...queries.competitions.list({ page: 1, size, divisions: division ? [division] : [] }),
    enabled: !!division,
    staleTime: 5 * 60 * 1000,
  })
  const { data: general } = useQuery({ ...queries.competitions.list({ page: 1, size }), staleTime: 5 * 60 * 1000 })

  const items = pickCompetitionRecommendations(competition.id, sameDivision?.competitions ?? [], general?.competitions ?? [])
  if (!items.length) return null

  return (
    <section aria-label="추천 콩쿠르" className="mt-12 border-t border-[#F2F4F6] pt-8">
      <div className="mb-4 flex items-end justify-between">
        <h2 className="text-[18px] font-extrabold text-[#191F28]">
          {division ? `${division} 콩쿠르 더 보기` : "이런 콩쿠르도 있어요"}
        </h2>
        <Link href="/competitions" className="text-[13px] font-medium text-[#6B7684] hover:text-main">
          전체 보기
        </Link>
      </div>
      <ul className="grid grid-cols-2 gap-x-3 gap-y-5 md:grid-cols-4 md:gap-x-4">
        {items.map((item, index) => (
          <CompetitionCard
            key={item.id}
            competition={item}
            onClick={() => trackRecommendationClick("competitions", competition.id, item.id, index + 1)}
          />
        ))}
      </ul>
    </section>
  )
}

export default CompetitionRecommendations
