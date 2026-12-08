"use client"

import Link from "next/link"
import { useQuery } from "@tanstack/react-query"
import { queries } from "@/lib/queries"
import { pickCompetitionRecommendations, trackRecommendationClick } from "@/lib/recommendations"
import { COMPETITION } from "@/types/competitions"
import CompetitionCard from "./CompetitionCard"

/**
 * 콩쿠르 상세 하단 "이 대회와 비슷한 콩쿠르" — 상세 한 페이지만 보고 나가는 방문을 줄이려고 붙인다.
 * 게시된 콩쿠르가 수십 건이라 진행 중인 목록을 한 번에 받아 부문·연령·지역·주최 연관도로 고른다.
 */
const CompetitionRecommendations = ({ competition }: { competition: COMPETITION }) => {
  // phases 를 비우면 서버가 종료된 대회를 뺀다
  const { data } = useQuery({ ...queries.competitions.list({ page: 1, size: 100 }), staleTime: 5 * 60 * 1000 })

  const items = pickCompetitionRecommendations(competition, data?.competitions ?? [])
  if (!items.length) return null

  return (
    <section aria-label="연관 콩쿠르" className="mt-12 border-t border-[#F2F4F6] pt-8">
      <div className="mb-4 flex items-end justify-between">
        <h2 className="text-[18px] font-extrabold text-[#191F28]">이 대회와 비슷한 콩쿠르</h2>
        <Link href="/competitions" className="text-[13px] font-medium text-[#6B7684] hover:text-main">
          전체 보기
        </Link>
      </div>
      <ul className="grid grid-cols-2 gap-x-3 gap-y-5 md:grid-cols-4 md:gap-x-4">
        {items.map(({ competition: item, reason }, index) => (
          <CompetitionCard
            key={item.id}
            competition={item}
            badge={reason}
            onClick={() => trackRecommendationClick("competitions", competition.id, item.id, index + 1)}
          />
        ))}
      </ul>
    </section>
  )
}

export default CompetitionRecommendations
