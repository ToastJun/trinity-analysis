import { NextRequest, NextResponse } from "next/server";
import { db, schema } from "@/lib/db";
import { eq, desc } from "drizzle-orm";

export async function GET(request: NextRequest) {
  const stockCode = request.nextUrl.searchParams.get("stock_code");

  try {
    if (stockCode) {
      const changes = await db
        .select()
        .from(schema.stateChanges)
        .where(eq(schema.stateChanges.stockCode, stockCode))
        .orderBy(desc(schema.stateChanges.changeDate));

      return NextResponse.json({ success: true, data: changes });
    }

    const changes = await db
      .select()
      .from(schema.stateChanges)
      .orderBy(desc(schema.stateChanges.changeDate))
      .limit(100);

    return NextResponse.json({ success: true, data: changes });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Unknown error";
    return NextResponse.json({ success: false, error: message }, { status: 500 });
  }
}
