import { NextResponse } from "next/server";
import { isAdminAuthenticated } from "@/lib/admin-auth";
import { getAnalytics } from "@/lib/clinic-store";
import { getCalendarSyncStatus } from "@/lib/google-calendar";

export async function GET() {
  const authed = await isAdminAuthenticated();
  if (!authed) {
    return NextResponse.json({ error: "No autorizado" }, { status: 401 });
  }

  const [analytics, sync] = await Promise.all([
    Promise.resolve(getAnalytics()),
    getCalendarSyncStatus(),
  ]);

  return NextResponse.json({ analytics, sync });
}
