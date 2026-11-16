import { NextRequest, NextResponse } from "next/server"
import { platformFromUserAgent, storeUrlForPlatform } from "@/lib/appStore"

export const dynamic = "force-dynamic"

/**
 * GET /app — 기기에 맞는 스토어로 보낸다.
 * iPhone·iPad → App Store, Android → Google Play, 그 외(데스크톱 등) → 홈 푸터의 앱 다운로드 영역.
 * 배너·메뉴·공유용 QR 이 모두 이 한 링크를 쓴다.
 */
export function GET(request: NextRequest) {
  const platform = platformFromUserAgent(request.headers.get("user-agent"))
  const storeUrl = storeUrlForPlatform(platform)
  const target = storeUrl ?? new URL("/#app-download", request.url).toString()
  return NextResponse.redirect(target, { status: 302 })
}
