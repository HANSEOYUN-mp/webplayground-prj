"use client"

import { useState, useEffect } from "react"
import { TrendingUp, BarChart3, ChevronLeft, ChevronRight, Calendar, RefreshCw, AlertCircle, MessageSquareText, Flame, Plus, Activity } from "lucide-react"
import { MinskyWidget } from "@/components/minsky-widget"
import { FredWidget } from "@/components/fred-widget"
import { LeiCompareWidget } from "@/components/lei-compare-widget"
import { YieldSpreadWidget } from "@/components/yield-spread-widget"
import { TradingViewHeatmapWidget } from "@/components/tradingview-heatmap-widget"
import { CustomHeatmapWidget } from "@/components/custom-heatmap-widget"
import { FinlifeProductsWidget } from "@/components/finlife-products-widget"
import { TradingViewKoreaWidget } from "@/components/tradingview-korea-widget"
import { TradingViewUSWidget } from "@/components/tradingview-us-widget"
import { EarningsCalendarWidget } from "@/components/earnings-calendar-widget"
import { CnnTechNewsWidget } from "@/components/cnn-tech-news-widget"
import { UsTechMoversWidget } from "@/components/us-tech-movers-widget"
import { CnnBeforeTheBellWidget } from "@/components/cnn-before-the-bell-widget"
import { TechVsNasdaqWidget } from "@/components/tech-vs-nasdaq-widget"
import { AssetsCompareWidget } from "@/components/assets-compare-widget"
import { EtfPerformanceWidget } from "@/components/etf-performance-widget"
import { Ush2EventsWidget } from "@/components/ush2-events-widget"
import { AssetsValuationWidget } from "@/components/assets-valuation-widget"
import { EplFixturesWidget } from "@/components/epl-fixtures-widget"
import { TreasuryGoldWidget } from "@/components/treasury-gold-widget"
import {
  getCategoryNewStatus,
  reportMultipleNewData,
  subscribeMacroDataUpdates,
  type MacroCategory,
} from "@/lib/new-data-tracker"
import { NewDataBadge } from "@/components/new-data-badge"

interface StockRow {
  rank: number
  itmsNm: string
  clpr: string
  fltRt: string
  mrktTotAmt: string
  trPrc: string
}

interface TrendItem {
  title: string
  traffic: string
}

function formatAmount(amt: number) {
  const eok = Math.floor(amt / 100000000);
  const man = Math.floor((amt % 100000000) / 10000);
  if (eok > 0 && man > 0) return `${eok}억 ${man.toLocaleString()}만`;
  if (eok > 0) return `${eok}억`;
  return `${man.toLocaleString()}만`;
}

/** 억/조 단위 표시 (1조 이상은 X.X조, 억 단위는 #,###억) */
function formatAmountEok(amt: number) {
  if (!amt || isNaN(amt)) return "-";
  const jo = amt / 1e12;
  if (jo >= 1) {
    return `${jo.toFixed(1)}조`;
  }
  const eok = Math.floor(amt / 1e8);
  if (eok > 0) return `${eok.toLocaleString()}억`;
  const man = Math.floor(amt / 1e4);
  return `${man.toLocaleString()}만`;
}

function formatTime(ts: number) {
  const d = new Date(ts);
  return d.toLocaleTimeString("ko-KR", { hour12: false, hour: "2-digit", minute: "2-digit", second: "2-digit" });
}

function formatMarketCap(s: string): string {
  const n = Number(s)
  if (Number.isNaN(n) || n === 0) return "-"
  if (n >= 1e12) return `${(n / 1e12).toFixed(1)}조`
  if (n >= 1e8) return `${(n / 1e8).toFixed(0)}억`
  if (n >= 1e4) return `${(n / 1e4).toFixed(0)}만`
  return n.toLocaleString()
}

function formatVolume(v: number): string {
  if (v >= 1e6) return `$${(v / 1e6).toFixed(1)}M`
  if (v >= 1e3) return `$${(v / 1e3).toFixed(1)}K`
  return `$${Math.round(v)}`
}


