"use client"

import React from "react"
import Link from "next/link"
import { usePathname, useRouter, useSearchParams } from "next/navigation"
import { useQuery } from "@tanstack/react-query"
import { queries } from "@/lib/queries"
import { kstDateTime } from "@/components/admin/format"
import Pagination from "@/components/admin/Pagination"

/** 관리자 — 문의 목록. 페이지는 URL 쿼리로 들고 다녀 상세에서 뒤로 와도 유지된다 */
const InquiryList = () => {
  const router = useRouter()
  const pathname = usePathname()
  const page = Math.max(1, Math.floor(Number(useSearchParams().get("page"))) || 1)
  const { data, error } = useQuery({
    ...queries.admin.inquiries(page),
    placeholderData: previous => previous,
  })

  if (error) {
    return <p className="py-10 text-center text-sm text-error">문의 목록을 불러오지 못했습니다. 잠시 후 다시 시도해 주세요.</p>
  }
  if (!data) return <div className="h-[320px] animate-pulse rounded-xl bg-[#F7F8FA]" />

  return (
    <>
      <h2 className="text-base font-bold text-[#191F28]">
        문의 <span className="tabular-nums text-[#8B95A1]">{data.total.toLocaleString()}</span>
      </h2>
      {data.inquiries.length === 0 ? (
        <p className="py-10 text-center text-sm text-coolgray">문의가 없습니다.</p>
      ) : (
        <ul className="flex flex-col divide-y divide-[#F2F4F6]">
          {data.inquiries.map(inquiry => (
            <li key={inquiry.id}>
              <Link href={`/admin/inquiries/${inquiry.id}`} className="flex flex-col gap-0.5 py-3 text-sm text-[#191F28] hover:text-main">
                <span className="truncate font-medium">{inquiry.title}</span>
                <span className="text-[12px] tabular-nums text-[#8B95A1]">
                  {inquiry.email} · {kstDateTime(inquiry.createdAt)}
                </span>
              </Link>
            </li>
          ))}
        </ul>
      )}
      <Pagination
        page={data.page}
        totalPages={data.totalPages}
        onChange={p => router.replace(p > 1 ? `${pathname}?page=${p}` : pathname)}
      />
    </>
  )
}

export default InquiryList
