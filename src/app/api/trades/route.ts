import { NextRequest, NextResponse } from "next/server";
import { db, schema } from "@/lib/db";
import { eq, desc, and } from "drizzle-orm";
import { v4 as uuidv4 } from "uuid";

export async function GET(request: NextRequest) {
  const stockCode = request.nextUrl.searchParams.get("stock_code");

  try {
    const conditions = [];
    if (stockCode) conditions.push(eq(schema.trades.stockCode, stockCode));

    const where = conditions.length > 0 ? and(...conditions) : undefined;

    const trades = await db
      .select()
      .from(schema.trades)
      .where(where)
      .orderBy(desc(schema.trades.tradeDate));

    const positions = computePositions(trades);

    return NextResponse.json({ success: true, data: trades, positions });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Unknown error";
    return NextResponse.json({ success: false, error: message }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();

    const trade = {
      id: uuidv4(),
      stockCode: body.stock_code,
      stockName: body.stock_name,
      tradeDate: body.trade_date,
      direction: body.direction,
      price: body.price,
      quantity: body.quantity,
      amount: body.price * body.quantity,
      relatedRecordId: body.related_record_id || null,
      note: body.note || null,
      createdAt: new Date().toISOString(),
    };

    await db.insert(schema.trades).values(trade);

    return NextResponse.json({ success: true, id: trade.id, message: "交易记录已添加" });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Unknown error";
    return NextResponse.json({ success: false, error: message }, { status: 500 });
  }
}

interface TradeRow {
  stockCode: string;
  stockName: string;
  direction: string;
  price: number;
  quantity: number;
  amount: number | null;
}

interface Position {
  stockCode: string;
  stockName: string;
  totalQuantity: number;
  avgCost: number;
  totalCost: number;
  realizedPnl: number;
  tradeCount: number;
  winCount: number;
}

function computePositions(trades: TradeRow[]): Position[] {
  const map = new Map<string, Position>();

  const sorted = [...trades].reverse();

  for (const t of sorted) {
    if (!map.has(t.stockCode)) {
      map.set(t.stockCode, {
        stockCode: t.stockCode,
        stockName: t.stockName,
        totalQuantity: 0,
        avgCost: 0,
        totalCost: 0,
        realizedPnl: 0,
        tradeCount: 0,
        winCount: 0,
      });
    }

    const pos = map.get(t.stockCode)!;
    pos.tradeCount++;

    if (t.direction === "buy") {
      pos.totalCost += t.price * t.quantity;
      pos.totalQuantity += t.quantity;
      pos.avgCost = pos.totalQuantity > 0 ? pos.totalCost / pos.totalQuantity : 0;
    } else if (t.direction === "sell") {
      const pnl = (t.price - pos.avgCost) * t.quantity;
      pos.realizedPnl += pnl;
      if (pnl > 0) pos.winCount++;
      pos.totalQuantity -= t.quantity;
      pos.totalCost = pos.avgCost * pos.totalQuantity;
    }
  }

  return Array.from(map.values());
}
