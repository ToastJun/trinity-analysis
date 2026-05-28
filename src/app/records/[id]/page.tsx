"use client";

import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import Link from "next/link";

interface RecordDetail {
  id: string;
  stockCode: string;
  stockName: string;
  analysisDate: string;
  priceAtAnalysis: number;
  dailyState: string;
  dailyDif: number;
  dailyDea: number;
  dailyMacdHist: number;
  dailyCross: string;
  min60State: string | null;
  min60Dif: number | null;
  min60Dea: number | null;
  min60Cross: string | null;
  ma55: number;
  ma233: number;
  priceVsMa55: string;
  priceVsMa233: string;
  maArrangement: string;
  breakthroughType: string;
  divergenceNote: string;
  conclusionOperation: string;
  conclusionCertainty: string;
  conclusionResonance: string;
  conclusionSummary: string;
  supportLevel: number;
  resistanceLevel: number;
  tags: string;
}

interface PredictionRow {
  id: string;
  predictionType: string;
  predictedPrice: number;
  predictedReason: string;
  verificationResult: string | null;
  actualPriceAfter5d: number | null;
  actualPriceAfter10d: number | null;
  actualPriceAfter20d: number | null;
}

const stateStyles: Record<string, { bg: string; text: string; border: string }> = {
  "极强": { bg: "bg-red-50", text: "text-red-700", border: "border-red-200" },
  "强": { bg: "bg-orange-50", text: "text-orange-700", border: "border-orange-200" },
  "中偏强": { bg: "bg-amber-50", text: "text-amber-700", border: "border-amber-200" },
  "中偏弱": { bg: "bg-blue-50", text: "text-blue-700", border: "border-blue-200" },
  "弱": { bg: "bg-indigo-50", text: "text-indigo-700", border: "border-indigo-200" },
  "极弱": { bg: "bg-purple-50", text: "text-purple-700", border: "border-purple-200" },
};

