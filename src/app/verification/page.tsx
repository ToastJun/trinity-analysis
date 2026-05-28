"use client";

import { useEffect, useState } from "react";
import Link from "next/link";

interface PredictionItem {
  id: string;
  recordId: string;
  predictionType: string;
  predictedPrice: number;
  predictedReason: string;
  actualPriceAfter5d: number | null;
  actualPriceAfter10d: number | null;
  actualPriceAfter20d: number | null;
  verificationResult: string | null;
  verifiedAt: string | null;
  createdAt: string;
  stockCode: string;
  stockName: string;
  analysisDate: string;
  priceAtAnalysis: number;
}

interface Stats {
  total: number;
  verified: number;
  correct: number;
  pending: number;
  accuracy: number;
}

export default function VerificationPage() {
  const [predictions, setPredictions] = useState<PredictionItem[]>([]);
  const [stats, setStats] = useState<Stats>({ total: 0, verified: 0, correct: 0, pending: 0, accuracy: 0 });
  const [filter, setFilter] = useState<"all" | "pending" | "verified">("all");
  const [verifyingId, setVerifyingId] = useState<string | null>(null);
  const [verifyResult, setVerifyResult] = useState<"correct" | "wrong" | "partial">("correct");
  const [price5d, setPrice5d] = useState("");
  const [price10d, setPrice10d] = useState("");
  const [price20d, setPrice20d] = useState("");

  useEffect(() => {
    fetchPredictions();
  }, [filter]);

  async function fetchPredictions() {
    const params = filter !== "all" ? `?status=${filter}` : "";
    const res = await fetch(`/api/predictions${params}`);
    const json = await res.json();
    setPredictions(json.data || []);
    setStats(json.stats || { total: 0, verified: 0, correct: 0, pending: 0, accuracy: 0 });
  }

  async function submitVerification(predictionId: string) {
    await fetch(`/api/predictions/${predictionId}/verify`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        result: verifyResult,
        actual_price_after_5d: price5d ? parseFloat(price5d) : null,
        actual_price_after_10d: price10d ? parseFloat(price10d) : null,
        actual_price_after_20d: price20d ? parseFloat(price20d) : null,
      }),
    });
    setVerifyingId(null);
    setPrice5d("");
    setPrice10d("");
    setPrice20d("");
    fetchPredictions();
  }

  return (
    <div>
      <div className="mb-8">
        <h2 className="text-xl font-semibold text-stone-900 tracking-tight">买卖点验证</h2>
        <p className="text-sm text-stone-500 mt-1">回溯预判准确性，持续优化判断力</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-8">
        <MetricCard label="总预判" value={stats.total} />
        <MetricCard label="已验证" value={stats.verified} accent />
        <MetricCard label="正确率" value={`${stats.accuracy}%`} highlight={stats.accuracy >= 60} />
        <MetricCard label="待验证" value={stats.pending} warn={stats.pending > 5} />
      </div>

      <div className="flex items-center gap-1 p-1 bg-white border border-stone-200 rounded-lg w-fit mb-6">
        {([["all", "全部"], ["pending", "待验证"], ["verified", "已验证"]] as const).map(([key, label]) => (
          <button
            key={key}
            onClick={() => setFilter(key)}
            className={`px-4 py-1.5 text-xs font-medium rounded-md transition-colors ${
              filter === key
                ? "bg-stone-900 text-white"
                : "text-stone-500 hover:text-stone-700"
            }`}
          >
            {label}
          </button>
        ))}
      </div>

      <div className="rounded-xl bg-white overflow-hidden" style={{ boxShadow: "var(--card-shadow)" }}>
        {predictions.length === 0 ? (
          <div className="p-12 text-center">
            <p className="text-sm text-stone-400">暂无预判记录</p>
            <p className="text-xs text-stone-300 mt-1">在分析记录详情页中标注买/卖点预判</p>
          </div>
        ) : (
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-stone-100">
                <th className="text-left px-5 py-3.5 text-xs font-medium text-stone-400 uppercase tracking-wider">股票</th>
                <th className="text-left px-5 py-3.5 text-xs font-medium text-stone-400 uppercase tracking-wider">分析日期</th>
                <th className="text-left px-5 py-3.5 text-xs font-medium text-stone-400 uppercase tracking-wider">类型</th>
                <th className="text-left px-5 py-3.5 text-xs font-medium text-stone-400 uppercase tracking-wider">预判价格</th>
                <th className="text-left px-5 py-3.5 text-xs font-medium text-stone-400 uppercase tracking-wider">理由</th>
                <th className="text-left px-5 py-3.5 text-xs font-medium text-stone-400 uppercase tracking-wider">结果</th>
                <th className="px-5 py-3.5"></th>
              </tr>
            </thead>
            <tbody>
              {predictions.map((p) => (
                <tr key={p.id} className="border-b border-stone-50 hover:bg-stone-50/50 group">
                  <td className="px-5 py-3.5">
                    <span className="font-medium text-stone-800">{p.stockName}</span>
                    <span className="text-stone-400 ml-1.5 text-xs">{p.stockCode}</span>
                  </td>
                  <td className="px-5 py-3.5 text-stone-500 tabular-nums">{p.analysisDate}</td>
                  <td className="px-5 py-3.5">
                    <span className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[11px] font-medium ${
                      p.predictionType === "buy_point"
                        ? "bg-emerald-50 text-emerald-700"
                        : "bg-red-50 text-red-700"
                    }`}>
                      <span className="w-1 h-1 rounded-full bg-current" />
                      {p.predictionType === "buy_point" ? "买点" : "卖点"}
                    </span>
                  </td>
                  <td className="px-5 py-3.5 text-stone-600 tabular-nums">¥{p.predictedPrice}</td>
                  <td className="px-5 py-3.5 text-stone-400 text-xs max-w-[180px] truncate">{p.predictedReason}</td>
                  <td className="px-5 py-3.5">
                    {p.verificationResult ? (
                      <ResultBadge result={p.verificationResult} />
                    ) : (
                      <span className="text-xs text-stone-300">—</span>
                    )}
                  </td>
                  <td className="px-5 py-3.5">
                    <div className="flex items-center gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                      {!p.verificationResult && (
                        <button
                          onClick={() => setVerifyingId(verifyingId === p.id ? null : p.id)}
                          className="text-xs text-amber-600 hover:text-amber-700 font-medium"
                        >
                          验证
                        </button>
                      )}
                      <Link href={`/records/${p.recordId}`} className="text-xs text-stone-400 hover:text-stone-600">
                        详情
                      </Link>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>

      {verifyingId && (
        <div className="fixed inset-0 bg-black/40 backdrop-blur-sm flex items-center justify-center z-50" onClick={() => setVerifyingId(null)}>
          <div className="bg-white rounded-2xl p-6 w-[420px] shadow-2xl" onClick={(e) => e.stopPropagation()}>
            <h3 className="text-sm font-semibold text-stone-900 mb-5">验证预判结果</h3>
            <div className="space-y-4">
              <div>
                <label className="text-xs font-medium text-stone-500 uppercase tracking-wider">验证结果</label>
                <div className="flex gap-2 mt-2">
                  {([["correct", "正确", "bg-emerald-50 text-emerald-700 border-emerald-200"], ["partial", "部分正确", "bg-amber-50 text-amber-700 border-amber-200"], ["wrong", "错误", "bg-red-50 text-red-700 border-red-200"]] as const).map(([key, label, cls]) => (
                    <button
                      key={key}
                      onClick={() => setVerifyResult(key)}
                      className={`flex-1 py-2 rounded-lg text-xs font-medium border transition-all ${
                        verifyResult === key ? cls : "border-stone-200 text-stone-400 hover:border-stone-300"
                      }`}
                    >
                      {label}
                    </button>
                  ))}
                </div>
              </div>
              <div className="grid grid-cols-3 gap-3">
                <div>
                  <label className="text-[11px] text-stone-400">5日后价格</label>
                  <input type="number" step="0.01" value={price5d} onChange={(e) => setPrice5d(e.target.value)} className="w-full mt-1 px-3 py-2 border border-stone-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-amber-500/20 focus:border-amber-500" />
                </div>
                <div>
                  <label className="text-[11px] text-stone-400">10日后价格</label>
                  <input type="number" step="0.01" value={price10d} onChange={(e) => setPrice10d(e.target.value)} className="w-full mt-1 px-3 py-2 border border-stone-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-amber-500/20 focus:border-amber-500" />
                </div>
                <div>
                  <label className="text-[11px] text-stone-400">20日后价格</label>
                  <input type="number" step="0.01" value={price20d} onChange={(e) => setPrice20d(e.target.value)} className="w-full mt-1 px-3 py-2 border border-stone-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-amber-500/20 focus:border-amber-500" />
                </div>
              </div>
              <div className="flex gap-2 pt-2">
                <button
                  onClick={() => submitVerification(verifyingId)}
                  className="flex-1 py-2.5 bg-stone-900 text-white text-sm font-medium rounded-lg hover:bg-stone-800 transition-colors"
                >
                  确认验证
                </button>
                <button
                  onClick={() => setVerifyingId(null)}
                  className="px-4 py-2.5 text-sm text-stone-500 rounded-lg hover:bg-stone-100 transition-colors"
                >
                  取消
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

function MetricCard({ label, value, accent, highlight, warn }: {
  label: string;
  value: number | string;
  accent?: boolean;
  highlight?: boolean;
  warn?: boolean;
}) {
  return (
    <div className="rounded-xl bg-white p-5 card-hover" style={{ boxShadow: "var(--card-shadow)" }}>
      <p className="text-xs font-medium text-stone-400 uppercase tracking-wider">{label}</p>
      <div className="mt-2 flex items-baseline gap-2">
        <span className={`text-2xl font-semibold tabular-nums ${
          accent ? "text-stone-900" : warn ? "text-amber-600" : "text-stone-900"
        }`}>
          {value}
        </span>
        {highlight && <span className="w-1.5 h-1.5 rounded-full bg-emerald-400" />}
        {warn && <span className="w-1.5 h-1.5 rounded-full bg-amber-400 animate-pulse" />}
      </div>
    </div>
  );
}

function ResultBadge({ result }: { result: string }) {
  const styles: Record<string, string> = {
    correct: "bg-emerald-50 text-emerald-700",
    wrong: "bg-red-50 text-red-700",
    partial: "bg-amber-50 text-amber-700",
  };
  const labels: Record<string, string> = {
    correct: "正确",
    wrong: "错误",
    partial: "部分正确",
  };
  return (
    <span className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[11px] font-medium ${styles[result] || "bg-stone-50 text-stone-600"}`}>
      {result === "correct" && <span className="text-emerald-500">✓</span>}
      {result === "wrong" && <span className="text-red-500">✗</span>}
      {labels[result] || result}
    </span>
  );
}
