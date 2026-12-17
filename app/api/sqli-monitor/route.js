import { NextResponse } from "next/server";
import { timingSafeEqual } from "crypto";
import { analyseSecurityEvent } from "../../../lib/sqli-monitor";

export const runtime = "nodejs"; // "crypto" use garna Node runtime chahincha

function keyOk(given, expected) {
  if (!given || !expected) return false;
  const a = Buffer.from(given);
  const b = Buffer.from(expected);
  return a.length === b.length && timingSafeEqual(a, b);
}

export async function POST(request) {
  try {
    const key = request.headers.get("x-ingest-key");

    if (!keyOk(key, process.env.SQLI_MONITOR_KEY)) {
      return NextResponse.json(
        { error: "Unauthorized" },
        { status: 401 }
      );
    }

    const event = await request.json();
    const result = analyseSecurityEvent(event);

    return NextResponse.json({
      success: true,
      result
    });
  } catch {
    return NextResponse.json(
      { error: "Invalid security event" },
      { status: 400 }
    );
  }
}