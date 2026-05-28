"use client";

import { useEffect, useState } from "react";

interface TradeRow {
  id: string;
  stockCode: string;
  stockName: string;
  tradeDate: string;
  direction: string;
  price: number;
  quantity: number;
  amount: number;
  note: string | null;
}

interface Position {
  stockCode: string;
  stockName: string;
  totalQuantity: number;
  avgCost: number;
  realizedPnl: number;
  tradeCount: number;
  winCount: number;
}

export default function PortfolioPage() {
  const [trades, setTrades] = useState<TradeRow[]>([]);
  const [positions, setPositions] = useState<Position[]>([]);
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState({
    stock_code: "",
    stock_name: "",
    trade_date: new Date().toISOString().slice(0, 10),
    direction: "buy",
    price: "",
    quantity: "",
    note: "",
  });

  useEffect(() => {
    fetchTrades();
  }, []);

  async function fetchTrades() {
    const res = await fetch("/api/trades");
    const json = await res.json();
    setTrades(json.data || []);
    setPositions(json.positions || []);
  }

  async function submitTrade() {
    const res = await fetch("/api/trades", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        ...form,
        price: parseFloat(form.price),
        quantity: parseInt(form.quantity),
      }),
    });
    const json = await res.json();
    if (json.success) {
      setShowForm(false);
      setForm({ stock_code: "", stock_name: "", trade_date: new Date().toISOString().slice(0, 10), direction: "buy", price: "", quantity: "", note: "" });
      fetchTrades();
    }
  }

  const totalPnl = positions.reduce((sum, p) => sum + p.realizedPnl, 0);
  const totalTrades = positions.reduce((sum, p) => sum + p.tradeCount, 0);
  const sellTrades = trades.filter((t) => t.direction === "sell").length;
  const winTrades = positions.reduce((sum, p) => sum + p.winCount, 0);
  const winRate = sellTrades > 0 ? Math.round((winTrades / sellTrades) * 100) : 0;
  const holdingPositions = positions.filter((p) => p.totalQuantity > 0);

  return (
    <div>
      <div className="flex items-start justify-between mb-8">
        <div>
          <h2 className="text-xl font-semibold text-stone-900 tracking-tight">持仓跟踪</h2>
          <p className="text-sm text-stone-500 mt-1">记录交易、追踪盈亏</p>
        </div>
        <button
          onClick={() => setShowForm(!showForm)}
          className={`px-4 py-2 text-sm font-medium rounded-lg transition-all ${
            showForm
              ? "bg-stone-100 text-stone-600 hover:bg-stone-200"
              : "bg-stone-900 text-white hover:bg-stone-800"
          }`}
        >
          {showForm ? "取消" : "+ 添加交易"}
        </button>
      </div>

      {showForm && (
        <div className="rounded-xl bg-white p-5 mb-6" style={{ boxShadow: "var(--card-shadow)" }}>
          <h3 className="text-sm font-medium text-stone-800 mb-4">新增交易记录</h3>
          <div className="grid grid-cols-2 lg:grid-cols-3 gap-3 mb-4">
            <div>
              <label className="text-[11px] text-stone-400 uppercase tracking-wider">股票代码</label>
              <input type="text" placeholder="600519" value={form.stock_code} onChange={(e) => setForm({ ...form, stock_code: e.target.value })} className="w-full mt-1 px-3 py-2 border border-stone-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-amber-500/20 focus:border-amber-500" />
            </div>
            <div>
              <label className="text-[11px] text-stone-400 uppercase tracking-wider">股票名称</label>
              <input type="text" placeholder="贵州茅台" value={form.stock_name} onChange={(e) => setForm({ ...form, stock_name: e.target.value })} className="w-full mt-1 px-3 py-2 border border-stone-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-amber-500/20 focus:border-amber-500" />
            </div>
            <div>
              <label className="text-[11px] text-stone-400 uppercase tracking-wider">交易日期</label>
              <input type="date" value={form.trade_date} onChange={(e) => setForm({ ...form, trade_date: e.target.value })} className="w-full mt-1 px-3 py-2 border border-stone-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-amber-500/20 focus:border-amber-500" />
            </div>
            <div>
              <label className="text-[11px] text-stone-400 uppercase tracking-wider">方向</label>
              <div className="flex gap-2 mt-1">
                <button
                  onClick={() => setForm({ ...form, direction: "buy" })}
                  className={`flex-1 py-2 rounded-lg text-sm font-medium border transition-all ${
                    form.direction === "buy"
                      ? "bg-red-50 text-red-700 border-red-200"
                      : "border-stone-200 text-stone-400 hover:border-stone-300"
                  }`}
                >
                  买入
                </button>
                <button
                  onClick={() => setForm({ ...form, direction: "sell" })}
                  className={`flex-1 py-2 rounded-lg text-sm font-medium border transition-all ${
                    form.direction === "sell"
                      ? "bg-emerald-50 text-emerald-700 border-emerald-200"
                      : "border-stone-200 text-stone-400 hover:border-stone-300"
                  }`}
                >
                  卖出
                </button>
              </div>
            </div>
            <div>
              <label className="text-[11px] text-stone-400 uppercase tracking-wider">价格</label>
              <input type="number" step="0.01" placeholder="0.00" value={form.price} onChange={(e) => setForm({ ...form, price: e.target.value })} className="w-full mt-1 px-3 py-2 border border-stone-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-amber-500/20 focus:border-amber-500" />
            </div>
            <div>
              <label className="text-[11px] text-stone-400 uppercase tracking-wider">数量</label>
              <input type="number" placeholder="100" value={form.quantity} onChange={(e) => setForm({ ...form, quantity: e.target.value })} className="w-full mt-1 px-3 py-2 border border-stone-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-amber-500/20 focus:border-amber-500" />
            </div>
          </div>
          <div className="mb-4">
            <label className="text-[11px] text-stone-400 uppercase tracking-wider">备注</label>
            <input type="text" placeholder="可选" value={form.note} onChange={(e) => setForm({ ...form, note: e.target.value })} className="w-full mt-1 px-3 py-2 border border-stone-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-amber-500/20 focus:border-amber-500" />
          </div>
          <button onClick={submitTrade} className="px-5 py-2.5 bg-stone-900 text-white text-sm font-medium rounded-lg hover:bg-stone-800 transition-colors">
            提交交易
          </button>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-4 mb-8">
        <div className="rounded-xl bg-white p-5 card-hover" style={{ boxShadow: "var(--card-shadow)" }}>
          <p className="text-xs font-medium text-stone-400 uppercase tracking-wider">持仓股票</p>
          <p className="text-2xl font-semibold text-stone-900 mt-2 tabular-nums">{holdingPositions.length}</p>
        </div>
        <div className="rounded-xl bg-white p-5 card-hover" style={{ boxShadow: "var(--card-shadow)" }}>
          <p className="text-xs font-medium text-stone-400 uppercase tracking-wider">已实现盈亏</p>
          <p className={`text-2xl font-semibold mt-2 tabular-nums ${totalPnl >= 0 ? "text-red-600" : "text-emerald-600"}`}>
            {totalPnl >= 0 ? "+" : ""}{totalPnl.toFixed(2)}
          </p>
        </div>
        <div className="rounded-xl bg-white p-5 card-hover" style={{ boxShadow: "var(--card-shadow)" }}>
          <p className="text-xs font-medium text-stone-400 uppercase tracking-wider">胜率</p>
          <div className="flex items-baseline gap-2 mt-2">
            <span className="text-2xl font-semibold text-stone-900 tabular-nums">{winRate}%</span>
            {winRate >= 50 && <span className="w-1.5 h-1.5 rounded-full bg-emerald-400" />}
          </div>
        </div>
        <div className="rounded-xl bg-white p-5 card-hover" style={{ boxShadow: "var(--card-shadow)" }}>
          <p className="text-xs font-medium text-stone-400 uppercase tracking-wider">总交易</p>
          <p className="text-2xl font-semibold text-stone-900 mt-2 tabular-nums">{totalTrades}</p>
        </div>
      </div>

      {holdingPositions.length > 0 && (
        <div className="rounded-xl bg-white p-5 mb-6" style={{ boxShadow: "var(--card-shadow)" }}>
          <h3 className="text-xs font-medium text-stone-400 uppercase tracking-wider mb-4">当前持仓</h3>
          <div className="space-y-1">
            {holdingPositions.map((p) => (
              <div key={p.stockCode} className="flex items-center justify-between py-3 px-3 -mx-3 rounded-lg hover:bg-stone-50 transition-colors">
                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 rounded-lg bg-stone-100 flex items-center justify-center">
                    <span className="text-xs font-medium text-stone-600">{p.stockName.slice(0, 1)}</span>
                  </div>
                  <div>
                    <span className="text-sm font-medium text-stone-800">{p.stockName}</span>
                    <span className="text-xs text-stone-400 ml-2">{p.stockCode}</span>
                  </div>
                </div>
                <div className="flex items-center gap-6">
                  <div className="text-right">
                    <p className="text-sm font-medium text-stone-800 tabular-nums">{p.totalQuantity} 股</p>
                    <p className="text-[11px] text-stone-400">成本 ¥{p.avgCost.toFixed(2)}</p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      <div className="rounded-xl bg-white overflow-hidden" style={{ boxShadow: "var(--card-shadow)" }}>
        <div className="px-5 py-4 border-b border-stone-100">
          <h3 className="text-xs font-medium text-stone-400 uppercase tracking-wider">交易记录</h3>
        </div>
        {trades.length === 0 ? (
          <div className="p-12 text-center">
            <p className="text-sm text-stone-400">暂无交易记录</p>
          </div>
        ) : (
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-stone-100">
                <th className="text-left px-5 py-3 text-xs font-medium text-stone-400 uppercase tracking-wider">日期</th>
                <th className="text-left px-5 py-3 text-xs font-medium text-stone-400 uppercase tracking-wider">股票</th>
                <th className="text-left px-5 py-3 text-xs font-medium text-stone-400 uppercase tracking-wider">方向</th>
                <th className="text-left px-5 py-3 text-xs font-medium text-stone-400 uppercase tracking-wider">价格</th>
                <th className="text-left px-5 py-3 text-xs font-medium text-stone-400 uppercase tracking-wider">数量</th>
                <th className="text-left px-5 py-3 text-xs font-medium text-stone-400 uppercase tracking-wider">金额</th>
                <th className="text-left px-5 py-3 text-xs font-medium text-stone-400 uppercase tracking-wider">备注</th>
              </tr>
            </thead>
            <tbody>
              {trades.map((t) => (
                <tr key={t.id} className="border-b border-stone-50 hover:bg-stone-50/50">
                  <td className="px-5 py-3 text-stone-500 tabular-nums">{t.tradeDate}</td>
                  <td className="px-5 py-3">
                    <span className="font-medium text-stone-800">{t.stockName}</span>
                    <span className="text-stone-400 ml-1.5 text-xs">{t.stockCode}</span>
                  </td>
                  <td className="px-5 py-3">
                    <span className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[11px] font-medium ${
                      t.direction === "buy" ? "bg-red-50 text-red-700" : "bg-emerald-50 text-emerald-700"
                    }`}>
                      {t.direction === "buy" ? "买入" : "卖出"}
                    </span>
                  </td>
                  <td className="px-5 py-3 text-stone-600 tabular-nums">¥{t.price}</td>
                  <td className="px-5 py-3 text-stone-600 tabular-nums">{t.quantity}</td>
                  <td className="px-5 py-3 text-stone-600 tabular-nums">¥{t.amount.toFixed(2)}</td>
                  <td className="px-5 py-3 text-stone-400 text-xs">{t.note || "—"}</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
}
