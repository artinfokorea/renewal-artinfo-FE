import React from "react"
import { APP_STORE_URL, PLAY_STORE_URL } from "@/lib/appStore"

const Badge = ({
  href,
  top,
  name,
  icon,
  label,
}: {
  href: string
  top: string
  name: string
  icon: React.ReactNode
  label: string
}) => (
  <a
    href={href}
    target="_blank"
    rel="noopener noreferrer"
    aria-label={label}
    className="flex h-10 min-w-[136px] items-center gap-2 rounded-lg border border-[#2B2B2B] bg-black px-3 text-white transition-opacity hover:opacity-85"
  >
    {icon}
    <span className="flex flex-col leading-none">
      <span className="text-[9px] tracking-wide text-[#D8D8D8]">{top}</span>
      <span className="mt-0.5 text-[14px] font-semibold tracking-tight">{name}</span>
    </span>
  </a>
)

const AppleIcon = () => (
  <svg viewBox="0 0 24 24" width="20" height="20" fill="currentColor" aria-hidden="true">
    <path d="M16.37 12.7c.03 2.9 2.55 3.87 2.58 3.88-.02.07-.4 1.38-1.33 2.73-.8 1.17-1.63 2.33-2.94 2.35-1.29.03-1.7-.76-3.17-.76s-1.93.74-3.15.79c-1.27.05-2.23-1.26-3.04-2.42C3.68 16.9 2.4 12.55 4.1 9.6c.84-1.47 2.35-2.4 3.98-2.42 1.24-.03 2.42.84 3.17.84.76 0 2.19-1.04 3.69-.88.63.03 2.39.25 3.52 1.91-.09.06-2.1 1.23-2.09 3.65zM13.96 5.57c.67-.82 1.13-1.95 1-3.07-.97.04-2.14.64-2.83 1.46-.62.72-1.17 1.88-1.02 2.98 1.08.08 2.18-.55 2.85-1.37z" />
  </svg>
)

const PlayIcon = () => (
  <svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true">
    <path d="M3.6 2.4 13.3 12 3.6 21.6c-.3-.2-.5-.6-.5-1V3.4c0-.4.2-.8.5-1z" fill="#34A853" />
    <path d="M13.3 12 3.6 2.4c.3-.2.8-.2 1.2 0l11.7 6.7L13.3 12z" fill="#4285F4" />
    <path d="M13.3 12l3.2 2.9L4.8 21.6c-.4.2-.9.2-1.2 0L13.3 12z" fill="#EA4335" />
    <path d="M16.5 9.1 20 11.1c.9.5.9 1.3 0 1.8l-3.5 2L13.3 12l3.2-2.9z" fill="#FBBC04" />
  </svg>
)

/** App Store · Google Play 배지 (데스크톱 푸터용). 모바일 배너·메뉴는 /app 으로 자동 분기한다 */
const StoreBadges = ({ className = "" }: { className?: string }) => (
  <div className={`flex flex-wrap gap-2 ${className}`}>
    <Badge href={APP_STORE_URL} top="Download on the" name="App Store" icon={<AppleIcon />} label="App Store 에서 아트인포 앱 받기" />
    <Badge href={PLAY_STORE_URL} top="GET IT ON" name="Google Play" icon={<PlayIcon />} label="Google Play 에서 아트인포 앱 받기" />
  </div>
)

export default StoreBadges
