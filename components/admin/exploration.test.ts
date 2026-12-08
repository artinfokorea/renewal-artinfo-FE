import { dailyRates, diff, previousDay, summarize } from "./exploration"

const points = [
  { date: "2026-12-06", visitors: 10, singlePage: 6, multiDetail: 2, hopped: 0, details: 13 },
  { date: "2026-12-07", visitors: 30, singlePage: 12, multiDetail: 9, hopped: 6, details: 45 },
  { date: "2026-12-08", visitors: 0, singlePage: 0, multiDetail: 0, hopped: 0, details: 0 },
]

describe("summarize", () => {
  it("구간 합계로 방문 수 가중 비율을 낸다", () => {
    expect(summarize(points, "2026-12-06", "2026-12-07")).toEqual({
      from: "2026-12-06",
      to: "2026-12-07",
      visitors: 40,
      singlePageRate: 45,
      multiDetailRate: 27.5,
      hopRate: 15,
      avgDetails: 1.45,
    })
  })

  it("방문이 없으면 비율은 null", () => {
    expect(summarize(points, "2026-12-08", "2026-12-08").singlePageRate).toBeNull()
  })
})

describe("diff · previousDay · dailyRates", () => {
  it("차이는 소수 둘째 자리, 한쪽이 없으면 null", () => {
    expect(diff(20, 45)).toBe(-25)
    expect(diff(1.3, 1.1)).toBe(0.2)
    expect(diff(null, 45)).toBeNull()
  })

  it("월초의 하루 전은 지난달 말일", () => {
    expect(previousDay("2026-12-01")).toBe("2026-11-30")
  })

  it("일별 비율, 방문 없는 날은 0", () => {
    expect(dailyRates(points)[1]).toEqual({ date: "2026-12-07", visitors: 30, singlePageRate: 40, multiDetailRate: 30, hopRate: 20 })
    expect(dailyRates(points)[2].singlePageRate).toBe(0)
  })
})
