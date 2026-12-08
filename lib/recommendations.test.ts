import { pickCompetitionRecommendations, pickPerformanceRecommendations } from "./recommendations"
import { COMPETITION } from "@/types/competitions"
import { PERFORMANCE } from "@/types/performances"

const c = (id: number, over: Partial<COMPETITION> = {}) =>
  ({ id, phase: "OPEN", divisions: ["종합"], ages: [], area: "서울", host: "주최", ...over }) as COMPETITION
const p = (id: number) => ({ id }) as PERFORMANCE

describe("pickCompetitionRecommendations — 연관도 순", () => {
  const source = c(1, { divisions: ["피아노"], ages: ["초등", "중등"], area: "부산", host: "부산음악협회" })

  it("부문 > 연령 > 지역 > 주최 순으로 점수를 매기고 가장 강한 이유를 붙인다", () => {
    const result = pickCompetitionRecommendations(source, [
      c(2, { divisions: ["성악"], area: "부산" }), // 지역 2
      c(3, { divisions: ["피아노"], ages: ["고등"] }), // 부문 4
      c(4, { divisions: ["피아노"], ages: ["초등"], area: "부산" }), // 부문 4 + 연령 2 + 지역 2
      c(5, { divisions: ["현악"], ages: ["중등"] }), // 연령 2
      c(6, { divisions: ["현악"], host: "부산음악협회" }), // 주최 1 — 5번째라 잘림
      c(7, { divisions: ["작곡"], area: "서울" }), // 0 — 제외
    ])
    expect(result.map(r => [r.competition.id, r.reason])).toEqual([
      [4, "같은 부문"],
      [3, "같은 부문"],
      [2, "같은 지역"],
      [5, "같은 연령"],
    ])
  })

  it("종합 부문·전국 대회는 약하게 연관, 지금 보는 대회·종료 대회는 뺀다", () => {
    const result = pickCompetitionRecommendations(source, [
      c(1, { divisions: ["피아노"] }),
      c(8, { divisions: ["피아노"], phase: "CLOSED" }),
      c(9, { divisions: ["종합"], area: "서울" }), // 종합 1
      c(10, { divisions: ["성악"], area: "전국" }), // 전국 1
    ])
    expect(result.map(r => [r.competition.id, r.reason])).toEqual([
      [9, "비슷한 대회"],
      [10, "비슷한 대회"],
    ])
  })

  it("같은 점수면 접수중이 접수예정보다 먼저, 그다음은 목록 순서(마감임박순)", () => {
    const result = pickCompetitionRecommendations(source, [
      c(11, { divisions: ["피아노"], phase: "UPCOMING" }),
      c(12, { divisions: ["피아노"], phase: "OPEN" }),
      c(13, { divisions: ["피아노"], phase: "SOON" }),
    ])
    expect(result.map(r => r.competition.id)).toEqual([12, 13, 11])
  })
})

describe("pickPerformanceRecommendations (연관 API 실패 시 대체)", () => {
  it("지금 보는 공연을 빼고 순서대로 4개", () => {
    const result = pickPerformanceRecommendations(3, [p(1), p(2), p(3), p(4), p(5), p(6)])
    expect(result.map(x => x.id)).toEqual([1, 2, 4, 5])
  })
})
