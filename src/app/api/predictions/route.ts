import { NextRequest, NextResponse } from "next/server";
import { db, schema } from "@/lib/db";
import { eq, isNull, isNotNull, sql, desc } from "drizzle-orm";

export async function GET(request: NextRequest) {
  const status = request.nextUrl.searchParams.get("status");

  try {
    let query = db
      .select({
        id: schema.predictions.id,
        recordId: schema.predictions.recordId,
        predictionType: schema.predictions.predictionType,
        predictedPrice: schema.predictions.predictedPrice,
        predictedReason: schema.predictions.predictedReason,
        actualPriceAfter5d: schema.predictions.actualPriceAfter5d,
        actualPriceAfter10d: schema.predictions.actualPriceAfter10d,
        actualPriceAfter20d: schema.predictions.actualPriceAfter20d,
        verificationResult: schema.predictions.verificationResult,
        verifiedAt: schema.predictions.verifiedAt,
        createdAt: schema.predictions.createdAt,
        stockCode: schema.analysisRecords.stockCode,
        stockName: schema.analysisRecords.stockName,
        analysisDate: schema.analysisRecords.analysisDate,
        priceAtAnalysis: schema.analysisRecords.priceAtAnalysis,
      })
      .from(schema.predictions)
      .leftJoin(
        schema.analysisRecords,
        eq(schema.predictions.recordId, schema.analysisRecords.id)
      )
      .orderBy(desc(schema.predictions.createdAt));

    const results = await query;

    let filtered = results;
    if (status === "pending") {
      filtered = results.filter((r) => !r.verificationResult);
    } else if (status === "verified") {
      filtered = results.filter((r) => r.verificationResult);
    }

    const total = results.length;
    const verified = results.filter((r) => r.verificationResult).length;
    const correct = results.filter((r) => r.verificationResult === "correct").length;
    const pending = total - verified;
    const accuracy = verified > 0 ? Math.round((correct / verified) * 100) : 0;

    return NextResponse.json({
      success: true,
      data: filtered,
      stats: { total, verified, correct, pending, accuracy },
    });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Unknown error";
    return NextResponse.json({ success: false, error: message }, { status: 500 });
  }
}
