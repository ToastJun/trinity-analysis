import { NextRequest, NextResponse } from "next/server";
import { db, schema } from "@/lib/db";
import { v4 as uuidv4 } from "uuid";
import type { AnalysisRecord } from "@/types";

export async function POST(request: NextRequest) {
  try {
    const body: AnalysisRecord = await request.json();

    const id = body.id || uuidv4();
    const record = {
      id,
      stockCode: body.stock_code,
      stockName: body.stock_name,
      analysisDate: body.analysis_date,
      priceAtAnalysis: body.price_at_analysis,
      dailyState: body.timeframe.daily.state,
      dailyDif: body.timeframe.daily.dif,
      dailyDea: body.timeframe.daily.dea,
      dailyMacdHist: body.timeframe.daily.macd_hist,
      dailyCross: body.timeframe.daily.cross_signal,
      min60State: body.timeframe["60min"]?.state || null,
      min60Dif: body.timeframe["60min"]?.dif || null,
      min60Dea: body.timeframe["60min"]?.dea || null,
      min60Cross: body.timeframe["60min"]?.cross_signal || null,
      ma55: body.moving_average.ma55,
      ma233: body.moving_average.ma233,
      priceVsMa55: body.moving_average.price_vs_ma55,
      priceVsMa233: body.moving_average.price_vs_ma233,
      maArrangement: body.moving_average.ma_arrangement,
      breakthroughType: body.moving_average.breakthrough_type,
      divergenceNote: body.structure.divergence,
      conclusionOperation: body.conclusion.operation,
      conclusionCertainty: body.conclusion.certainty,
      conclusionResonance: body.conclusion.resonance,
      conclusionSummary: body.conclusion.summary,
      supportLevel: body.conclusion.key_levels.support,
      resistanceLevel: body.conclusion.key_levels.resistance,
      rawJson: JSON.stringify(body),
      tags: JSON.stringify(body.tags || []),
      createdAt: new Date().toISOString(),
    };

    await db.insert(schema.analysisRecords).values(record);

    // Detect state change
    const lastRecord = await db.query.analysisRecords.findFirst({
      where: (r, { eq, and, ne }) =>
        and(eq(r.stockCode, body.stock_code), ne(r.id, id)),
      orderBy: (r, { desc }) => [desc(r.analysisDate)],
    });

    if (lastRecord && lastRecord.dailyState !== body.timeframe.daily.state) {
      await db.insert(schema.stateChanges).values({
        id: uuidv4(),
        stockCode: body.stock_code,
        changeDate: body.analysis_date,
        prevState: lastRecord.dailyState,
        newState: body.timeframe.daily.state,
        dif: body.timeframe.daily.dif,
        dea: body.timeframe.daily.dea,
        price: body.price_at_analysis,
        trigger: body.timeframe.daily.cross_signal || "状态自然演变",
        recordId: id,
        createdAt: new Date().toISOString(),
      });
    }

    return NextResponse.json({ success: true, id, message: "分析记录已同步" });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Unknown error";
    return NextResponse.json({ success: false, error: message }, { status: 500 });
  }
}
