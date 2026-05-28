import { NextRequest, NextResponse } from "next/server";
import { db, schema } from "@/lib/db";
import { eq, desc, and, gte, lte, like } from "drizzle-orm";

export async function GET(request: NextRequest) {
  const searchParams = request.nextUrl.searchParams;
  const stockCode = searchParams.get("stock_code");
  const state = searchParams.get("state");
  const startDate = searchParams.get("start_date");
  const endDate = searchParams.get("end_date");
  const page = parseInt(searchParams.get("page") || "1");
  const pageSize = parseInt(searchParams.get("page_size") || "20");

  try {
    const conditions = [];
    if (stockCode) conditions.push(eq(schema.analysisRecords.stockCode, stockCode));
    if (state) conditions.push(eq(schema.analysisRecords.dailyState, state));
    if (startDate) conditions.push(gte(schema.analysisRecords.analysisDate, startDate));
    if (endDate) conditions.push(lte(schema.analysisRecords.analysisDate, endDate));

    const where = conditions.length > 0 ? and(...conditions) : undefined;

    const records = await db
      .select()
      .from(schema.analysisRecords)
      .where(where)
      .orderBy(desc(schema.analysisRecords.analysisDate))
      .limit(pageSize)
      .offset((page - 1) * pageSize);

    return NextResponse.json({ success: true, data: records, page, pageSize });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Unknown error";
    return NextResponse.json({ success: false, error: message }, { status: 500 });
  }
}
