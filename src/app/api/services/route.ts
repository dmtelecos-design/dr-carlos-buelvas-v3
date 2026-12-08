import { NextResponse } from "next/server";
import { isAdminAuthenticated } from "@/lib/admin-auth";
import { getServices, updateService } from "@/lib/clinic-store";

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const includeInactive = searchParams.get("all") === "1";

  if (includeInactive) {
    const authed = await isAdminAuthenticated();
    if (!authed) {
      return NextResponse.json({ error: "No autorizado" }, { status: 401 });
    }
  }

  return NextResponse.json({
    services: getServices(includeInactive),
  });
}

export async function PATCH(request: Request) {
  const authed = await isAdminAuthenticated();
  if (!authed) {
    return NextResponse.json({ error: "No autorizado" }, { status: 401 });
  }

  try {
    const body = await request.json();
    const { id, priceCop, priceLabel, durationMinutes, isPromo, promoLabel, active } =
      body as {
        id?: string;
        priceCop?: number;
        priceLabel?: string;
        durationMinutes?: number;
        isPromo?: boolean;
        promoLabel?: string;
        active?: boolean;
      };

    if (!id) {
      return NextResponse.json(
        { error: "Falta el id del servicio" },
        { status: 400 }
      );
    }

    const updated = updateService(id, {
      ...(priceCop !== undefined ? { priceCop: Number(priceCop) } : {}),
      ...(priceLabel !== undefined ? { priceLabel } : {}),
      ...(durationMinutes !== undefined
        ? {
            durationMinutes: Number(durationMinutes),
            durationLabel: `Valoración ${Math.min(60, Math.max(20, Number(durationMinutes)))} min`,
          }
        : {}),
      ...(isPromo !== undefined ? { isPromo: Boolean(isPromo) } : {}),
      ...(promoLabel !== undefined ? { promoLabel } : {}),
      ...(active !== undefined ? { active: Boolean(active) } : {}),
    });

    if (!updated) {
      return NextResponse.json(
        { error: "Servicio no encontrado" },
        { status: 404 }
      );
    }

    return NextResponse.json({ service: updated });
  } catch {
    return NextResponse.json(
      { error: "Error actualizando servicio" },
      { status: 400 }
    );
  }
}
