import React from "react"
import Link from "next/link"
import StoreBadges from "./StoreBadges"

/** 데스크톱 사이트 푸터 — 서비스 소개·약관·앱 다운로드 배지. 모바일은 하단 네비가 있어 숨긴다 */
const Footer = () => (
  <footer className="hidden border-t border-[#EEF0F3] bg-[#FAFBFC] lg:block">
    <div className="mx-auto flex max-w-screen-lg items-start justify-between gap-10 px-4 py-10">
      <div className="flex flex-col gap-3">
        <span className="text-xl font-bold text-main">ARTINFO</span>
        <p className="text-[13px] leading-relaxed text-[#6B7684]">
          클래식·예술 분야의 채용, 콩쿠르, 레슨, 공연 소식을 한곳에서.
        </p>
        <nav aria-label="약관" className="flex gap-4 text-[12px] text-[#8B95A1]">
          <Link href="/terms" className="hover:text-[#4E5968]">
            이용약관
          </Link>
          <Link href="/privacy" className="font-semibold hover:text-[#4E5968]">
            개인정보처리방침
          </Link>
          <Link href="/inquiry" className="hover:text-[#4E5968]">
            문의
          </Link>
        </nav>
      </div>
      <div id="app-download" className="flex flex-col items-end gap-2.5 scroll-mt-24">
        <p className="text-[13px] font-bold text-[#191F28]">아트인포 앱으로 더 편하게</p>
        <StoreBadges />
        <p className="text-[11px] text-[#8B95A1]">새 채용 공고와 콩쿠르 소식을 알림으로 받아보세요.</p>
      </div>
    </div>
  </footer>
)

export default Footer
