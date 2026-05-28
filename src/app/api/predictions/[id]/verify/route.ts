import { NextRequest, NextResponse } from "next/server";
import { db, schema } from "@/lib/db";
import { eq } from "drizzle-orm";

export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;

  try {
    const body = await request.json();

    await db
      .update(schema.predictions)
      .set({
        actualPriceAfter5d: body.actual_price_after_5d ?? null,
        actualPriceAfter10d: body.actual_price_after_10d ?? null,
        actualPriceAfter20d: body.actual_price_after_20d ?? null,
        verificationResult: body.result,
        verifiedAt: new Date().toISOString(),
      })
      .where(eq(schema.predictions.id, id));

    return NextResponse.json({ success: true, message: "验证结果已更新" });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Unknown error";
    return NextResponse.json({ success: false, error: message }, { status: 500 });
  }
}