function EmptySlot({ index, title = `EMPTY SLOT ${index}`, subtitle = 'To be filled with a chart or data' }: { index: number, title?: string, subtitle?: string }) {
  return (
    <div className="w-full flex flex-col items-center justify-center h-[360px] bg-white border border-border border-dashed p-5 select-none transition-colors duration-300 hover:bg-neutral-50/50">
      <span className="text-muted-foreground font-mono font-bold tracking-widest text-xs">{title}</span>
      {subtitle && <span className="text-muted-foreground/60 font-mono text-[10px] mt-2 text-center">{subtitle}</span>}
    </div>
  )
}

function CollapsibleEmptySlot({
  title,
  subtitle = "새로운 데이터 및 위젯이 배치될 슬롯입니다.",
}: {
  title: string
  subtitle?: string
}) {
  const [isExpanded, setIsExpanded] = useState(false)

  return (
    <div
      className={`md:col-span-2 w-full flex flex-col bg-card border border-dashed border-border/80 overflow-hidden transition-all duration-300 hover:bg-neutral-50/50 ${
        isExpanded ? "h-[360px]" : "h-[37px]"
      }`}
    >
      <div
        className={`flex items-center justify-between bg-secondary/40 px-4 py-2 ${
          isExpanded ? "border-b border-border/40" : ""
        } shrink-0`}
      >
        <span className="text-[11px] font-bold text-muted-foreground/80 tracking-wider flex items-center gap-1.5 font-sans">
          {title}
          <span className="text-[9px] font-mono text-muted-foreground/50 border border-border/30 px-1.5 py-0.2">
            EMPTY
          </span>
        </span>

        <button
          onClick={() => setIsExpanded(!isExpanded)}
          className="px-2 py-0.5 text-[8.5px] font-extrabold bg-primary/10 hover:bg-primary/20 text-primary border border-primary/20 rounded-none transition-colors select-none mr-1"
        >
          {isExpanded ? "접기 ▲" : "펼치기 ▼"}
        </button>
      </div>

      {isExpanded && (
        <div className="flex-1 flex flex-col items-center justify-center p-6 text-center select-none">
          <div className="w-10 h-10 rounded-full bg-secondary/40 flex items-center justify-center text-muted-foreground/50 mb-2.5 border border-dashed border-border/60">
            <Plus className="w-5 h-5 text-muted-foreground/60" />
          </div>
          <span className="text-[12px] font-bold text-muted-foreground/80 font-sans">
            신규 위젯 준비중
          </span>
          <span className="text-[10px] text-muted-foreground/50 font-mono mt-1">
            {subtitle}
          </span>
        </div>
      )}
    </div>
  )
}

