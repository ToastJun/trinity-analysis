"use client";

import { useEffect, useState } from "react";
import Link from "next/link";

interface AnalysisRow {
  id: string;
  stockCode: string;
  stockName: string;
  analysisDate: string;
  priceAtAnalysis: number;
  dailyState: string;
  conclusionOperation: string;
  conclusionCertainty: string;
}

const stateStyles: Record<string, { bg: string; text: string }> = {
  "极强": { bg: "bg-red-50", text: "text-red-700" },
  "强": { bg: "bg-orange-50", text: "text-orange-700" },
  "中偏强": { bg: "bg-amber-50", text: "text-amber-700" },
  "中偏弱": { bg: "bg-blue-50", text: "text-blue-700" },
  "弱": { bg: "bg-indigo-50", text: "text-indigo-700" },
  "极弱": { bg: "bg-purple-50", text: "text-purple-700" },
};

const states = ["极强", "强", "中偏强", "中偏弱", "弱", "极弱"];

export default function RecordsPage() {
  const [records, setRecords] = useState<AnalysisRow[]>([]);
  const [stockFilter, setStockFilter] = useState("");
  const [stateFilter, setStateFilter] = useState("");
  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(true);
  const [hasMore, setHasMore] = useState(false);

  const pageSize = 20;

  useEffect(() => {
    setPage(1);
  }, [stockFilter, stateFilter, startDate, endDate]);

  useEffect(() => {
    fetchRecords();
  }, [stockFilter, stateFilter, startDate, endDate, page]);

  async function fetchRecords() {
    setLoading(true);
    const params = new URLSearchParams();
    if (stockFilter) params.set("stock_code", stockFilter);
    if (stateFilter) params.set("state", stateFilter);
    if (startDate) params.set("start_date", startDate);
    if (endDate) params.set("end_date", endDate);
    params.set("page", String(page));
    params.set("page_size", String(pageSize));

    const res = await fetch(`/api/records?${params.toString()}`);
    const json = await res.json();
    const data = json.data || [];
    setRecords(data);
    setHasMore(data.length === pageSize);
    setLoading(false);
  }

  return (
    <div>
      <div className="mb-8">
        <h2 className="text-xl font-semibold text-stone-900 tracking-tight">分析记录</h2>
        <p className="text-sm text-stone-500 mt-1">所有三位一体分析的历史快照</p>
      </div>

      <div className="flex flex-wrap items-center gap-3 mb-6">
        <input
          type="text"
          placeholder="股票代码"
          value={stockFilter}
          onChange={(e) => setStockFilter(e.target.value)}
          className="px-3 py-2 bg-white border border-stone-200 rounded-lg text-sm text-stone-800 placeholder:text-stone-400 focus:outline-none focus:ring-2 focus:ring-amber-500/20 focus:border-amber-500 w-28"
        />
        <div className="flex gap-1 p-1 bg-white border border-stone-200 rounded-lg">
          <button
            onClick={() => setStateFilter("")}
            className={`px-2.5 py-1 rounded-md text-xs font-medium transition-colors ${
              !stateFilter ? "bg-stone-900 text-white" : "text-stone-500 hover:text-stone-700"
            }`}
          >
            全部
          </button>
          {states.map((s) => (
            <button
              key={s}
              onClick={() => setStateFilter(s)}
              className={`px-2.5 py-1 rounded-md text-xs font-medium transition-colors ${
                stateFilter === s ? "bg-stone-900 text-white" : "text-stone-500 hover:text-stone-700"
              }`}
            >
              {s}
            </button>
          ))}
        </div>
        <div className="flex items-center gap-2 ml-auto">
          <input
            type="date"
            value={startDate}
            onChange={(e) => setStartDate(e.target.value)}
            className="px-3 py-2 bg-white border border-stone-200 rounded-lg text-sm text-stone-700 focus:outline-none focus:ring-2 focus:ring-amber-500/20 focus:border-amber-500"
          />
          <span className="text-stone-300">—</span>
          <input
            type="date"
            value={endDate}
            onChange={(e) => setEndDate(e.target.value)}
            className="px-3 py-2 bg-white border border-stone-200 rounded-lg text-sm text-stone-700 focus:outline-none focus:ring-2 focus:ring-amber-500/20 focus:border-amber-500"
          />
        </div>
      </div>

      <div className="rounded-xl bg-white overflow-hidden" style={{ boxShadow: "var(--card-shadow)" }}>
        {loading ? (
          <div className="flex items-center gap-2 p-8 text-stone-400 text-sm">
            <div className="w-4 h-4 border-2 border-stone-300 border-t-amber-500 rounded-full animate-spin" />
            加载中...
          </div>
        ) : records.length === 0 ? (
          <div className="p-12 text-center">
            <p className="text-sm text-stone-400">暂无分析记录</p>
            <p className="text-xs text-stone-300 mt-1">在 Claude Code 中分析股票后说「同步」即可写入</p>
          </div>
        ) : (
          <>
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-stone-100">
                  <th className="text-left px-5 py-3.5 text-xs font-medium text-stone-400 uppercase tracking-wider">日期</th>
                  <th className="text-left px-5 py-3.5 text-xs font-medium text-stone-400 uppercase tracking-wider">股票</th>
                  <th className="text-left px-5 py-3.5 text-xs font-medium text-stone-400 uppercase tracking-wider">价格</th>
                  <th className="text-left px-5 py-3.5 text-xs font-medium text-stone-400 uppercase tracking-wider">日线状态</th>
                  <th className="text-left px-5 py-3.5 text-xs font-medium text-stone-400 uppercase tracking-wider">操作建议</th>
                  <th className="text-left px-5 py-3.5 text-xs font-medium text-stone-400 uppercase tracking-wider">确定性</th>
                  <th className="px-5 py-3.5"></th>
                </tr>
              </thead>
              <tbody>
                {records.map((r) => {
                  const style = stateStyles[r.dailyState] || { bg: "bg-stone-50", text: "text-stone-600" };
                  return (
                    <tr key={r.id} className="border-b border-stone-50 hover:bg-stone-50/50 group">
                      <td className="px-5 py-3.5 text-stone-500 tabular-nums">{r.analysisDate}</td>
                      <td className="px-5 py-3.5">
                        <span className="font-medium text-stone-800">{r.stockName}</span>
                        <span className="text-stone-400 ml-1.5 text-xs">{r.stockCode}</span>
                      </td>
                      <td className="px-5 py-3.5 text-stone-600 tabular-nums">¥{r.priceAtAnalysis}</td>
                      <td className="px-5 py-3.5">
                        <span className={`inline-flex items-center px-2 py-0.5 rounded-md text-[11px] font-medium ${style.bg} ${style.text}`}>
                          {r.dailyState}
                        </span>
                      </td>
                      <td className="px-5 py-3.5 text-stone-600">{r.conclusionOperation}</td>
                      <td className="px-5 py-3.5">
                        <CertaintyDots level={r.conclusionCertainty} />
                      </td>
                      <td className="px-5 py-3.5">
                        <Link
                          href={`/records/${r.id}`}
                          className="text-xs text-stone-400 hover:text-amber-600 opacity-0 group-hover:opacity-100 transition-all"
                        >
                          详情 →
                        </Link>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
            <div className="flex items-center justify-between px-5 py-3 border-t border-stone-100">
              <button
                onClick={() => setPage((p) => Math.max(1, p - 1))}
                disabled={page === 1}
                className="px-3 py-1.5 text-xs font-medium text-stone-600 rounded-md hover:bg-stone-100 disabled:opacity-30 disabled:hover:bg-transparent transition-colors"
              >
                ← 上一页
              </button>
              <span className="text-xs text-stone-400 tabular-nums">第 {page} 页</span>
              <button
                onClick={() => setPage((p) => p + 1)}
                disabled={!hasMore}
                className="px-3 py-1.5 text-xs font-medium text-stone-600 rounded-md hover:bg-stone-100 disabled:opacity-30 disabled:hover:bg-transparent transition-colors"
              >
                下一页 →
              </button>
            </div>
          </>
        )}
      </div>
    </div>
  );
}

function CertaintyDots({ level }: { level: string }) {
  const map: Record<string, number> = { "高": 3, "中高": 3, "中": 2, "中低": 1, "低": 1 };
  const filled = map[level] || 2;
  return (
    <div className="flex items-center gap-1" title={level}>
      {[1, 2, 3].map((i) => (
        <div
          key={i}
          className={`w-1.5 h-1.5 rounded-full ${i <= filled ? "bg-amber-500" : "bg-stone-200"}`}
        />
      ))}
      <span className="text-[11px] text-stone-400 ml-1">{level}</span>
    </div>
  );
}
