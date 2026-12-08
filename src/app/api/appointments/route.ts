import { NextResponse } from "next/server";
import { isAdminAuthenticated } from "@/lib/admin-auth";
import {
  getAppointments,
  updateAppointmentStatus,
} from "@/lib/clinic-store";
import { getCalendarSyncStatus } from "@/lib/google-calendar";
import type { AppointmentStatus } from "@/types/clinic";

export async function GET() {
  const authed = await isAdminAuthenticated();
  if (!authed) {
    return NextResponse.json({ error: "No autorizado" }, { status: 401 });
  }

  const sync = await getCalendarSyncStatus();
  return NextResponse.json({
    appointments: getAppointments(),
    sync,
  });
}

export async function PATCH(request: Request) {
  const authed = await isAdminAuthenticated();
  if (!authed) {
    return NextResponse.json({ error: "No autorizado" }, { status: 401 });
  }

  try {
    const body = await request.json();
    const { id, status } = body as { id?: string; status?: AppointmentStatus };

    if (
      !id ||
      !status ||
      !["Confirmada", "Pendiente", "Atendida"].includes(status)
    ) {
      return NextResponse.json(
        { error: "ID o estado inválido" },
        { status: 400 }
      );
    }

    const updated = updateAppointmentStatus(id, status);
    if (!updated) {
      return NextResponse.json(
        { error: "Cita no encontrada" },
        { status: 404 }
      );
    }

    return NextResponse.json({ appointment: updated });
  } catch {
    return NextResponse.json(
      { error: "Error actualizando estado de la cita" },
      { status: 400 }
    );
  }
}