export function GalaxyHero({ activeTab }: { activeTab: "stock" | "kr-stock" | "news" }) {
  const [stockSubView, setStockSubView] = useState<"main" | "minsky" | "fred" | "compare" | "lei">("main")

  const [trends, setTrends] = useState<TrendItem[]>([])
  const [usTrends, setUsTrends] = useState<TrendItem[]>([])
  const [trendsTab, setTrendsTab] = useState<"kr" | "us">("kr")
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  const [macroNewStatus, setMacroNewStatus] = useState<Record<MacroCategory, boolean>>({
    minsky: false,
    fred: false,
    compare: false,
    lei: false,
  })

  const fetchData = async () => {
    setLoading(true)
    setError(null)
    try {
      const [trendsRes, usTrendsRes] = await Promise.all([
        fetch("/api/trends/top", { cache: "no-store" }),
        fetch("/api/trends/us", { cache: "no-store" }),
      ])

      const trendsJson = await trendsRes.json()
      const usTrendsJson = await usTrendsRes.json()

      if (!trendsRes.ok) throw new Error("데이터 조회 실패")

      setTrends(trendsJson.items || [])
      setUsTrends(usTrendsJson.items || [])
    } catch (e) {
      setError(e instanceof Error ? e.message : "네트워크 오류")
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchData()
  }, [])

  useEffect(() => {
    setMacroNewStatus(getCategoryNewStatus())
    const unsub = subscribeMacroDataUpdates(() => {
      setMacroNewStatus(getCategoryNewStatus())
    })

    // 백그라운드에서 글로벌 거시 경제 지표 4대 슬롯의 최신 기준일을 점검하여 신규 데이터 유입 시 NEW 표시
    ;(async () => {
      try {
        const [minskyRes, fredRes, etfRes, leiRes, yieldRes] = await Promise.all([
          fetch("/api/minsky").then((r) => (r.ok ? r.json() : null)).catch(() => null),
          fetch("/api/fred").then((r) => (r.ok ? r.json() : null)).catch(() => null),
          fetch("/api/stocks/compare-etf").then((r) => (r.ok ? r.json() : null)).catch(() => null),
          fetch("/api/fred/lei").then((r) => (r.ok ? r.json() : null)).catch(() => null),
          fetch("/api/fred/yield-spread").then((r) => (r.ok ? r.json() : null)).catch(() => null),
        ])

        const itemsToTrack: { key: string; category: MacroCategory; latestVersion?: string | null }[] = []

        if (minskyRes?.indicators?.length) {
          for (const ind of minskyRes.indicators) {
            const lastPt = ind.data?.[ind.data.length - 1]
            const parsedDate = lastPt?.x ? new Date(lastPt.x) : null
            const dStr =
              parsedDate && !isNaN(parsedDate.getTime())
                ? parsedDate.toISOString().slice(0, 10)
                : undefined
            if (dStr) {
              itemsToTrack.push({ key: `minsky:${ind.key}`, category: "minsky", latestVersion: dStr })
            }
          }
        }

        if (fredRes?.items?.length) {
          for (const it of fredRes.items) {
            if (it?.id && it?.latest?.date) {
              itemsToTrack.push({ key: `fred:${it.id}`, category: "fred", latestVersion: it.latest.date })
            }
          }
        }

        if (etfRes?.latestDate) {
          itemsToTrack.push({ key: "compare:etf", category: "compare", latestVersion: etfRes.latestDate })
        }

        if (leiRes?.summary) {
          itemsToTrack.push(
            { key: "lei:us", category: "lei", latestVersion: leiRes.summary.us?.latestDate },
            { key: "lei:kr", category: "lei", latestVersion: leiRes.summary.kr?.latestDate },
            { key: "lei:jp", category: "lei", latestVersion: leiRes.summary.jp?.latestDate }
          )
        }

        if (yieldRes?.summary) {
          itemsToTrack.push(
            { key: "yield:y10", category: "lei", latestVersion: yieldRes.summary.y10?.latestDate },
            { key: "yield:y2", category: "lei", latestVersion: yieldRes.summary.y2?.latestDate },
            { key: "yield:m3", category: "lei", latestVersion: yieldRes.summary.m3?.latestDate },
            { key: "yield:spread10y2y", category: "lei", latestVersion: yieldRes.summary.spread10y2y?.latestDate },
            { key: "yield:spread10y3m", category: "lei", latestVersion: yieldRes.summary.spread10y3m?.latestDate }
          )
        }

        if (itemsToTrack.length > 0) {
          reportMultipleNewData(itemsToTrack)
          setMacroNewStatus(getCategoryNewStatus())
        }
      } catch {
        // ignore background check error
      }
    })()

    return unsub
  }, [])

  useEffect(() => {
    setStockSubView("main")
  }, [activeTab])

  return (
    <div className="relative w-full min-h-[600px] mt-2 mb-8">
      {/* 로딩 / 에러 처리 */}
      {loading && (
        <div className="absolute inset-0 flex items-center justify-center z-20">
          <div className="bg-black/60 backdrop-blur-md rounded-full px-6 py-3 border border-indigo-500/30 text-indigo-200 flex items-center gap-3">
            <RefreshCw className="h-5 w-5 animate-spin" />
            <span className="font-semibold tracking-wide">데이터 초기화 중...</span>
          </div>
        </div>
      )}
      
      {error && (
        <div className="absolute inset-0 flex items-center justify-center z-20">
          <div className="bg-red-950/80 backdrop-blur-md rounded-xl px-6 py-4 border border-red-500/50 text-red-200 flex items-center gap-3">
            <AlertCircle className="h-6 w-6" />
            <div className="flex flex-col">
              <span className="font-semibold text-white">오류 발생</span>
              <span className="text-sm opacity-80">{error}</span>
            </div>
            <button onClick={fetchData} className="ml-4 bg-red-800/80 hover:bg-red-700/80 px-4 py-2 rounded-lg text-sm font-bold transition-colors">
              재시도
            </button>
          </div>
        </div>
      )}

      {/* 2x3 패널 슬롯 배치 */}
      {!loading && !error && (
        <div className="w-full max-w-7xl mx-auto z-10 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 p-4">
          {activeTab === 'stock' && (
            <div className="lg:col-span-3 grid grid-cols-1 md:grid-cols-2 gap-6 w-full">
              {stockSubView === "main" ? (
                <>
                  {/* 맨 위 양옆 나란히: 하반기 일정 + CNN Before the Bell (모바일: 세로 스택, md+: 나란히) */}
                  <div className="md:col-span-2 grid grid-cols-1 md:grid-cols-2 gap-6 w-full">
                    <Ush2EventsWidget />
                    <CnnBeforeTheBellWidget />
                  </div>

                  {/* 미국 주식 히트맵 (슬롯 1, 2 위에 크게 배치) */}
                  <div className="md:col-span-2 w-full">
                    <TradingViewHeatmapWidget />
                  </div>

                  {/* 미국 시장 및 주요 지표 요약 (Major US ETFs) */}
                  <div className="md:col-span-2 w-full">
                    <TradingViewUSWidget />
                  </div>

                  {/* 실적 발표 캘린더 (히트맵 하단에 동일하게 col-span-2로 배치) */}
                  <div className="md:col-span-2 w-full">
                    <EarningsCalendarWidget />
                  </div>

                  {/* US Tech Movers (상세보기를 밖에서 보이도록 col-span-2 크기로 꺼냄) */}
                  <div className="md:col-span-2 w-full">
                    <UsTechMoversWidget isDetailed={true} />
                  </div>

                  {/* MONEY FLOW MATRIX (2열 크게 배치) */}
                  <div className="md:col-span-2 w-full">
                    <CustomHeatmapWidget />
                  </div>

                  {/* 글로벌 거시 경제 지표와 CNN Tech News 를 양옆으로 나란히 배치 */}
                  <div className="md:col-span-2 grid grid-cols-1 md:grid-cols-2 gap-6 w-full">
                    {/* 글로벌 거시 경제 지표 슬롯 (웹앱 테마 유지 & 3버튼 구성) */}
                    <div className="w-full flex flex-col h-[360px] bg-card border border-border rounded-none overflow-hidden transition-colors hover:bg-neutral-50/50">
                      {/* 헤더 */}
                      <div className="flex items-center justify-between bg-secondary/50 px-4 py-2 border-b border-border shrink-0">
                        <span className="text-[11px] font-bold text-black dark:text-white tracking-wider flex items-center gap-1.5 font-sans">
                          <BarChart3 className="w-3.5 h-3.5 text-black dark:text-white" /> 글로벌 거시 경제 지표
                          <NewDataBadge
                            isNew={
                              macroNewStatus.minsky ||
                              macroNewStatus.fred ||
                              macroNewStatus.compare ||
                              macroNewStatus.lei
                            }
                          />
                        </span>
                      </div>
                      {/* 본문 콘텐츠 */}
                      <div className="flex-1 p-5 flex flex-col justify-between">
                        <div>
                          <p className="text-[11.5px] text-muted-foreground leading-relaxed font-sans mb-3">
                            글로벌 시장 및 거시 경제의 주요 지표 대시보드를 선택해 이동할 수 있습니다.
                          </p>
                        </div>

                        {/* 4개 버튼 배치 */}
                        <div className="flex flex-col gap-2.5 flex-1 justify-center">
                          {/* 첫번째: 공포 탐욕지수 */}
                          <button 
                            onClick={() => setStockSubView("minsky")}
                            className="w-full py-2 bg-primary text-primary-foreground font-bold text-[11px] hover:bg-primary/90 transition-colors flex items-center justify-between px-4 rounded-none font-sans select-none"
                          >
                            <span className="flex items-center gap-1.5">
                              <Flame className="w-3.5 h-3.5 animate-pulse text-amber-300" /> 공포 탐욕 지수 (CNN)
                              <NewDataBadge isNew={macroNewStatus.minsky} />
                            </span>
                            <ChevronRight className="w-3.5 h-3.5" />
                          </button>

                          {/* 두번째: 거시경제 지표 */}
                          <button 
                            onClick={() => setStockSubView("fred")}
                            className="w-full py-2 bg-primary text-primary-foreground font-bold text-[11px] hover:bg-primary/90 transition-colors flex items-center justify-between px-4 rounded-none font-sans select-none"
                          >
                            <span className="flex items-center gap-1.5">
                              <BarChart3 className="w-3.5 h-3.5 text-indigo-300" /> 미국 거시경제 지표 (FRED)
                              <NewDataBadge isNew={macroNewStatus.fred} />
                            </span>
                            <ChevronRight className="w-3.5 h-3.5" />
                          </button>

                          {/* 세번째: 미국 자산시장 거시흐름 */}
                          <button 
                            onClick={() => setStockSubView("compare")}
                            className="w-full py-2 bg-primary text-primary-foreground font-bold text-[11px] hover:bg-primary/90 transition-colors flex items-center justify-between px-4 rounded-none font-sans select-none"
                          >
                            <span className="flex items-center gap-1.5">
                              <TrendingUp className="w-3.5 h-3.5 text-emerald-300 animate-pulse" /> 미국 자산시장 거시흐름
                              <NewDataBadge isNew={macroNewStatus.compare} />
                            </span>
                            <ChevronRight className="w-3.5 h-3.5" />
                          </button>

                          {/* 네번째: 경기선행지수 및 장단기 금리차 */}
                          <button 
                            onClick={() => setStockSubView("lei")}
                            className="w-full py-2 bg-primary text-primary-foreground font-bold text-[11px] hover:bg-primary/90 transition-colors flex items-center justify-between px-4 rounded-none font-sans select-none"
                          >
                            <span className="flex items-center gap-1.5">
                              <Activity className="w-3.5 h-3.5 text-sky-300" /> 경기선행지수 및 장단기 금리차
                              <NewDataBadge isNew={macroNewStatus.lei} />
                            </span>
                            <ChevronRight className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </div>
                    </div>

                    <CnnTechNewsWidget />
                  </div>
                </>
              ) : (
                <>
                  {/* 돌아가기 버튼 */}
                  <div className="md:col-span-2 flex items-center mb-2">
                    <button 
                      onClick={() => setStockSubView("main")}
                      className="flex items-center gap-1.5 text-xs font-bold text-muted-foreground hover:text-foreground transition-colors bg-secondary border border-border px-3 py-1.5 select-none"
                    >
                      <ChevronLeft className="w-4 h-4" /> 미국 주식 메인으로 돌아가기
                    </button>
                  </div>

                  {stockSubView === "minsky" ? (
                    /* 공포 탐욕지수 상세 뷰 */
                    <div className="md:col-span-2 w-full flex flex-col">
                      <MinskyWidget className="h-auto" />
                    </div>
                  ) : stockSubView === "fred" ? (
                    /* 거시경제 지표 상세 뷰 */
                    <div className="md:col-span-2 w-full flex flex-col">
                      <FredWidget />
                    </div>
                  ) : stockSubView === "lei" ? (
                    /* 한·미·일 경기선행지수 비교 및 미국채 장단기 금리차 상세 뷰 */
                    <div className="md:col-span-2 w-full flex flex-col gap-6">
                      <LeiCompareWidget />
                      <YieldSpreadWidget />
                    </div>
                  ) : (
                    /* 미국 자산시장 거시흐름 상세 뷰 */
                    <div className="md:col-span-2 w-full flex flex-col gap-6">
                      <EtfPerformanceWidget />
                      <TechVsNasdaqWidget />
                      <AssetsCompareWidget />
                    </div>
                  )}
                </>
              )}
            </div>
          )}

          {activeTab === 'kr-stock' && (
            <div className="lg:col-span-3 grid grid-cols-1 md:grid-cols-2 gap-6 w-full">
              {/* 미국 국채 10·20·30Y · 기준금리 및 금(Gold) 50년 추이 슬롯 */}
              <div className="md:col-span-2 w-full">
                <TreasuryGoldWidget />
              </div>

              {/* 국내 시장 요약 (KOSPI/KOSDAQ 차트) */}
              <div className="md:col-span-2 w-full">
                <TradingViewKoreaWidget />
              </div>

              {/* 주요 자산 3년 평균가 & BUY Zone 밸류에이션 슬롯 */}
              <div className="md:col-span-2 w-full">
                <AssetsValuationWidget />
              </div>

              {/* 신규 빈 슬롯 1 (접기/펼치기 유지) */}
              <CollapsibleEmptySlot title="신규 슬롯 1" />

              {/* 신규 빈 슬롯 2 (접기/펼치기 유지) */}
              <CollapsibleEmptySlot title="신규 슬롯 2" />

              {/* 구글 실시간 트렌드 */}
              <div className="w-full flex flex-col h-[360px] bg-card border border-border overflow-hidden transition-colors hover:bg-neutral-50/50">
                <div className="flex items-center justify-between bg-secondary/50 px-4 py-2 border-b border-border shrink-0">
                  <span className="text-[11px] font-bold text-muted-foreground tracking-wider flex items-center gap-1">
                    <Flame className="w-3.5 h-3.5 animate-pulse text-primary" /> 구글 실시간 트렌드
                  </span>
                  
                  <div className="flex items-center gap-1">
                    <button
                      onClick={() => setTrendsTab("kr")}
                      className={`px-2 py-0.5 border text-[9px] font-bold transition-all ${
                        trendsTab === "kr"
                          ? "bg-primary text-white border-primary"
                          : "bg-white text-muted-foreground border-border/20 hover:border-border/60"
                      }`}
                    >
                      🇰🇷 한국
                    </button>
                    <button
                      onClick={() => setTrendsTab("us")}
                      className={`px-2 py-0.5 border text-[9px] font-bold transition-all ${
                        trendsTab === "us"
                          ? "bg-primary text-white border-primary"
                          : "bg-white text-muted-foreground border-border/20 hover:border-border/60"
                      }`}
                    >
                      🇺🇸 미국
                    </button>
                  </div>
                </div>

                {/* Content */}
                <div className="flex-1 overflow-y-auto p-3 custom-scrollbar-rose">
                  {(trendsTab === "kr" ? trends : usTrends).length === 0 ? (
                    <div className="flex items-center justify-center h-full text-muted-foreground text-[11px] p-4 font-mono">트렌드 로딩 중...</div>
                  ) : (
                    <div className="flex flex-col gap-1.5">
                      {(trendsTab === "kr" ? trends : usTrends).map((trend, i) => (
                        <a
                          key={i}
                          href={`https://www.google.com/search?q=${encodeURIComponent(trend.title)}`}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="flex justify-between items-center bg-secondary/20 hover:bg-secondary/60 px-3 py-2 border border-border/10 transition-colors"
                        >
                          <span className="font-bold text-foreground text-[11px] line-clamp-1 truncate max-w-[120px] lg:max-w-[160px] font-sans" title={trend.title}>
                            <span className="text-primary mr-1 opacity-80">{i+1}.</span>
                            {trend.title}
                          </span>
                          <span className="text-[9px] font-bold text-white bg-foreground px-1.5 py-0.5 font-mono shrink-0 select-none">
                            {trend.traffic}
                          </span>
                        </a>
                      ))}
                    </div>
                  )}
                </div>
              </div>

              {/* 금융 상품 금리 비교 (최고 금리 상품) */}
              <FinlifeProductsWidget />
            </div>
          )}

          {activeTab === 'news' && (
            <div className="lg:col-span-3 grid grid-cols-1 md:grid-cols-2 gap-6 w-full">
              {/* 1. 프리미어리그 다음 라운드 경기 일정 (국내 시장 요약처럼 크게 상단 배치) */}
              <div className="md:col-span-2 w-full">
                <EplFixturesWidget />
              </div>

              {/* 2. 신규 빈 슬롯 (Slot 1) */}
              <div className="w-full flex flex-col h-[360px] bg-card border border-dashed border-border/80 overflow-hidden transition-colors hover:bg-neutral-50/50">
                <div className="flex items-center justify-between bg-secondary/30 px-4 py-2 border-b border-border/40 shrink-0">
                  <span className="text-[11px] font-bold text-muted-foreground/70 tracking-wider flex items-center gap-1 font-sans">
                    신규 슬롯
                  </span>
                  <span className="text-[9px] font-mono text-muted-foreground/50 border border-border/30 px-1.5 py-0.2">
                    EMPTY
                  </span>
                </div>
                <div className="flex-1 flex flex-col items-center justify-center p-6 text-center select-none">
                  <div className="w-10 h-10 rounded-full bg-secondary/40 flex items-center justify-center text-muted-foreground/50 mb-2.5 border border-dashed border-border/60">
                    <Plus className="w-5 h-5 text-muted-foreground/60" />
                  </div>
                  <span className="text-[12px] font-bold text-muted-foreground/80 font-sans">
                    신규 위젯 준비중
                  </span>
                  <span className="text-[10px] text-muted-foreground/50 font-mono mt-1">
                    새로운 데이터 및 위젯이 배치될 슬롯입니다.
                  </span>
                </div>
              </div>

              {/* 3. 신규 빈 슬롯 (Slot 2) */}
              <div className="w-full flex flex-col h-[360px] bg-card border border-dashed border-border/80 overflow-hidden transition-colors hover:bg-neutral-50/50">
                <div className="flex items-center justify-between bg-secondary/30 px-4 py-2 border-b border-border/40 shrink-0">
                  <span className="text-[11px] font-bold text-muted-foreground/70 tracking-wider flex items-center gap-1 font-sans">
                    신규 슬롯
                  </span>
                  <span className="text-[9px] font-mono text-muted-foreground/50 border border-border/30 px-1.5 py-0.2">
                    EMPTY
                  </span>
                </div>
                <div className="flex-1 flex flex-col items-center justify-center p-6 text-center select-none">
                  <div className="w-10 h-10 rounded-full bg-secondary/40 flex items-center justify-center text-muted-foreground/50 mb-2.5 border border-dashed border-border/60">
                    <Plus className="w-5 h-5 text-muted-foreground/60" />
                  </div>
                  <span className="text-[12px] font-bold text-muted-foreground/80 font-sans">
                    신규 위젯 준비중
                  </span>
                  <span className="text-[10px] text-muted-foreground/50 font-mono mt-1">
                    새로운 데이터 및 위젯이 배치될 슬롯입니다.
                  </span>
                </div>
              </div>
            </div>
          )}
        </div>
      )}
      <style jsx>{`
        .custom-scrollbar::-webkit-scrollbar,
        .custom-scrollbar-emerald::-webkit-scrollbar,
        .custom-scrollbar-cyan::-webkit-scrollbar,
        .custom-scrollbar-rose::-webkit-scrollbar,
        .custom-scrollbar-amber::-webkit-scrollbar {
          width: 4px;
        }
        .custom-scrollbar::-webkit-scrollbar-track,
        .custom-scrollbar-emerald::-webkit-scrollbar-track,
        .custom-scrollbar-cyan::-webkit-scrollbar-track,
        .custom-scrollbar-rose::-webkit-scrollbar-track,
        .custom-scrollbar-amber::-webkit-scrollbar-track {
          background: rgba(0, 0, 0, 0.02);
          border-radius: 0px;
        }
        .custom-scrollbar::-webkit-scrollbar-thumb,
        .custom-scrollbar-emerald::-webkit-scrollbar-thumb,
        .custom-scrollbar-cyan::-webkit-scrollbar-thumb,
        .custom-scrollbar-rose::-webkit-scrollbar-thumb,
        .custom-scrollbar-amber::-webkit-scrollbar-thumb {
          background: rgba(17, 17, 17, 0.25);
          border-radius: 0px;
        }
        .custom-scrollbar::-webkit-scrollbar-thumb:hover,
        .custom-scrollbar-emerald::-webkit-scrollbar-thumb:hover,
        .custom-scrollbar-cyan::-webkit-scrollbar-thumb:hover,
        .custom-scrollbar-rose::-webkit-scrollbar-thumb:hover,
        .custom-scrollbar-amber::-webkit-scrollbar-thumb:hover {
          background: rgba(17, 17, 17, 0.5);
        }
      `}</style>
    </div>
  )
}
