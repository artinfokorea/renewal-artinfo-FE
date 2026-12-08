import { pickCompetitionRecommendations, pickPerformanceRecommendations } from "./recommendations"
import { COMPETITION } from "@/types/competitions"
import { PERFORMANCE } from "@/types/performances"

const c = (id: number, phase: COMPETITION["phase"] = "OPEN") => ({ id, phase }) as COMPETITION
const p = (id: number) => ({ id }) as PERFORMANCE

describe("pickCompetitionRecommendations", () => {
  it("같은 부문을 먼저 고르고 모자라면 전체 목록으로 채운다", () => {
    const result = pickCompetitionRecommendations(1, [c(2), c(3)], [c(10), c(11), c(12)])
    expect(result.map(x => x.id)).toEqual([2, 3, 10, 11])
  })

  it("지금 보는 대회, 중복, 종료된 대회는 뺀다", () => {
    const result = pickCompetitionRecommendations(1, [c(1), c(2), c(3, "CLOSED")], [c(2), c(4, "UPCOMING"), c(5, "SOON")])
    expect(result.map(x => x.id)).toEqual([2, 4, 5])
  })

  it("후보가 없으면 빈 배열", () => {
    expect(pickCompetitionRecommendations(1, [], [c(1)])).toEqual([])
  })
})

describe("pickPerformanceRecommendations", () => {
  it("지금 보는 공연을 빼고 순서대로 4개", () => {
    const result = pickPerformanceRecommendations(3, [p(1), p(2), p(3), p(4), p(5), p(6)])
    expect(result.map(x => x.id)).toEqual([1, 2, 4, 5])
  })
})
