import { fillConcertPosters, HOME_POSTER_MIN } from "./homePosters"
import { AD } from "@/types/ads"
import { PERFORMANCE } from "@/types/performances"

const ad = (id: number, redirectUrl = `https://ticket.example.com/${id}`) =>
  ({
    id,
    title: `광고${id}`,
    imageUrl: `https://img/ad${id}.png`,
    redirectUrl,
  }) as AD
const p = (id: number, posterImageUrl = `https://img/p${id}.jpg`) =>
  ({
    id,
    title: `공연${id}`,
    posterImageUrl,
    startAt: "",
    endAt: "",
  }) as PERFORMANCE

describe("fillConcertPosters — 홈 공연 포스터가 4개 미만이면 인기 진행 중 공연으로 채운다", () => {
  it("최소 개수는 4", () => {
    expect(HOME_POSTER_MIN).toBe(4)
  })

  it("광고가 4개 이상이면 광고만 그대로 (인기 공연은 쓰지 않는다)", () => {
    const posters = fillConcertPosters(
      [ad(1), ad(2), ad(3), ad(4), ad(5)],
      [p(10)],
    )
    expect(posters.map(x => x.key)).toEqual([
      "ad-1",
      "ad-2",
      "ad-3",
      "ad-4",
      "ad-5",
    ])
  })

  it("광고 2개면 인기 순으로 2개를 채우고, 채운 포스터는 사이트 안 공연 상세로 연결한다", () => {
    const posters = fillConcertPosters([ad(1), ad(2)], [p(10), p(11), p(12)])
    expect(posters).toEqual([
      {
        key: "ad-1",
        href: "https://ticket.example.com/1",
        imageUrl: "https://img/ad1.png",
        title: "광고1",
        external: true,
      },
      {
        key: "ad-2",
        href: "https://ticket.example.com/2",
        imageUrl: "https://img/ad2.png",
        title: "광고2",
        external: true,
      },
      {
        key: "performance-10",
        href: "/performances/10",
        imageUrl: "https://img/p10.jpg",
        title: "공연10",
        external: false,
      },
      {
        key: "performance-11",
        href: "/performances/11",
        imageUrl: "https://img/p11.jpg",
        title: "공연11",
        external: false,
      },
    ])
  })

  it("광고가 이미 가리키는 공연과 포스터 없는 공연은 건너뛴다", () => {
    const posters = fillConcertPosters(
      [
        ad(1, "https://www.artinfokorea.com/performances/10"),
        ad(2, "/performances/11?from=ad"),
      ],
      [p(10), p(11), p(12, ""), p(110), p(13)],
    )
    expect(posters.map(x => x.key)).toEqual([
      "ad-1",
      "ad-2",
      "performance-110",
      "performance-13",
    ])
  })

  it("광고가 없으면 인기 공연 4개, 인기 공연이 모자라면 있는 만큼만", () => {
    expect(
      fillConcertPosters([], [p(1), p(2), p(3), p(4), p(5)]).map(x => x.key),
    ).toEqual([
      "performance-1",
      "performance-2",
      "performance-3",
      "performance-4",
    ])
    expect(fillConcertPosters([ad(1)], [p(2)]).map(x => x.key)).toEqual([
      "ad-1",
      "performance-2",
    ])
  })
})
