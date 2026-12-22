"use client"

import React from "react"
import Link from "next/link"
import { useQuery } from "@tanstack/react-query"
import { queries } from "@/lib/queries"
import { kstDateTime } from "@/components/admin/format"

/** 관리자 — 문의 상세. 본문은 외부 입력이라 HTML 로 해석하지 않고 글자 그대로(줄바꿈 유지) 보여준다 */
const InquiryDetail = ({ id }: { id: number }) => {
  const { data, error } = useQuery(queries.admin.inquiry(id))

  return (
    <>
      <Link href="/admin/inquiries" className="self-start text-[13px] font-semibold text-[#6B7684] hover:text-[#191F28]">
        ‹ 문의 목록
      </Link>
      {error ? (
        <p className="py-10 text-center text-sm text-error">문의를 불러오지 못했습니다. 삭제됐거나 없는 문의일 수 있습니다.</p>
      ) : !data ? (
        <div className="h-[240px] animate-pulse rounded-xl bg-[#F7F8FA]" />
      ) : (
        <article className="flex flex-col gap-4">
          <header className="flex flex-col gap-1.5 border-b border-[#F2F4F6] pb-4">
            <h2 className="break-words text-lg font-bold text-[#191F28]">{data.title}</h2>
            <p className="break-all text-[13px] tabular-nums text-[#8B95A1]">
              {data.email} · {kstDateTime(data.createdAt)}
            </p>
          </header>
          <p className="whitespace-pre-wrap break-words text-[15px] leading-relaxed text-[#333D4B]">{data.contents}</p>
          <a
            href={`mailto:${encodeURIComponent(data.email).replace("%40", "@")}?subject=${encodeURIComponent(`Re: ${data.title}`)}`}
            className="flex h-10 items-center self-start rounded-lg bg-[#191F28] px-4 text-sm font-bold text-white"
          >
            이메일로 답장
          </a>
        </article>
      )}
    </>
  )
}

export default InquiryDetail
