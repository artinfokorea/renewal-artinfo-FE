"use client"

import React, { useState } from "react"
import Link from "next/link"
import { useSession } from "next-auth/react"
import { useQuery } from "@tanstack/react-query"
import { queries } from "@/lib/queries"
import { UserType } from "@/types/users"
import { ExplorationSection, ExplorationSummary } from "@/types/admin"
import AdminNav from "@/components/admin/AdminNav"
import DailyBarChart from "@/components/admin/DailyBarChart"
import {
  EXPLORATION_TRACKING_START,
  RECOMMENDATION_RELEASED_AT,
  dailyRates,
  diff,
  previousDay,
  summarize,
} from "@/components/admin/exploration"

const SECTION_LABEL: Record<ExplorationSection, string> = { competitions: "콩쿠르", performances: "공연" }

type RateKey = "singlePageRate" | "multiDetailRate" | "hopRate" | "avgDetails"
/** better: 값이 커지면 좋은지(up) 작아지면 좋은지(down) */
const METRICS: { key: RateKey; label: string; hint: string; unit: "%" | "개"; better: "up" | "down" }[] = [
  { key: "singlePageRate", label: "한 페이지 이탈률", hint: "상세 하나만 보고 나간 방문", unit: "%", better: "down" },
  { key: "multiDetailRate", label: "상세 2개 이상 본 비율", hint: "같은 섹션 상세를 2개 이상 본 방문", unit: "%", better: "up" },
  { key: "hopRate", label: "상세→상세 바로 이동", hint: "목록을 거치지 않고 다른 상세로 (추천 클릭)", unit: "%", better: "up" },
  { key: "avgDetails", label: "방문당 본 상세 수", hint: "방문 1번에 본 서로 다른 상세 수", unit: "개", better: "up" },
]

type ChartKey = "singlePageRate" | "multiDetailRate" | "hopRate" | "visitors"
const CHART_LABEL: Record<ChartKey, string> = {
  singlePageRate: "한 페이지 이탈률",
  multiDetailRate: "상세 2개 이상",
  hopRate: "상세→상세 이동",
  visitors: "상세 방문 수",
}

const fmt = (value: number | null, unit: "%" | "개") =>
  value === null ? "–" : unit === "%" ? `${value.toFixed(1)}%` : value.toFixed(2)

const Delta = ({ value, unit, better }: { value: number | null; unit: "%" | "개"; better: "up" | "down" }) => {
  if (value === null) return <span className="text-[#B0B8C1]">–</span>
  if (value === 0) return <span className="text-[#8B95A1]">0</span>
  const good = better === "up" ? value > 0 : value < 0
  const text = unit === "%" ? `${value > 0 ? "+" : ""}${value.toFixed(1)}%p` : `${value > 0 ? "+" : ""}${value.toFixed(2)}`
  return <span className={`font-bold ${good ? "text-[#00A86B]" : "text-[#E5484D]"}`}>{text}</span>
}

