"use client";

import { useEffect, useState } from "react";
import Link from "next/link";

interface DashboardData {
  stockCount: number;
  monthAnalysisCount: number;
  accuracy: number;
  totalPnl: number;
  recentRecords: Array<{
    id: string;
    stockName: string;
    stockCode: string;
    analysisDate: string;
    dailyState: string;
    conclusionOperation: string;
  }>;
  stockPool: Array<{
    stockCode: string;
    stockName: string;
    dailyState: string;
    lastDate: string;
  }>;
}

const stateStyles: Record<string, { bg: string; text: string; dot: string }> = {
  "极强": { bg: "bg-red-50", text: "text-red-700", dot: "bg-red-500" },
  "强": { bg: "bg-orange-50", text: "text-orange-700", dot: "bg-orange-500" },
  "中偏强": { bg: "bg-amber-50", text: "text-amber-700", dot: "bg-amber-500" },
  "中偏弱": { bg: "bg-blue-50", text: "text-blue-700", dot: "bg-blue-500" },
  "弱": { bg: "bg-indigo-50", text: "text-indigo-700", dot: "bg-indigo-500" },
  "极弱": { bg: "bg-purple-50", text: "text-purple-700", dot: "bg-purple-500" },
};

export default function DashboardPage() {
  const [data, setData] = useState<DashboardData | null>(null);

  useEffect(() => {
    fetch("/api/dashboard")
      .then((r) => r.json())
      .then((json) => setData(json.data));
  }, []);

  if (!data) {
    return (
      <div className="flex items-center gap-2 text-stone-400 text-sm py-12">
        <div className="w-4 h-4 border-2 border-stone-300 border-t-amber-500 rounded-full animate-spin" />
        加载中...
      </div>
    );
  }

  return (
    <div>
      <div className="mb-8">
        <h2 className="text-xl font-semibold text-stone-900 tracking-tight">复盘仪表盘</h2>
        <p className="text-sm text-stone-500 mt-1">系统概览与近期动态</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-10">
        <StatCard
          title="关注股票"
          value={String(data.stockCount)}
          unit="只"
          icon={<StockIcon />}
        />
        <StatCard
          title="本月分析"
          value={String(data.monthAnalysisCount)}
          unit="次"
          icon={<AnalysisIcon />}
        />
        <StatCard
          title="预判准确率"
          value={String(data.accuracy)}
          unit="%"
          icon={<AccuracyIcon />}
          highlight={data.accuracy >= 60}
        />
        <StatCard
          title="已实现盈亏"
          value={data.totalPnl >= 0 ? `+${data.totalPnl}` : String(data.totalPnl)}
          unit="元"
          icon={<PnlIcon />}
          valueColor={data.totalPnl >= 0 ? "text-red-600" : "text-emerald-600"}
        />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <section className="rounded-xl bg-white p-6" style={{ boxShadow: "var(--card-shadow)" }}>
          <div className="flex items-center justify-between mb-5">
            <h3 className="text-sm font-medium text-stone-800">近期分析</h3>
            <Link href="/records" className="text-xs text-stone-400 hover:text-amber-600 transition-colors">
              查看全部 →
            </Link>
          </div>
          {data.recentRecords.length === 0 ? (
            <EmptyState text="暂无分析记录" />
          ) : (
            <div className="space-y-1">
              {data.recentRecords.map((r) => {
                const style = stateStyles[r.dailyState] || { bg: "bg-stone-50", text: "text-stone-600", dot: "bg-stone-400" };
                return (
                  <Link
                    key={r.id}
                    href={`/records/${r.id}`}
                    className="flex items-center justify-between py-2.5 px-3 -mx-3 rounded-lg hover:bg-stone-50 transition-colors group"
                  >
                    <div className="flex items-center gap-3">
                      <div className={`w-2 h-2 rounded-full ${style.dot}`} />
                      <div>
                        <span className="text-sm font-medium text-stone-800 group-hover:text-stone-900">{r.stockName}</span>
                        <span className="text-xs text-stone-400 ml-2">{r.analysisDate}</span>
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      <span className={`px-2 py-0.5 rounded-md text-[11px] font-medium ${style.bg} ${style.text}`}>
                        {r.dailyState}
                      </span>
                      <span className="text-xs text-stone-400">{r.conclusionOperation}</span>
                    </div>
                  </Link>
                );
              })}
            </div>
          )}
        </section>

        <section className="rounded-xl bg-white p-6" style={{ boxShadow: "var(--card-shadow)" }}>
          <div className="flex items-center justify-between mb-5">
            <h3 className="text-sm font-medium text-stone-800">股票池状态</h3>
            <Link href="/stocks" className="text-xs text-stone-400 hover:text-amber-600 transition-colors">
              时间线 →
            </Link>
          </div>
          {data.stockPool.length === 0 ? (
            <EmptyState text="暂无关注股票" />
          ) : (
            <div className="space-y-1">
              {data.stockPool.map((s) => {
                const style = stateStyles[s.dailyState] || { bg: "bg-stone-50", text: "text-stone-600", dot: "bg-stone-400" };
                return (
                  <div
                    key={s.stockCode}
                    className="flex items-center justify-between py-2.5 px-3 -mx-3 rounded-lg"
                  >
                    <div className="flex items-center gap-3">
                      <div className={`w-2 h-2 rounded-full ${style.dot}`} />
                      <div>
                        <span className="text-sm font-medium text-stone-800">{s.stockName}</span>
                        <span className="text-xs text-stone-400 ml-2">{s.stockCode}</span>
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      <span className={`px-2 py-0.5 rounded-md text-[11px] font-medium ${style.bg} ${style.text}`}>
                        {s.dailyState}
                      </span>
                      <span className="text-[11px] text-stone-400">{s.lastDate}</span>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </section>
      </div>
    </div>
  );
}

function StatCard({ title, value, unit, icon, valueColor, highlight }: {
  title: string;
  value: string;
  unit: string;
  icon: React.ReactNode;
  valueColor?: string;
  highlight?: boolean;
}) {
  return (
    <div className="rounded-xl bg-white p-5 card-hover" style={{ boxShadow: "var(--card-shadow)" }}>
      <div className="flex items-start justify-between">
        <p className="text-xs font-medium text-stone-500 uppercase tracking-wide">{title}</p>
        <div className="text-stone-300">{icon}</div>
      </div>
      <div className="mt-3 flex items-baseline gap-1">
        <span className={`text-2xl font-semibold tabular-nums ${valueColor || "text-stone-900"}`}>
          {value}
        </span>
        <span className="text-sm text-stone-400">{unit}</span>
        {highlight && <span className="ml-2 w-1.5 h-1.5 rounded-full bg-emerald-400" />}
      </div>
    </div>
  );
}

function EmptyState({ text }: { text: string }) {
  return (
    <div className="py-8 text-center">
      <p className="text-sm text-stone-400">{text}</p>
    </div>
  );
}

function StockIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 18 18" fill="none">
      <path d="M3 13l4-4 3 2 5-6" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

function AnalysisIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 18 18" fill="none">
      <rect x="3" y="3" width="12" height="12" rx="2" stroke="currentColor" strokeWidth="1.5" />
      <path d="M6 9h6M6 12h4" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
    </svg>
  );
}

function AccuracyIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 18 18" fill="none">
      <circle cx="9" cy="9" r="6" stroke="currentColor" strokeWidth="1.5" />
      <circle cx="9" cy="9" r="2.5" stroke="currentColor" strokeWidth="1.5" />
    </svg>
  );
}

function PnlIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 18 18" fill="none">
      <path d="M9 3v12M6 6l3-3 3 3M6 12l3 3 3-3" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}
