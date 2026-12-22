"use client"

import React, { useEffect, useState } from "react"
import Link from "next/link"
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query"
import { queries } from "@/lib/queries"
import { publishCompetition } from "@/services/admin"
import { deleteCompetition } from "@/services/competitions"
import { COMPETITION, PHASE_LABEL } from "@/types/competitions"
import { kstDateTime } from "@/components/admin/format"
import Pagination from "@/components/admin/Pagination"
import ConfirmDialog from "@/components/dialog/ConfirmDialog"
import useToast from "@/hooks/useToast"

const PAGE_SIZE = 20

type ReviewAction = { kind: "publish" | "delete"; competition: COMPETITION }

const confirmMessage = ({ kind, competition }: ReviewAction) => {
  if (kind === "delete") return `'${competition.title}' 공고가 등록자에게도 보이지 않게 됩니다. 등록자에게 알림은 가지 않습니다.`
  const closed = competition.phase === "CLOSED" ? " 이미 끝난 대회라 기본 목록에는 나오지 않고 '지난 대회'에서만 보입니다." : ""
  return `'${competition.title}' 공고가 모두에게 보입니다.${closed}`
}

/** 관리자 — 승인을 기다리는 콩쿠르 공고. 승인하거나 삭제한다. 제목을 누르면 새 탭에서 상세를 볼 수 있다 */
const CompetitionReviewList = () => {
  const queryClient = useQueryClient()
  const { successToast, errorToast } = useToast()
  const [page, setPage] = useState(1)
  const [target, setTarget] = useState<ReviewAction | null>(null)

  const { data, error } = useQuery({
    ...queries.admin.competitionReviews(page),
    placeholderData: previous => previous,
  })

  /* 마지막 쪽의 공고를 모두 승인하면 앞쪽으로 */
  useEffect(() => {
    if (page > 1 && data?.competitions.length === 0) setPage(1)
  }, [data, page])

  const { mutate, isPending, variables } = useMutation({
    mutationFn: ({ kind, competition }: ReviewAction) =>
      kind === "publish" ? publishCompetition(competition.id) : deleteCompetition(competition.id),
    onSuccess: (_, { kind, competition }) => {
      successToast(`'${competition.title}' 공고를 ${kind === "publish" ? "게시" : "삭제"}했습니다.`)
      queryClient.invalidateQueries({ queryKey: queries.admin.competitionReviews._def })
      queryClient.invalidateQueries({ queryKey: queries.competitions._def })
    },
    onError: (e: any) => errorToast(e?.response?.data?.message ?? e?.message ?? "처리하지 못했습니다. 잠시 후 다시 시도해 주세요."),
  })

  if (error) {
    return <p className="py-10 text-center text-sm text-error">검토 목록을 불러오지 못했습니다. 잠시 후 다시 시도해 주세요.</p>
  }
  if (!data) return <div className="h-[320px] animate-pulse rounded-xl bg-[#F7F8FA]" />

  const total = data.totalCount ?? 0

  return (
    <>
      <div className="flex flex-col gap-1">
        <h2 className="text-base font-bold text-[#191F28]">
          승인 대기 <span className="tabular-nums text-[#8B95A1]">{total.toLocaleString()}</span>
        </h2>
        <p className="text-[13px] text-[#8B95A1]">회원이 등록한 공고는 승인해야 콩쿠르 목록에 나옵니다.</p>
      </div>
      {data.competitions.length === 0 ? (
        <p className="py-10 text-center text-sm text-coolgray">승인을 기다리는 공고가 없습니다.</p>
      ) : (
        <ul className="flex flex-col divide-y divide-[#F2F4F6]">
          {data.competitions.map(c => (
            <li key={c.id} className="flex items-center justify-between gap-4 py-3">
              <div className="flex min-w-0 flex-col gap-0.5 text-sm">
                <Link href={`/competitions/${c.id}`} target="_blank" className="truncate font-medium text-[#191F28] hover:text-main">
                  {c.title}
                </Link>
                <span className="text-[13px] text-[#4E5968]">
                  {c.host} · {c.area} · 접수 {c.openAt} ~ {c.closeAt} ({PHASE_LABEL[c.phase]})
                </span>
                <span className="text-[12px] tabular-nums text-[#8B95A1]">
                  #{c.id} · 회원 #{c.authorId ?? "–"} · {kstDateTime(c.createdAt)} 등록
                </span>
              </div>
              {isPending && variables?.competition.id === c.id ? (
                <span className="shrink-0 text-[13px] text-[#8B95A1]">처리 중</span>
              ) : (
                <div className="flex shrink-0 gap-1.5">
                  <button
                    type="button"
                    disabled={isPending}
                    onClick={() => setTarget({ kind: "delete", competition: c })}
                    className="h-9 rounded-lg border border-[#E5E8EB] bg-white px-3 text-[13px] font-bold text-error disabled:opacity-40"
                  >
                    삭제
                  </button>
                  <button
                    type="button"
                    disabled={isPending}
                    onClick={() => setTarget({ kind: "publish", competition: c })}
                    className="h-9 rounded-lg bg-[#191F28] px-4 text-[13px] font-bold text-white disabled:opacity-40"
                  >
                    승인
                  </button>
                </div>
              )}
            </li>
          ))}
        </ul>
      )}
      <Pagination page={page} totalPages={Math.ceil(total / PAGE_SIZE)} onChange={setPage} />
      <ConfirmDialog
        isOpen={!!target}
        handleDialog={() => setTarget(null)}
        title={target?.kind === "delete" ? "이 공고를 삭제할까요?" : "이 공고를 게시할까요?"}
        description={target ? confirmMessage(target) : undefined}
        action={() => {
          if (target) mutate(target)
          setTarget(null)
        }}
      />
    </>
  )
}

export default CompetitionReviewList
