"use client";

import { useEffect, useState, useRef } from "react";
import * as echarts from "echarts";

interface StockState {
  stockCode: string;
  stockName: string;
  currentState: string;
  lastAnalysisDate: string;
  stateHistory: Array<{
    date: string;
    state: string;
    price: number;
    trigger: string;
  }>;
}

const stateValueMap: Record<string, number> = {
  "极弱": 1, "弱": 2, "中偏弱": 3, "中偏强": 4, "强": 5, "极强": 6,
};

const stateColorMap: Record<string, string> = {
  "极强": "#dc2626", "强": "#ea580c", "中偏强": "#ca8a04",
  "中偏弱": "#2563eb", "弱": "#4f46e5", "极弱": "#7c3aed",
};

export default function StocksPage() {
  const [stocks, setStocks] = useState<StockState[]>([]);

  useEffect(() => {
    fetch("/api/records?page_size=200")
      .then((r) => r.json())
      .then((json) => {
        const grouped = new Map<string, StockState>();
        for (const record of json.data || []) {
          if (!grouped.has(record.stockCode)) {
            grouped.set(record.stockCode, {
              stockCode: record.stockCode,
              stockName: record.stockName,
              currentState: record.dailyState,
              lastAnalysisDate: record.analysisDate,
              stateHistory: [],
            });
          }
          grouped.get(record.stockCode)!.stateHistory.push({
            date: record.analysisDate,
            state: record.dailyState,
            price: record.priceAtAnalysis,
            trigger: record.dailyCross || "",
          });
        }
        setStocks(Array.from(grouped.values()));
      });
  }, []);

  return (
    <div>
      <div className="mb-8">
        <h2 className="text-xl font-semibold text-stone-900 tracking-tight">股票状态时间线</h2>
        <p className="text-sm text-stone-500 mt-1">追踪每只股票的时空状态演变轨迹</p>
      </div>

      {stocks.length === 0 ? (
        <div className="rounded-xl bg-white p-12 text-center" style={{ boxShadow: "var(--card-shadow)" }}>
          <p className="text-sm text-stone-400">暂无数据</p>
          <p className="text-xs text-stone-300 mt-1">同步分析记录后，这里会展示状态变化历史</p>
        </div>
      ) : (
        <div className="space-y-5">
          {stocks.map((stock) => (
            <StockTimeline key={stock.stockCode} stock={stock} />
          ))}
        </div>
      )}

      <div className="mt-8 rounded-xl bg-white p-5" style={{ boxShadow: "var(--card-shadow)" }}>
        <h3 className="text-xs font-medium text-stone-500 uppercase tracking-wider mb-4">状态图例</h3>
        <div className="flex flex-wrap gap-4">
          {Object.entries(stateColorMap).map(([state, color]) => (
            <div key={state} className="flex items-center gap-2">
              <div className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: color }} />
              <span className="text-xs text-stone-600">{state}</span>
              <span className="text-[10px] text-stone-300 tabular-nums">Lv.{stateValueMap[state]}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

function StockTimeline({ stock }: { stock: StockState }) {
  const chartRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!chartRef.current || stock.stateHistory.length === 0) return;

    const chart = echarts.init(chartRef.current);
    const history = stock.stateHistory.slice().reverse();

    const option: echarts.EChartsOption = {
      tooltip: {
        trigger: "axis",
        backgroundColor: "#1c1917",
        borderColor: "#1c1917",
        textStyle: { color: "#fafaf9", fontSize: 12 },
        formatter: (params: unknown) => {
          const p = (params as Array<{ dataIndex: number }>)[0];
          const item = history[p.dataIndex];
          return `<div style="font-size:11px;opacity:0.6">${item.date}</div>
            <div style="margin-top:4px;font-weight:600">${item.state}</div>
            <div style="margin-top:2px;font-size:12px">¥${item.price}</div>
            ${item.trigger ? `<div style="margin-top:2px;font-size:11px;opacity:0.7">${item.trigger}</div>` : ""}`;
        },
      },
      grid: { left: 60, right: 20, top: 12, bottom: 30 },
      xAxis: {
        type: "category",
        data: history.map((h) => h.date),
        axisLabel: { fontSize: 10, color: "#a8a29e", rotate: 0 },
        axisLine: { lineStyle: { color: "#e7e5e4" } },
        axisTick: { show: false },
      },
      yAxis: {
        type: "value",
        min: 0.5,
        max: 6.5,
        interval: 1,
        axisLabel: {
          formatter: (v: number) => {
            const labels: Record<number, string> = { 1: "极弱", 2: "弱", 3: "中偏弱", 4: "中偏强", 5: "强", 6: "极强" };
            return labels[v] || "";
          },
          fontSize: 10,
          color: "#a8a29e",
        },
        splitLine: { lineStyle: { color: "#f5f5f4", type: "dashed" } },
        axisLine: { show: false },
        axisTick: { show: false },
      },
      series: [
        {
          type: "line",
          data: history.map((h) => ({
            value: stateValueMap[h.state] || 3,
            itemStyle: { color: stateColorMap[h.state] || "#9ca3af" },
          })),
          smooth: 0.3,
          lineStyle: { width: 2, color: "#78716c" },
          symbolSize: 8,
          areaStyle: {
            color: new echarts.graphic.LinearGradient(0, 0, 0, 1, [
              { offset: 0, color: "rgba(217, 119, 6, 0.08)" },
              { offset: 1, color: "rgba(217, 119, 6, 0)" },
            ]),
          },
        },
      ],
    };

    chart.setOption(option);
    const handleResize = () => chart.resize();
    window.addEventListener("resize", handleResize);

    return () => {
      window.removeEventListener("resize", handleResize);
      chart.dispose();
    };
  }, [stock.stateHistory]);

  const stateColor = stateColorMap[stock.currentState] || "#78716c";

  return (
    <div className="rounded-xl bg-white p-5" style={{ boxShadow: "var(--card-shadow)" }}>
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-3">
          <div className="w-1 h-8 rounded-full" style={{ backgroundColor: stateColor }} />
          <div>
            <span className="font-semibold text-stone-900">{stock.stockName}</span>
            <span className="text-stone-400 text-xs ml-2">{stock.stockCode}</span>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <span
            className="px-2.5 py-1 rounded-md text-xs font-medium"
            style={{
              backgroundColor: `${stateColor}10`,
              color: stateColor,
            }}
          >
            {stock.currentState}
          </span>
          <span className="text-[11px] text-stone-400">{stock.lastAnalysisDate}</span>
        </div>
      </div>
      <div ref={chartRef} style={{ width: "100%", height: "180px" }} />
    </div>
  );
}
