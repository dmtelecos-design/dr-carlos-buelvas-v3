import { NextResponse } from "next/server";
import { getCalendarSyncStatus } from "@/lib/google-calendar";

export async function GET() {
  const status = await getCalendarSyncStatus();
  return NextResponse.json(status);
}
