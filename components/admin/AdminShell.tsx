"use client"

import React from "react"
import Link from "next/link"
import { useSession } from "next-auth/react"
import { useQuery } from "@tanstack/react-query"
import { queries } from "@/lib/queries"
import { UserType } from "@/types/users"
import AdminNav from "@/components/admin/AdminNav"

/** 관리자 화면 틀 — 관리자일 때만 children 을 그린다 (서버도 ADMIN 여부를 다시 확인한다) */
const AdminShell = ({ children }: { children: React.ReactNode }) => {
  const { data: session, status } = useSession()
  const { data: me, isLoading } = useQuery({
    ...queries.users.detail(),
    enabled: !!session?.user,
  })

  if (status === "loading" || isLoading) {
    return <div className="mx-auto max-w-[1040px] px-4 py-24 text-center text-coolgray">불러오는 중…</div>
  }

  if (me?.type !== UserType.ADMIN) {
    return (
      <div className="mx-auto flex max-w-[1040px] flex-col items-center gap-4 px-4 py-24 text-center">
        <h1 className="text-xl font-bold text-[#191F28]">접근 권한이 없습니다</h1>
        <p className="text-sm text-[#6B7684]">관리자 계정으로 로그인해 주세요.</p>
        <Link href="/" className="text-sm font-bold text-main">
          홈으로
        </Link>
      </div>
    )
  }

  return (
    <div className="mx-auto max-w-[1040px] px-4 pt-6 md:px-6 md:pt-14">
      <div className="flex items-baseline justify-between gap-4">
        <h1 className="text-2xl font-bold tracking-tight text-[#191F28] md:text-[28px]">관리자</h1>
        <span className="text-[13px] text-[#8B95A1]">한국 시간 기준</span>
      </div>
      <AdminNav />
      <section className="mt-6 flex flex-col gap-4 rounded-2xl border border-[#EEF0F3] bg-white p-5">{children}</section>
    </div>
  )
}

export default AdminShell
