import { NextResponse } from "next/server";
import { analyseSecurityEvent } from "../../../lib/sqli-monitor";

export async function POST(request) {
  try {
    const key = request.headers.get("x-ingest-key");

    if (
      !process.env.SQLI_MONITOR_KEY ||
      key !== process.env.SQLI_MONITOR_KEY
    ) {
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