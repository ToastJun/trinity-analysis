import { NextResponse } from "next/server";
import { db, schema } from "@/lib/db";
import { sql, desc, gte } from "drizzle-orm";

export async function GET() {
  try {
    const now = new Date();
    const monthStart = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}-01`;

    const allRecords = await db.select().from(schema.analysisRecords);
    const monthRecords = allRecords.filter((r) => r.analysisDate >= monthStart);

    const stockSet = new Set(allRecords.map((r) => r.stockCode));

    const predictions = await db.select().from(schema.predictions);
    const verified = predictions.filter((p) => p.verificationResult);
    const correct = verified.filter((p) => p.verificationResult === "correct");
    const accuracy = verified.length > 0 ? Math.round((correct.length / verified.length) * 100) : 0;

    const trades = await db.select().from(schema.trades);
    let totalPnl = 0;
    const costMap = new Map<string, { qty: number; cost: number }>();
    const sortedTrades = [...trades].sort((a, b) => a.tradeDate.localeCompare(b.tradeDate));
    for (const t of sortedTrades) {
      if (!costMap.has(t.stockCode)) costMap.set(t.stockCode, { qty: 0, cost: 0 });
      const pos = costMap.get(t.stockCode)!;
      if (t.direction === "buy") {
        pos.cost += t.price * t.quantity;
        pos.qty += t.quantity;
      } else {
        const avgCost = pos.qty > 0 ? pos.cost / pos.qty : 0;
        totalPnl += (t.price - avgCost) * t.quantity;
        pos.qty -= t.quantity;
        pos.cost = avgCost * pos.qty;
      }
    }

    const recentRecords = await db
      .select()
      .from(schema.analysisRecords)
      .orderBy(desc(schema.analysisRecords.analysisDate))
      .limit(5);

    const latestByStock = new Map<string, typeof allRecords[0]>();
    for (const r of allRecords) {
      const existing = latestByStock.get(r.stockCode);
      if (!existing || r.analysisDate > existing.analysisDate) {
        latestByStock.set(r.stockCode, r);
      }
    }

    return NextResponse.json({
      success: true,
      data: {
        stockCount: stockSet.size,
        monthAnalysisCount: monthRecords.length,
        accuracy,
        totalPnl: Math.round(totalPnl * 100) / 100,
        recentRecords: recentRecords.map((r) => ({
          id: r.id,
          stockName: r.stockName,
          stockCode: r.stockCode,
          analysisDate: r.analysisDate,
          dailyState: r.dailyState,
          conclusionOperation: r.conclusionOperation,
        })),
        stockPool: Array.from(latestByStock.values()).map((r) => ({
          stockCode: r.stockCode,
          stockName: r.stockName,
          dailyState: r.dailyState,
          lastDate: r.analysisDate,
        })),
      },
    });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Unknown error";
    return NextResponse.json({ success: false, error: message }, { status: 500 });
  }
}
