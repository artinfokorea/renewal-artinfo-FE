"use client"

import React, { useEffect, useState } from "react"
import Image from "next/image"
import { APP_LINK_PATH } from "@/lib/appStore"

const STORAGE_KEY = "artinfo:appBannerHiddenUntil"
const HIDE_MS = 24 * 60 * 60 * 1000

const readHiddenUntil = (): number => {
  try {
    return Number(window.localStorage.getItem(STORAGE_KEY)) || 0
  } catch {
    return 0
  }
}

/**
 * 모바일 상단 앱 다운로드 배너 — Header 위, lg 미만에서만.
 * ✕ 를 누르면 하루 동안 숨긴다(localStorage). 다운로드는 /app 으로 가서 기기별 스토어로 분기된다.
 * 처음 렌더에서는 숨기고(hydration 불일치 방지) 마운트 후 localStorage 를 보고 보여준다.
 */
const AppDownloadBanner = () => {
  const [visible, setVisible] = useState(false)

  useEffect(() => {
    setVisible(Date.now() >= readHiddenUntil())
  }, [])

  const hide = () => {
    setVisible(false)
    try {
      window.localStorage.setItem(STORAGE_KEY, String(Date.now() + HIDE_MS))
    } catch {
      /* 사생활 보호 모드 등 — 이번 세션만 숨긴다 */
    }
  }

  if (!visible) return null

  return (
    <div
      role="region"
      aria-label="아트인포 앱 다운로드"
      className="flex items-center gap-2.5 border-b border-[#E1E8FF] bg-[#F5F8FF] py-2 pl-2 pr-3 lg:hidden"
    >
      <button
        type="button"
        onClick={hide}
        aria-label="앱 다운로드 배너 하루 동안 닫기"
        className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-lg leading-none text-[#8B95A1] hover:bg-[#E8EEFF]"
      >
        ✕
      </button>
      <Image
        src="/img/icons/icon-96x96.png"
        alt=""
        width={40}
        height={40}
        className="h-10 w-10 shrink-0 rounded-[10px] shadow-sm"
      />
      <div className="min-w-0 flex-1 leading-tight">
        <p className="truncate text-[13px] font-bold text-[#191F28]">아트인포 앱</p>
        <p className="break-keep text-[11px] text-[#6B7684]">
          채용·콩쿠르 알림을 앱에서 바로 받아보세요
        </p>
      </div>
      <a
        href={APP_LINK_PATH}
        className="shrink-0 whitespace-nowrap rounded-full bg-main px-3.5 py-2 text-[12px] font-bold text-white active:opacity-80"
      >
        다운로드
      </a>
    </div>
  )
}

export default AppDownloadBanner