const ComparisonTable = ({ baseline, sameLength, after }: { baseline: ExplorationSummary; sameLength: ExplorationSummary | null; after: ExplorationSummary }) => {
  const range = (s: ExplorationSummary) => `${s.from.slice(5).replace("-", ".")} ~ ${s.to.slice(5).replace("-", ".")}`
  return (
    <div className="overflow-x-auto">
      <table className="w-full min-w-[560px] text-[14px]">
        <thead>
          <tr className="border-b border-[#EEF0F3] text-left text-[12px] text-[#8B95A1]">
            <th className="py-2 pr-3 font-medium">지표</th>
            <th className="px-3 py-2 text-right font-medium">
              변경 전 · 지금까지
              <span className="block font-normal">{range(baseline)} · {baseline.visitors.toLocaleString()}방문</span>
            </th>
            {sameLength && (
              <th className="px-3 py-2 text-right font-medium">
                변경 전 · 같은 길이
                <span className="block font-normal">{range(sameLength)} · {sameLength.visitors.toLocaleString()}방문</span>
              </th>
            )}
            <th className="px-3 py-2 text-right font-medium text-[#191F28]">
              변경 후
              <span className="block font-normal text-[#8B95A1]">{range(after)} · {after.visitors.toLocaleString()}방문</span>
            </th>
            <th className="py-2 pl-3 text-right font-medium">차이 (후 − 지금까지)</th>
          </tr>
        </thead>
        <tbody>
          {METRICS.map(m => (
            <tr key={m.key} className="border-b border-[#F2F4F6] last:border-0">
              <td className="py-3 pr-3">
                <div className="font-semibold text-[#191F28]">{m.label}</div>
                <div className="text-[12px] text-[#8B95A1]">{m.hint}</div>
              </td>
              <td className="px-3 py-3 text-right tabular-nums text-[#4E5968]">{fmt(baseline[m.key], m.unit)}</td>
              {sameLength && <td className="px-3 py-3 text-right tabular-nums text-[#4E5968]">{fmt(sameLength[m.key], m.unit)}</td>}
              <td className="px-3 py-3 text-right font-bold tabular-nums text-[#191F28]">{fmt(after[m.key], m.unit)}</td>
              <td className="py-3 pl-3 text-right tabular-nums">
                <Delta value={diff(after[m.key], baseline[m.key])} unit={m.unit} better={m.better} />
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}

/** 관리자 — 콩쿠르·공연 상세에서 다른 상세를 더 보고 나가는지, 추천 배포(변경일) 전후 비교 */
const AdminExplorationPage = () => {
  const { data: session, status } = useSession()
  const { data: me, isLoading: meLoading } = useQuery({ ...queries.users.detail(), enabled: !!session?.user })
  const isAdmin = me?.type === UserType.ADMIN

  const [pivot, setPivot] = useState(RECOMMENDATION_RELEASED_AT)
  const [chart, setChart] = useState<ChartKey>("singlePageRate")
  const { data, error, isLoading } = useQuery({ ...queries.admin.exploration(90, pivot), enabled: isAdmin })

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

  const today = data?.sections[0]?.daily.at(-1)?.date

  return (
    <div className="mx-auto max-w-[1040px] px-4 pt-6 md:px-6 md:pt-14">
      <div className="flex items-baseline justify-between gap-4">
        <h1 className="text-2xl font-bold tracking-tight text-[#191F28] md:text-[28px]">관리자</h1>
        <span className="text-[13px] text-[#8B95A1]">한국 시간 기준</span>
      </div>
      <AdminNav />

      <div className="mt-6 flex flex-col gap-3 rounded-2xl bg-[#F7F8FA] p-4 text-[13px] leading-6 text-[#4E5968] md:flex-row md:items-center md:justify-between">
        <p>
          상세 페이지를 1개 이상 본 방문(방문자 × 하루)만 셉니다. 동선 기록은 {EXPLORATION_TRACKING_START.replaceAll("-", ".")} 부터 있어요.
          <br className="hidden md:block" /> &lsquo;지금까지&rsquo;는 기록 시작~변경일 전날, &lsquo;같은 길이&rsquo;는 변경 후 기간과 같은 일수의 직전 구간이에요.
        </p>
        <label className="flex shrink-0 items-center gap-2 font-semibold text-[#191F28]">
          변경일
          <input
            type="date"
            value={pivot}
            min={EXPLORATION_TRACKING_START}
            max={today}
            onChange={e => e.target.value && setPivot(e.target.value)}
            className="h-9 rounded-lg border border-[#E5E8EB] bg-white px-2 font-normal"
          />
        </label>
      </div>

      {error && <p className="py-16 text-center text-sm text-[#6B7684]">지표를 불러오지 못했습니다. 서버가 아직 이 지표를 지원하지 않을 수 있어요.</p>}
      {isLoading && <p className="py-16 text-center text-sm text-coolgray">불러오는 중…</p>}

      {data &&
        data.sections.map(section => {
          const start = EXPLORATION_TRACKING_START
          const baseline = summarize(section.daily, start, previousDay(pivot))
          const after = section.after ?? summarize(section.daily, pivot, today ?? pivot)
          const rates = dailyRates(section.daily.filter(p => p.date >= start))
          return (
            <section key={section.section} className="mt-10 flex flex-col gap-4">
              <h2 className="text-lg font-bold text-[#191F28]">{SECTION_LABEL[section.section]} 상세</h2>
              <div className="rounded-2xl border border-[#EEF0F3] bg-white p-5">
                <ComparisonTable baseline={baseline} sameLength={section.before} after={after} />
              </div>
              <div className="flex flex-col gap-4 rounded-2xl border border-[#EEF0F3] bg-white p-5">
                <div role="group" aria-label="일별 지표" className="flex flex-wrap gap-1.5">
                  {(Object.keys(CHART_LABEL) as ChartKey[]).map(key => (
                    <button
                      key={key}
                      type="button"
                      aria-pressed={chart === key}
                      onClick={() => setChart(key)}
                      className={`h-8 rounded-full border px-3 text-[13px] ${
                        chart === key ? "border-[#191F28] bg-[#191F28] font-bold text-white" : "border-[#E5E8EB] bg-white text-[#4E5968] hover:bg-[#F7F8FA]"
                      }`}
                    >
                      {CHART_LABEL[key]}
                    </button>
                  ))}
                </div>
                <DailyBarChart
                  points={rates}
                  valueKey={chart}
                  label={`${SECTION_LABEL[section.section]} ${CHART_LABEL[chart]}`}
                  format={chart === "visitors" ? undefined : v => `${v}%`}
                  summary={chart === "visitors" ? "sum" : "average"}
                />
              </div>
            </section>
          )
        })}
    </div>
  )
}

export default AdminExplorationPage
