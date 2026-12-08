import { NextResponse } from "next/server";
import { isAdminAuthenticated } from "@/lib/admin-auth";
import { getLeads, updateLead, upsertLead } from "@/lib/clinic-store";

export async function GET() {
  const authed = await isAdminAuthenticated();
  if (!authed) {
    return NextResponse.json({ error: "No autorizado" }, { status: 401 });
  }

  return NextResponse.json({ leads: getLeads() });
}

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { name, phone, email, treatment, preferredDate, notes, source } =
      body as {
        name?: string;
        phone?: string;
        email?: string;
        treatment?: string;
        preferredDate?: string;
        notes?: string;
        source?: "Chatbot IA" | "Calculador 3D" | "Formulario Web";
      };

    if (!name || !phone) {
      return NextResponse.json(
        { error: "Nombre y teléfono son obligatorios" },
        { status: 400 }
      );
    }

    const lead = upsertLead({
      name: name.trim(),
      phone: phone.trim(),
      email: (email || "").trim(),
      treatment: treatment || "Valoración General",
      preferredDate,
      notes: notes || "",
      source: source || "Formulario Web",
      status: "Nuevo",
    });

    return NextResponse.json({ lead }, { status: 201 });
  } catch {
    return NextResponse.json(
      { error: "Error registrando lead" },
      { status: 400 }
    );
  }
}

export async function PATCH(request: Request) {
  const authed = await isAdminAuthenticated();
  if (!authed) {
    return NextResponse.json({ error: "No autorizado" }, { status: 401 });
  }

  try {
    const body = await request.json();
    const { id, notes, status } = body as {
      id?: string;
      notes?: string;
      status?: "Nuevo" | "Agendado" | "En Seguimiento";
    };

    if (!id) {
      return NextResponse.json({ error: "Falta id del lead" }, { status: 400 });
    }

    const updated = updateLead(id, {
      ...(notes !== undefined ? { notes } : {}),
      ...(status !== undefined ? { status } : {}),
    });

    if (!updated) {
      return NextResponse.json(
        { error: "Lead no encontrado" },
        { status: 404 }
      );
    }

    return NextResponse.json({ lead: updated });
  } catch {
    return NextResponse.json(
      { error: "Error actualizando lead" },
      { status: 400 }
    );
  }
}
