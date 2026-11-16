/** 아트인포 앱 스토어 링크 — 웹 어디서든 `/app` 으로 걸면 기기에 맞는 스토어로 보낸다 */
export const APP_STORE_URL = "https://apps.apple.com/kr/app/id6831637981"
export const PLAY_STORE_URL =
  "https://play.google.com/store/apps/details?id=com.artinfokorea.app"
/** App Store 숫자 ID (apple-itunes-app 메타 태그는 자체 배너와 겹쳐서 쓰지 않는다) */
export const APP_STORE_ID = "6831637981"
/** 기기별 분기 라우트 (app/app/route.ts) */
export const APP_LINK_PATH = "/app"

export type StorePlatform = "ios" | "android" | "other"

/** User-Agent 로 플랫폼을 고른다. iPadOS 13+ 는 Mac 처럼 보이지만 터치 지원 UA 를 따로 못 보니 Mac 은 other 로 둔다 */
export const platformFromUserAgent = (ua: string | null | undefined): StorePlatform => {
  const s = (ua ?? "").toLowerCase()
  if (/iphone|ipad|ipod/.test(s)) return "ios"
  if (/android/.test(s)) return "android"
  return "other"
}

/** 플랫폼별 스토어 URL — 모르면 null (호출한 쪽이 홈·푸터로 보낸다) */
export const storeUrlForPlatform = (platform: StorePlatform): string | null => {
  if (platform === "ios") return APP_STORE_URL
  if (platform === "android") return PLAY_STORE_URL
  return null
}
