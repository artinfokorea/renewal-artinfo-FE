"use client"

import React, { useState } from "react"
import Link from "next/link"
import { useSession } from "next-auth/react"
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query"
import { queries } from "@/lib/queries"
import { UserType } from "@/types/users"
import { AdminAppVersion, AppPlatform, SaveAppVersionBody } from "@/types/admin"
import { saveAdminAppVersion } from "@/services/admin"
import AdminNav from "@/components/admin/AdminNav"
import AppVersionCard from "@/components/admin/AppVersionCard"
import ConfirmDialog from "@/components/dialog/ConfirmDialog"
import useToast from "@/hooks/useToast"

const ORDER: AppPlatform[] = ["ios", "android"]
const PLATFORM_LABEL = { ios: "iOS", android: "Android" } as const

type Pending = { platform: AppPlatform; body: SaveAppVersionBody; current: AdminAppVersion }

/** 관리자 — 앱 최소 버전. 저장하면 그보다 낮은 앱은 다음 실행부터 업데이트 화면만 보인다 */
const AdminAppVersionPage = () => {
  const queryClient = useQueryClient()
  const { successToast, errorToast } = useToast()
  const { data: session, status } = useSession()
  const { data: me, isLoading: meLoading } = useQuery({
    ...queries.users.detail(),
    enabled: !!session?.user,
  })
  const isAdmin = me?.type === UserType.ADMIN

  const { data, error } = useQuery({ ...queries.admin.appVersions(), enabled: isAdmin })
  const [pending, setPending] = useState<Pending | null>(null)

  const mutation = useMutation({
    mutationFn: (p: Pending) => saveAdminAppVersion(p.platform, p.body),
    onSuccess: (result, p) => {
      queryClient.setQueryData(queries.admin.appVersions().queryKey, result)
      successToast(`${PLATFORM_LABEL[p.platform]} 최소 버전을 ${p.body.minVersion} 으로 저장했습니다.`)
    },
    onError: (e: any) => errorToast(e?.response?.data?.message ?? e?.message ?? "저장하지 못했습니다."),
    onSettled: () => setPending(null),
  })

  if (status === "loading" || meLoading) {
    return <div className="mx-auto max-w-[1040px] px-4 py-24 text-center text-coolgray">불러오는 중…</div>
  }
  if (!isAdmin) {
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

  const versions = ORDER.map(p => data?.versions.find(v => v.platform === p)).filter((v): v is AdminAppVersion => !!v)
  const raised = pending && pending.body.minVersion !== pending.current.minVersion

  return (
    <div className="mx-auto max-w-[1040px] px-4 pt-6 md:px-6 md:pt-14">
      <div className="flex items-baseline justify-between gap-4">
        <h1 className="text-2xl font-bold tracking-tight text-[#191F28] md:text-[28px]">관리자</h1>
        <span className="text-[13px] text-[#8B95A1]">한국 시간 기준</span>
      </div>
      <AdminNav />

      <p className="mt-6 text-[13px] leading-relaxed text-[#6B7684]">
        앱은 실행할 때와 다시 열릴 때 서버에 자기 버전을 물어봅니다. <strong className="font-semibold text-[#333D4B]">최소 버전</strong>보다 낮으면 닫을 수
        없는 업데이트 화면이 뜨고, <strong className="font-semibold text-[#333D4B]">최신 버전</strong>보다만 낮으면 한 번 안내하고 계속 쓸 수 있습니다. 버전은
        앱 설정의 version(예: 1.1)과 비교하며, 1.10 은 1.9 보다 높습니다.
      </p>

      {error ? (
        <p className="py-10 text-center text-sm text-error">앱 버전 설정을 불러오지 못했습니다. 서버가 최신 버전으로 배포됐는지 확인해 주세요.</p>
      ) : versions.length === 0 ? (
        <div className="mt-6 grid grid-cols-1 gap-4 md:grid-cols-2">
          <div className="h-[280px] animate-pulse rounded-2xl bg-[#F7F8FA]" />
          <div className="h-[280px] animate-pulse rounded-2xl bg-[#F7F8FA]" />
        </div>
      ) : (
        <div className="mt-6 grid grid-cols-1 gap-4 md:grid-cols-2">
          {versions.map(v => (
            <AppVersionCard
              key={v.platform}
              version={v}
              saving={mutation.isPending && mutation.variables?.platform === v.platform}
              onSave={body => setPending({ platform: v.platform, body, current: v })}
            />
          ))}
        </div>
      )}

      <ConfirmDialog
        isOpen={!!pending && !mutation.isPending}
        handleDialog={() => setPending(null)}
        title={pending ? `${PLATFORM_LABEL[pending.platform]} 앱 버전을 저장할까요?` : ""}
        description={
          pending
            ? raised
              ? `최소 버전이 ${pending.current.minVersion} → ${pending.body.minVersion} 으로 바뀝니다. ${pending.body.minVersion} 보다 낮은 앱은 다음 실행부터 업데이트 전까지 쓸 수 없습니다.`
              : "최신 버전·안내 문구만 바뀝니다. 강제 업데이트 범위는 그대로입니다."
            : undefined
        }
        action={() => pending && mutation.mutate(pending)}
      />
    </div>
  )
}

export default AdminAppVersionPage