export default function RecordDetailPage() {
  const params = useParams();
  const [record, setRecord] = useState<RecordDetail | null>(null);
  const [predictions, setPredictions] = useState<PredictionRow[]>([]);
  const [showPredictForm, setShowPredictForm] = useState(false);
  const [predictType, setPredictType] = useState<"buy_point" | "sell_point">("buy_point");
  const [predictPrice, setPredictPrice] = useState("");
  const [predictReason, setPredictReason] = useState("");

  useEffect(() => {
    fetch(`/api/records/${params.id}`)
      .then((r) => r.json())
      .then((json) => setRecord(json.data));
    fetch(`/api/records/${params.id}/predict`)
      .then((r) => r.json())
      .then((json) => setPredictions(json.data || []));
  }, [params.id]);

  async function submitPrediction() {
    const res = await fetch(`/api/records/${params.id}/predict`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        type: predictType,
        price: parseFloat(predictPrice) || record?.priceAtAnalysis,
        reason: predictReason,
      }),
    });
    const json = await res.json();
    if (json.success) {
      setPredictions((prev) => [
        ...prev,
        {
          id: json.id,
          predictionType: predictType,
          predictedPrice: parseFloat(predictPrice) || record?.priceAtAnalysis || 0,
          predictedReason: predictReason,
          verificationResult: null,
          actualPriceAfter5d: null,
          actualPriceAfter10d: null,
          actualPriceAfter20d: null,
        },
      ]);
      setShowPredictForm(false);
      setPredictPrice("");
      setPredictReason("");
    }
  }

  if (!record) {
    return (
      <div className="flex items-center gap-2 text-stone-400 text-sm py-12">
        <div className="w-4 h-4 border-2 border-stone-300 border-t-amber-500 rounded-full animate-spin" />
        加载中...
      </div>
    );
  }

  const tags: string[] = (() => {
    try { return JSON.parse(record.tags || "[]"); } catch { return []; }
  })();

  const stateStyle = stateStyles[record.dailyState] || { bg: "bg-stone-50", text: "text-stone-600", border: "border-stone-200" };

  return (
    <div>
      <div className="mb-8">
        <Link href="/records" className="text-xs text-stone-400 hover:text-amber-600 transition-colors">
          ← 返回列表
        </Link>
        <div className="flex items-center gap-4 mt-3">
          <h2 className="text-xl font-semibold text-stone-900 tracking-tight">
            {record.stockName}
            <span className="text-stone-400 text-sm font-normal ml-2">{record.stockCode}</span>
          </h2>
          <span className={`px-2.5 py-1 rounded-md text-xs font-medium border ${stateStyle.bg} ${stateStyle.text} ${stateStyle.border}`}>
            {record.dailyState}
          </span>
        </div>
        <div className="flex items-center gap-4 mt-2 text-sm text-stone-500">
          <span>{record.analysisDate}</span>
          <span className="tabular-nums">¥{record.priceAtAnalysis}</span>
          {tags.length > 0 && (
            <div className="flex gap-1.5">
              {tags.map((tag, i) => (
                <span key={i} className="px-2 py-0.5 bg-stone-100 text-stone-500 rounded-md text-[11px]">{tag}</span>
              ))}
            </div>
          )}
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5 mb-8">
        <Section number="1" title="时空状态" subtitle="定方向">
          <div className="flex items-center gap-3 mb-4">
            <span className={`px-3 py-1.5 rounded-lg text-sm font-semibold border ${stateStyle.bg} ${stateStyle.text} ${stateStyle.border}`}>
              {record.dailyState}
            </span>
            <span className="text-xs text-stone-400">日线级别</span>
          </div>
          <div className="space-y-0.5">
            <DataRow label="DIF" value={record.dailyDif?.toFixed(4)} mono />
            <DataRow label="DEA" value={record.dailyDea?.toFixed(4)} mono />
            <DataRow label="MACD柱" value={record.dailyMacdHist?.toFixed(4)} mono color={record.dailyMacdHist > 0 ? "text-red-600" : "text-emerald-600"} />
            <DataRow label="交叉信号" value={record.dailyCross || "无"} />
          </div>
          {record.min60State && (
            <div className="mt-4 pt-4 border-t border-stone-100">
              <div className="flex items-center gap-2 mb-3">
                <span className="text-xs text-stone-400">60分钟级别</span>
                <span className={`px-2 py-0.5 rounded-md text-[11px] font-medium ${stateStyles[record.min60State]?.bg || "bg-stone-50"} ${stateStyles[record.min60State]?.text || "text-stone-600"}`}>
                  {record.min60State}
                </span>
              </div>
              {record.min60Dif != null && <DataRow label="DIF" value={record.min60Dif.toFixed(4)} mono />}
              {record.min60Dea != null && <DataRow label="DEA" value={record.min60Dea.toFixed(4)} mono />}
              {record.min60Cross && <DataRow label="交叉" value={record.min60Cross} />}
            </div>
          )}
        </Section>

        <Section number="2" title="结构/MACD" subtitle="定力度">
          <div className="space-y-0.5">
            <DataRow label="背离情况" value={record.divergenceNote || "未检测"} />
            <DataRow label="交叉信号" value={record.dailyCross || "无"} />
            <DataRow label="DIF位置" value={`零轴${(record.dailyDif || 0) > 0 ? "上方" : "下方"}`} />
            <DataRow label="DEA位置" value={`零轴${(record.dailyDea || 0) > 0 ? "上方" : "下方"}`} />
            <DataRow label="MACD柱" value={`${(record.dailyMacdHist || 0) > 0 ? "红柱" : "绿柱"} (${record.dailyMacdHist?.toFixed(4)})`} color={record.dailyMacdHist > 0 ? "text-red-600" : "text-emerald-600"} />
          </div>
        </Section>

        <Section number="3" title="均线" subtitle="定位置">
          <div className="grid grid-cols-2 gap-4 mb-4">
            <div className="p-3 rounded-lg bg-stone-50">
              <p className="text-[11px] text-stone-400 uppercase">MA55</p>
              <p className="text-lg font-semibold text-stone-800 tabular-nums mt-1">¥{record.ma55?.toFixed(2)}</p>
            </div>
            <div className="p-3 rounded-lg bg-stone-50">
              <p className="text-[11px] text-stone-400 uppercase">MA233</p>
              <p className="text-lg font-semibold text-stone-800 tabular-nums mt-1">¥{record.ma233?.toFixed(2)}</p>
            </div>
          </div>
          <div className="space-y-0.5">
            <DataRow label="价格 vs MA55" value={record.priceVsMa55} />
            <DataRow label="价格 vs MA233" value={record.priceVsMa233} />
            <DataRow label="均线排列" value={record.maArrangement} />
            <DataRow label="突破/跌破" value={record.breakthroughType} />
          </div>
        </Section>

        <Section number="4" title="综合判断" subtitle="定操作" highlight>
          <div className="flex items-center gap-3 mb-4">
            <span className="px-3 py-1.5 rounded-lg bg-stone-900 text-white text-sm font-medium">
              {record.conclusionOperation}
            </span>
            <span className="text-xs text-stone-500">确定性：{record.conclusionCertainty}</span>
          </div>
          <div className="space-y-0.5 mb-4">
            <DataRow label="共振程度" value={record.conclusionResonance} />
            <DataRow label="支撑位" value={`¥${record.supportLevel?.toFixed(2)}`} mono />
            <DataRow label="压力位" value={`¥${record.resistanceLevel?.toFixed(2)}`} mono />
          </div>
          {record.conclusionSummary && (
            <div className="p-3 rounded-lg bg-amber-50/50 border border-amber-100">
              <p className="text-sm text-stone-700 leading-relaxed">{record.conclusionSummary}</p>
            </div>
          )}
        </Section>
      </div>

      <div className="rounded-xl bg-white p-6" style={{ boxShadow: "var(--card-shadow)" }}>
        <div className="flex items-center justify-between mb-5">
          <h3 className="text-sm font-medium text-stone-800">买卖点预判</h3>
          <button
            onClick={() => setShowPredictForm(!showPredictForm)}
            className={`px-3 py-1.5 text-xs font-medium rounded-lg transition-all ${
              showPredictForm
                ? "bg-stone-100 text-stone-600"
                : "bg-stone-900 text-white hover:bg-stone-800"
            }`}
          >
            {showPredictForm ? "取消" : "+ 标注预判"}
          </button>
        </div>

        {showPredictForm && (
          <div className="rounded-lg border border-stone-200 p-4 mb-5 bg-stone-50/50">
            <div className="flex gap-3 mb-3">
              <div className="flex gap-2">
                <button
                  onClick={() => setPredictType("buy_point")}
                  className={`px-3 py-1.5 rounded-lg text-xs font-medium border transition-all ${
                    predictType === "buy_point"
                      ? "bg-emerald-50 text-emerald-700 border-emerald-200"
                      : "border-stone-200 text-stone-400"
                  }`}
                >
                  买点
                </button>
                <button
                  onClick={() => setPredictType("sell_point")}
                  className={`px-3 py-1.5 rounded-lg text-xs font-medium border transition-all ${
                    predictType === "sell_point"
                      ? "bg-red-50 text-red-700 border-red-200"
                      : "border-stone-200 text-stone-400"
                  }`}
                >
                  卖点
                </button>
              </div>
              <input
                type="number"
                step="0.01"
                placeholder={`目标价格 (当前 ${record.priceAtAnalysis})`}
                value={predictPrice}
                onChange={(e) => setPredictPrice(e.target.value)}
                className="flex-1 px-3 py-1.5 border border-stone-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-amber-500/20 focus:border-amber-500"
              />
            </div>
            <textarea
              placeholder="预判理由..."
              value={predictReason}
              onChange={(e) => setPredictReason(e.target.value)}
              className="w-full px-3 py-2 border border-stone-200 rounded-lg text-sm mb-3 focus:outline-none focus:ring-2 focus:ring-amber-500/20 focus:border-amber-500 resize-none"
              rows={2}
            />
            <button
              onClick={submitPrediction}
              className="px-4 py-2 bg-stone-900 text-white text-sm font-medium rounded-lg hover:bg-stone-800 transition-colors"
            >
              提交预判
            </button>
          </div>
        )}

        {predictions.length === 0 ? (
          <p className="text-sm text-stone-400">暂无预判标注</p>
        ) : (
          <div className="space-y-2">
            {predictions.map((p) => (
              <div key={p.id} className="flex items-center justify-between py-3 px-3 -mx-3 rounded-lg hover:bg-stone-50 transition-colors">
                <div className="flex items-center gap-3">
                  <span className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[11px] font-medium ${
                    p.predictionType === "buy_point" ? "bg-emerald-50 text-emerald-700" : "bg-red-50 text-red-700"
                  }`}>
                    {p.predictionType === "buy_point" ? "买点" : "卖点"}
                  </span>
                  <span className="text-sm text-stone-700 tabular-nums">¥{p.predictedPrice}</span>
                  <span className="text-xs text-stone-400 max-w-[200px] truncate">{p.predictedReason}</span>
                </div>
                <div>
                  {p.verificationResult ? (
                    <span className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[11px] font-medium ${
                      p.verificationResult === "correct" ? "bg-emerald-50 text-emerald-700" :
                      p.verificationResult === "wrong" ? "bg-red-50 text-red-700" :
                      "bg-amber-50 text-amber-700"
                    }`}>
                      {p.verificationResult === "correct" ? "✓ 正确" : p.verificationResult === "wrong" ? "✗ 错误" : "部分正确"}
                    </span>
                  ) : (
                    <span className="text-[11px] text-stone-300">待验证</span>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

function Section({ number, title, subtitle, highlight, children }: {
  number: string;
  title: string;
  subtitle: string;
  highlight?: boolean;
  children: React.ReactNode;
}) {
  return (
    <div
      className={`rounded-xl p-5 ${highlight ? "ring-1 ring-amber-200 bg-white" : "bg-white"}`}
      style={{ boxShadow: "var(--card-shadow)" }}
    >
      <div className="flex items-center gap-2 mb-4">
        <span className="w-5 h-5 rounded-md bg-stone-100 flex items-center justify-center text-[11px] font-medium text-stone-500">{number}</span>
        <h3 className="text-sm font-medium text-stone-800">{title}</h3>
        <span className="text-[11px] text-stone-400">{subtitle}</span>
      </div>
      {children}
    </div>
  );
}

function DataRow({ label, value, mono, color, highlight }: {
  label: string;
  value?: string;
  mono?: boolean;
  color?: string;
  highlight?: boolean;
}) {
  return (
    <div className="flex justify-between items-center py-1.5">
      <span className="text-xs text-stone-400">{label}</span>
      <span className={`text-sm ${mono ? "font-mono" : ""} ${color || (highlight ? "font-semibold text-stone-900" : "text-stone-700")}`}>
        {value || "—"}
      </span>
    </div>
  );
}
