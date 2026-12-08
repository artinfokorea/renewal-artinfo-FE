export type PERFORMANCE = {
  id: number
  title: string
  posterImageUrl: string
  startAt: string
  endAt: string
}

export type PERFORMANCE_DETAIL = {
  customAreaName: string
  authorId: number
  area?: AREA
  time: string
  age: string
  ticketPrice: string
  cast: string
  host: string
  reservationUrl: string
  introduction: string
} & PERFORMANCE

export enum PerformanceCategory {
  CLASSIC = "CLASSIC",
  MUSICAL = "MUSICAL",
  DANCE = "DANCE",
  TRADITIONAL_MUSIC = "TRADITIONAL_MUSIC",
}

export const PerformanceCategoryValues = {
  CLASSIC: "클래식",
  MUSICAL: "뮤지컬",
  DANCE: "무용",
  TRADITIONAL_MUSIC: "국악",
} as const

export const PerformanceCategoryList = Object.values(PerformanceCategory)

export const performanceCategoryArray = Object.entries(
  PerformanceCategoryValues,
).map(([value, title]) => ({
  title,
  value: value as PerformanceCategory,
}))

export type AREA = {
  name: string
  seatScale: number
  type: string
  address: string
  latitude: number
  longitude: number
  siteUrl: string
}

export type PERFORMANCE_AREA = {
  id: number
  name: string
  address: string
}

/** 연관 공연 추천 이유 — 서버 GET /performances/:id/related */
export type RelatedReason = "CAST" | "VENUE" | "SERIES" | "HOST" | "GENRE" | "REGION"

export const RELATED_REASON_LABEL: Record<RelatedReason, string> = {
  CAST: "같은 출연자",
  VENUE: "같은 공연장",
  SERIES: "같은 시리즈",
  HOST: "같은 주최",
  GENRE: "비슷한 공연",
  REGION: "같은 지역",
}

export type RELATED_PERFORMANCE = PERFORMANCE & { reason: RelatedReason }
