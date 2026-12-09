import { JOB } from "@/types/jobs"
import { publicApiRequest, authApiRequest } from "."
import { exceptionHandler } from "./exception-handler"
import {
  ListResponse,
  PostResponse,
  SuccessResponse,
  ListApiResponse,
  ScrollApiResponse,
  DetailApiResponse,
  ListRequest,
} from "@/interface"
import { JobPayload, JobsRequest, PartTimePayload } from "@/interface/jobs"
import {
  PERFORMANCE,
  PERFORMANCE_AREA,
  PERFORMANCE_DETAIL,
  RELATED_PERFORMANCE,
} from "@/types/performances"
import {
  PerformancePayload,
  PerformancesRequest,
} from "@/interface/performances"

/* 공연 스크롤 리스트 조회 */
export const getInfinitePerformances = async (
  request: PerformancesRequest,
): Promise<ScrollApiResponse<PERFORMANCE, "performances">> => {
  const response = await getPerformances(request)
  return {
    performances: response.performances,
    nextPage: request.page ? request.page + 1 : 2,
    isLast: response.performances.length < request.size,
    totalCount: response.totalCount ?? 0,
  }
}

/* 공연 리스트 조회 */
export const getPerformances = async (
  request: PerformancesRequest,
): Promise<ListResponse<PERFORMANCE, "performances">> => {
  try {
    const params = new URLSearchParams()
    for (const [key, value] of Object.entries(request)) {
      if (Array.isArray(value)) {
        value.forEach(v => params.append(key, v.toString()))
      } else if (value) {
        params.append(key, value.toString())
      }
    }

    const response = await publicApiRequest.get<
      ListApiResponse<PERFORMANCE, "performances">
    >("/performances", {
      params,
    })
    return response.item
  } catch (error) {
    throw new Error(exceptionHandler(error, "API getPerformances error"))
  }
}

/* 공연 상세 조회 */
export const getPerformance = async (
  id: number,
): Promise<PERFORMANCE_DETAIL> => {
  try {
    const response = await publicApiRequest.get<
      DetailApiResponse<PERFORMANCE_DETAIL>
    >(`/performances/${id}`)
    return response.item
  } catch (error) {
    throw new Error(exceptionHandler(error, "API getPerformance error"))
  }
}

/* 공연 삭제 */
export const deletePerformance = async (
  id: number,
): Promise<SuccessResponse> => {
  const response = await authApiRequest.delete<SuccessResponse>(
    `/performances/${id}`,
  )
  return response
}

/* 공연 생성 */
export const createPerformance = async (
  payload: PerformancePayload,
): Promise<PostResponse> => {
  const response = await authApiRequest.post<PostResponse>(
    `/performances`,
    payload,
  )
  return response
}

/* 공연 수정 */
export const updatePerformance = async (
  performanceId: number,
  payload: PerformancePayload,
): Promise<SuccessResponse> => {
  const response = await authApiRequest.put<SuccessResponse>(
    `/performances/${performanceId}`,
    payload,
  )
  return response
}

/* 공연 총 갯수 조회 */
export const getPerformancesCount = async (): Promise<{
  totalCount: number
}> => {
  try {
    const response = await publicApiRequest.get<
      DetailApiResponse<{ totalCount: number }>
    >("/performances/count")
    return response.item
  } catch (error) {
    throw new Error(exceptionHandler(error, "API getPerformancesCount error"))
  }
}

/* 공연장 조회 */
export const getPerformanceAreas = async (
  request: ListRequest,
): Promise<ListResponse<PERFORMANCE_AREA, "performanceAreas">> => {
  try {
    const response = await publicApiRequest.get<
      ListApiResponse<PERFORMANCE_AREA, "performanceAreas">
    >("/performances/areas", {
      params: request,
    })
    return response.item
  } catch (error) {
    throw new Error(exceptionHandler(error, "API getPerformanceAreas error"))
  }
}

/* 연관 공연 (같은 출연자·공연장·시리즈·주최·장르·지역 순) */
/* 인기 진행 중 공연 — 최근 30일 상세 조회수 순 (홈 공연 포스터 채우기) */
export const getPopularPerformances = async (
  size: number,
): Promise<PERFORMANCE[]> => {
  const response = await publicApiRequest.get<
    DetailApiResponse<{ performances: PERFORMANCE[] }>
  >("/performances/popular", {
    params: { size },
  })
  return response.item.performances
}

export const getRelatedPerformances = async (
  id: number,
  size: number,
): Promise<RELATED_PERFORMANCE[]> => {
  const response = await publicApiRequest.get<
    DetailApiResponse<{ performances: RELATED_PERFORMANCE[] }>
  >(`/performances/${id}/related`, { params: { size } })
  return response.item.performances
}
