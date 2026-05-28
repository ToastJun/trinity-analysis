import { NextRequest, NextResponse } from "next/server";
import { db, schema } from "@/lib/db";
import { eq } from "drizzle-orm";
import { v4 as uuidv4 } from "uuid";

export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;

  try {
    const record = await db
      .select()
      .from(schema.analysisRecords)
      .where(eq(schema.analysisRecords.id, id))
      .limit(1);

    if (record.length === 0) {
      return NextResponse.json({ success: false, error: "记录不存在" }, { status: 404 });
    }

    const body = await request.json();
    const prediction = {
      id: uuidv4(),
      recordId: id,
      predictionType: body.type,
      predictedPrice: body.price,
      predictedReason: body.reason,
      actualPriceAfter5d: null,
      actualPriceAfter10d: null,
      actualPriceAfter20d: null,
      verificationResult: null,
      verifiedAt: null,
      createdAt: new Date().toISOString(),
    };

    await db.insert(schema.predictions).values(prediction);

    return NextResponse.json({ success: true, id: prediction.id, message: "预判已标注" });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Unknown error";
    return NextResponse.json({ success: false, error: message }, { status: 500 });
  }
}

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;

  try {
    const predictions = await db
      .select()
      .from(schema.predictions)
      .where(eq(schema.predictions.recordId, id));

    return NextResponse.json({ success: true, data: predictions });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Unknown error";
    return NextResponse.json({ success: false, error: message }, { status: 500 });
  }
}
