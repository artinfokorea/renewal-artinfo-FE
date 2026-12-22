import { DetailApiResponse, ListResponse, SuccessResponse } from "@/interface"
import { COMPETITION } from "@/types/competitions"
import { authApiRequest } from "."
import {
  AdminBreakdown,
  AdminDaily,
  AdminEngagement,
  AdminExploration,
  AdminAppVersions,
  AdminInquiries,
  AdminInquiryDetail,
  AdminOverview,
  AppPlatform,
  SaveAppVersionBody,
  AdminUsers,
  AdminUsersParams,
  AdminUsersSummary,
  AdminVisitors,
} from "@/types/admin"

/* 관리자 지표 — 서버가 users.type = ADMIN 인지 확인한다 (아니면 403) */
export const getAdminOverview = async (): Promise<AdminOverview> => {
  const response =
    await authApiRequest.get<DetailApiResponse<AdminOverview>>(
      "/admin/stats/overview",
    )
  return response.item
}

export const getAdminDaily = async (days: number): Promise<AdminDaily> => {
  const response = await authApiRequest.get<DetailApiResponse<AdminDaily>>(
    "/admin/stats/daily",
    { params: { days } },
  )
  return response.item
}

export const getAdminBreakdown = async (): Promise<AdminBreakdown> => {
  const response =
    await authApiRequest.get<DetailApiResponse<AdminBreakdown>>(
      "/admin/stats/breakdown",
    )
  return response.item
}

/* 방문자(비회원 포함) DAU·WAU·MAU, 일별 방문·체류, 주간 리텐션 */
export const getAdminEngagement = async (
  days: number,
): Promise<AdminEngagement> => {
  const response = await authApiRequest.get<
    DetailApiResponse<AdminEngagement>
  >("/admin/stats/engagement", { params: { days } })
  return response.item
}

/* 그날 방문자 목록 (50명씩) */
export const getAdminVisitors = async (
  day: string,
  offset: number,
): Promise<AdminVisitors> => {
  const response = await authApiRequest.get<DetailApiResponse<AdminVisitors>>(
    "/admin/stats/visitors",
    { params: { day, offset } },
  )
  return response.item
}

/* ---------- 회원 관리 ---------- */

export const getAdminUsersSummary = async (): Promise<AdminUsersSummary> => {
  const response = await authApiRequest.get<
    DetailApiResponse<AdminUsersSummary>
  >("/admin/users/summary")
  return response.item
}

/* 회원 목록 — 필터·검색·페이지네이션 (가입 최신순) */
export const getAdminUsers = async (
  params: AdminUsersParams,
): Promise<AdminUsers> => {
  const response = await authApiRequest.get<DetailApiResponse<AdminUsers>>(
    "/admin/users",
    {
      params: {
        filter: params.filter,
        q: params.q || undefined,
        page: params.page,
        size: params.size,
      },
    },
  )
  return response.item
}

/* 역할 변경 (ADMIN ↔ CLIENT) — 자기 자신은 서버가 거절 */
export const updateAdminUserType = (id: number, type: "ADMIN" | "CLIENT") =>
  authApiRequest.put<SuccessResponse>(`/admin/users/${id}/type`, { type })

/* 탈퇴 처리 — 익명화 + soft delete + 푸시 토큰 삭제. 자기 자신·관리자는 서버가 거절 */
export const withdrawAdminUser = (id: number) =>
  authApiRequest.delete<SuccessResponse>(`/admin/users/${id}`)

/* ---------- 콩쿠르 검토 ---------- */

/* 승인을 기다리는 공고 (최근 등록순, 20건씩) */
export const getAdminCompetitionReviews = async (
  page: number,
): Promise<ListResponse<COMPETITION, "competitions">> => {
  const response = await authApiRequest.get<
    DetailApiResponse<ListResponse<COMPETITION, "competitions">>
  >("/admin/competitions/reviews", { params: { page } })
  return response.item
}

/* 승인 — 검토 중 공고를 게시한다 */
export const publishCompetition = (id: number) =>
  authApiRequest.post<SuccessResponse>(`/competitions/${id}/publish`)

/* ---------- 문의 ---------- */

/* 문의 목록 (최신순, 20건씩) — 이메일은 가려져 온다 */
export const getAdminInquiries = async (
  page: number,
): Promise<AdminInquiries> => {
  const response = await authApiRequest.get<DetailApiResponse<AdminInquiries>>(
    "/admin/inquiries",
    { params: { page } },
  )
  return response.item
}

/* 문의 상세 — 본문 전체와 이메일 원문 */
export const getAdminInquiry = async (
  id: number,
): Promise<AdminInquiryDetail> => {
  const response = await authApiRequest.get<
    DetailApiResponse<AdminInquiryDetail>
  >(`/admin/inquiries/${id}`)
  return response.item
}

/* ---------- 앱 최소 버전 ---------- */

export const getAdminAppVersions = async (): Promise<AdminAppVersions> => {
  const response = await authApiRequest.get<DetailApiResponse<AdminAppVersions>>(
    "/admin/app-versions",
  )
  return response.item
}

/* 저장 후 서버가 전체 목록을 돌려준다 */
export const saveAdminAppVersion = async (
  platform: AppPlatform,
  body: SaveAppVersionBody,
): Promise<AdminAppVersions> => {
  const response = await authApiRequest.put<DetailApiResponse<AdminAppVersions>>(
    `/admin/app-versions/${platform}`,
    body,
  )
  return response.item
}

/* 콩쿠르·공연 상세 탐색 — pivot(변경일)을 주면 변경일~오늘과 바로 앞 같은 길이를 비교한다 */
export const getAdminExploration = async (
  days: number,
  pivot?: string,
): Promise<AdminExploration> => {
  const response = await authApiRequest.get<
    DetailApiResponse<AdminExploration>
  >("/admin/stats/exploration", { params: { days, pivot } })
  return response.item
}
