"use client"

import React, { useEffect, useState } from "react"
import { AdminAppVersion, SaveAppVersionBody } from "@/types/admin"
import { kstDateTime } from "./format"

/** 서버와 같은 규칙 — 숫자·점 1~4마디 */
export const VERSION_PATTERN = /^\d+(\.\d+){0,3}$/

const PLATFORM_LABEL = { ios: "iOS", android: "Android" } as const
const STORE_LABEL = { ios: "App Store", android: "Google Play" } as const

interface Props {
  version: AdminAppVersion
  saving: boolean
  onSave: (body: SaveAppVersionBody) => void
}

const Field = ({
  label,
  hint,
  children,
}: {
  label: string
  hint?: string
  children: React.ReactNode
}) => (
  <label className="flex flex-col gap-1.5">
    <span className="text-[13px] font-semibold text-[#333D4B]">{label}</span>
    {children}
    {hint && <span className="text-[12px] text-[#8B95A1]">{hint}</span>}
  </label>
)

const inputClass =
  "h-10 w-full rounded-lg border border-[#E5E8EB] bg-white px-3 text-sm text-[#191F28] placeholder:text-[#B0B8C1] focus:border-[#191F28] focus:outline-none disabled:bg-[#F7F8FA]"

/** 플랫폼 하나의 최소·최신 버전·안내 문구 편집 카드 */
const AppVersionCard = ({ version, saving, onSave }: Props) => {
  const [minVersion, setMinVersion] = useState(version.minVersion)
  const [latestVersion, setLatestVersion] = useState(version.latestVersion ?? "")
  const [message, setMessage] = useState(version.message ?? "")

  /* 서버 값이 바뀌면(저장 완료 등) 폼도 맞춘다 */
  useEffect(() => {
    setMinVersion(version.minVersion)
    setLatestVersion(version.latestVersion ?? "")
    setMessage(version.message ?? "")
  }, [version])

  const minOk = VERSION_PATTERN.test(minVersion.trim())
  const latestOk = latestVersion.trim() === "" || VERSION_PATTERN.test(latestVersion.trim())
  const dirty =
    minVersion.trim() !== version.minVersion ||
    latestVersion.trim() !== (version.latestVersion ?? "") ||
    message.trim() !== (version.message ?? "")
  const canSave = minOk && latestOk && dirty && !saving

  return (
    <section className="flex flex-col gap-4 rounded-2xl border border-[#EEF0F3] bg-white p-5">
      <div className="flex items-start justify-between gap-3">
        <div className="flex flex-col gap-0.5">
          <h2 className="text-base font-bold text-[#191F28]">{PLATFORM_LABEL[version.platform]}</h2>
          <p className="text-[12px] text-[#8B95A1]">
            마지막 저장 {kstDateTime(version.updatedAt) ?? "–"}
            {version.updatedBy ? ` · 관리자 #${version.updatedBy}` : ""}
          </p>
        </div>
        <a
          href={version.storeUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="shrink-0 rounded-lg border border-[#E5E8EB] px-2.5 py-1.5 text-[12px] font-medium text-[#4E5968] hover:bg-[#F7F8FA]"
        >
          {STORE_LABEL[version.platform]} 열기
        </a>
      </div>

      <form
        className="flex flex-col gap-4"
        onSubmit={e => {
          e.preventDefault()
          if (!canSave) return
          onSave({
            minVersion: minVersion.trim(),
            latestVersion: latestVersion.trim() || null,
            message: message.trim() || null,
          })
        }}
      >
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <Field label="최소 버전" hint="이보다 낮은 앱은 실행 즉시 업데이트 화면만 보입니다.">
            <input
              value={minVersion}
              onChange={e => setMinVersion(e.target.value)}
              placeholder="예: 1.1"
              inputMode="decimal"
              aria-invalid={!minOk}
              className={`${inputClass} ${minOk ? "" : "border-error"}`}
            />
          </Field>
          <Field label="최신 버전 (선택)" hint="이보다 낮은 앱에는 '나중에' 가능한 안내만 띄웁니다. 비우면 안내 없음.">
            <input
              value={latestVersion}
              onChange={e => setLatestVersion(e.target.value)}
              placeholder="예: 1.2"
              inputMode="decimal"
              aria-invalid={!latestOk}
              className={`${inputClass} ${latestOk ? "" : "border-error"}`}
            />
          </Field>
        </div>
        <Field label="안내 문구 (선택)" hint="비우면 기본 문구: 안정적인 이용을 위해 최신 버전으로 업데이트해 주세요.">
          <textarea
            value={message}
            onChange={e => setMessage(e.target.value)}
            maxLength={500}
            rows={2}
            placeholder="예: 새 콩쿠르 기능을 쓰려면 업데이트가 필요합니다."
            className="w-full resize-none rounded-lg border border-[#E5E8EB] bg-white px-3 py-2 text-sm text-[#191F28] placeholder:text-[#B0B8C1] focus:border-[#191F28] focus:outline-none"
          />
        </Field>
        {!minOk && <p className="text-[12px] text-error">버전은 숫자와 점으로 1~4마디여야 합니다 (예: 1.2.0).</p>}
        <div className="flex items-center justify-end gap-2">
          {dirty && (
            <button
              type="button"
              onClick={() => {
                setMinVersion(version.minVersion)
                setLatestVersion(version.latestVersion ?? "")
                setMessage(version.message ?? "")
              }}
              className="h-9 rounded-lg px-3 text-[13px] text-[#6B7684] hover:bg-[#F7F8FA]"
            >
              되돌리기
            </button>
          )}
          <button
            type="submit"
            disabled={!canSave}
            className="h-9 rounded-lg bg-[#191F28] px-4 text-[13px] font-bold text-white disabled:cursor-not-allowed disabled:opacity-40"
          >
            {saving ? "저장 중…" : "저장"}
          </button>
        </div>
      </form>
    </section>
  )
}

export default AppVersionCard
