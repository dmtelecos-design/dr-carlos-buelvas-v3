import fs from "fs";
import os from "os";
import path from "path";
import { INITIAL_SERVICES } from "@/lib/clinic-config";
import type {
  Appointment,
  AppointmentStatus,
  ClinicDatabase,
  ClinicService,
  PatientLead,
} from "@/types/clinic";

declare global {
  var __DR_BUELVAS_DB__: ClinicDatabase | undefined;
}

function getBogotaDateOffset(daysOffset: number): string {
  const now = new Date();
  const target = new Date(now.getTime() + daysOffset * 86400000);
  const formatter = new Intl.DateTimeFormat("en-CA", {
    timeZone: "America/Bogota",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  });
  return formatter.format(target);
}

function createSeedDatabase(): ClinicDatabase {
  const tomorrow = getBogotaDateOffset(1);
  const inTwoDays = getBogotaDateOffset(2);

  return {
    services: INITIAL_SERVICES.map((s) => ({ ...s })),
    appointments: [
      {
        id: "apt-seed-101",
        patientName: "Valeria Mendoza",
        phone: "+57 315 842 1920",
        email: "valeria.mendoza@ejemplo.com",
        serviceId: "diseno-sonrisa",
        serviceName: "Diseño de Sonrisa en Lentes Cerámicos",
        date: tomorrow,
        time: "09:30",
        durationMinutes: 45,
        status: "Confirmada",
        notes: "Interesada en 8 lentes cerámicos E-Max superiores. Tiene fotos previas.",
        source: "Chatbot IA",
        mode: "simulation",
        createdAt: new Date(Date.now() - 3600 * 1000 * 5).toISOString(),
      },
      {
        id: "apt-seed-102",
        patientName: "Andrés Felipe Castro",
        phone: "+57 301 519 4480",
        email: "andres.castro@ejemplo.com",
        serviceId: "implantes-dentales",
        serviceName: "Implantes Dentales Guiados 3D",
        date: inTwoDays,
        time: "14:30",
        durationMinutes: 60,
        status: "Pendiente",
        notes: "Valoración por pérdida de molar inferior derecho hace 6 meses.",
        source: "Chatbot IA",
        mode: "simulation",
        createdAt: new Date(Date.now() - 3600 * 1000 * 2).toISOString(),
      },
    ],
    leads: [
      {
        id: "lead-seed-201",
        name: "Valeria Mendoza",
        phone: "+57 315 842 1920",
        email: "valeria.mendoza@ejemplo.com",
        treatment: "Diseño de Sonrisa en Lentes Cerámicos",
        preferredDate: `${tomorrow} 09:30`,
        notes: "Capturada por Recepcionista IA. Solicitó diseño natural tono BL3.",
        source: "Chatbot IA",
        status: "Agendado",
        createdAt: new Date(Date.now() - 3600 * 1000 * 5).toISOString(),
      },
      {
        id: "lead-seed-202",
        name: "Andrés Felipe Castro",
        phone: "+57 301 519 4480",
        email: "andres.castro@ejemplo.com",
        treatment: "Implantes Dentales Guiados 3D",
        preferredDate: `${inTwoDays} 14:30`,
        notes: "Requiere tomografía previa o valoración 3D en consultorio.",
        source: "Chatbot IA",
        status: "Agendado",
        createdAt: new Date(Date.now() - 3600 * 1000 * 2).toISOString(),
      },
      {
        id: "lead-seed-203",
        name: "Camila Restrepo",
        phone: "+57 320 911 3345",
        email: "camila.r@ejemplo.com",
        treatment: "Ortodoncia Invisible & Alineadores 3D",
        preferredDate: "Próxima semana en la tarde",
        notes: "Consultó por planes de financiación mensual desde Calculador 3D.",
        source: "Calculador 3D",
        status: "En Seguimiento",
        createdAt: new Date(Date.now() - 3600 * 1000 * 14).toISOString(),
      },
    ],
    inquiries: {
      "Diseño de Sonrisa en Lentes Cerámicos": 14,
      "Ortodoncia Invisible & Alineadores 3D": 9,
      "Implantes Dentales Guiados 3D": 7,
      "Limpieza Profunda & Blanqueamiento Láser": 11,
      "Carillas en Resina de Alta Densidad": 6,
      "Urgencias Odontológicas Prioritarias": 4,
    },
  };
}

function getDbFileCandidates(): string[] {
  return [
    path.join(process.cwd(), "data", "clinic-db.json"),
    path.join(os.tmpdir(), "dr-carlos-buelvas-v3-db.json"),
  ];
}

function loadDatabase(): ClinicDatabase {
  if (globalThis.__DR_BUELVAS_DB__) {
    return globalThis.__DR_BUELVAS_DB__;
  }

  for (const filePath of getDbFileCandidates()) {
    try {
      if (fs.existsSync(filePath)) {
        const raw = fs.readFileSync(filePath, "utf-8");
        const parsed = JSON.parse(raw) as Partial<ClinicDatabase>;
        const db: ClinicDatabase = {
          services:
            Array.isArray(parsed.services) && parsed.services.length > 0
              ? parsed.services
              : INITIAL_SERVICES.map((s) => ({ ...s })),
          appointments: Array.isArray(parsed.appointments)
            ? parsed.appointments
            : [],
          leads: Array.isArray(parsed.leads) ? parsed.leads : [],
          inquiries: parsed.inquiries || {},
        };
        globalThis.__DR_BUELVAS_DB__ = db;
        return db;
      }
    } catch {
      // Try next candidate
    }
  }

  const seeded = createSeedDatabase();
  globalThis.__DR_BUELVAS_DB__ = seeded;
  persistDatabase(seeded);
  return seeded;
}

function persistDatabase(db: ClinicDatabase): void {
  globalThis.__DR_BUELVAS_DB__ = db;
  const serialized = JSON.stringify(db, null, 2);

  for (const filePath of getDbFileCandidates()) {
    try {
      const dir = path.dirname(filePath);
      if (!fs.existsSync(dir)) {
        fs.mkdirSync(dir, { recursive: true });
      }
      fs.writeFileSync(filePath, serialized, "utf-8");
      return;
    } catch {
      // Read-only filesystem fallback to tmpdir / memory
    }
  }
}

export function getServices(includeInactive = false): ClinicService[] {
  const db = loadDatabase();
  return includeInactive
    ? db.services
    : db.services.filter((service) => service.active);
}

export function findServiceByIdOrName(query: string): ClinicService | undefined {
  const db = loadDatabase();
  const normalized = query.toLowerCase().trim();
  return (
    db.services.find((s) => s.id.toLowerCase() === normalized) ||
    db.services.find(
      (s) =>
        s.name.toLowerCase().includes(normalized) ||
        s.shortName.toLowerCase().includes(normalized) ||
        normalized.includes(s.shortName.toLowerCase())
    )
  );
}

export function updateService(
  id: string,
  patch: Partial<
    Pick<
      ClinicService,
      | "priceCop"
      | "priceLabel"
      | "durationMinutes"
      | "durationLabel"
      | "isPromo"
      | "promoLabel"
      | "active"
      | "badge"
    >
  >
): ClinicService | null {
  const db = loadDatabase();
  const idx = db.services.findIndex((s) => s.id === id);
  if (idx === -1) return null;

  const current = db.services[idx];
  const updated: ClinicService = {
    ...current,
    ...patch,
    durationMinutes:
      patch.durationMinutes !== undefined
        ? Math.min(60, Math.max(20, Number(patch.durationMinutes)))
        : current.durationMinutes,
  };

  db.services[idx] = updated;
  persistDatabase(db);
  return updated;
}

export function getAppointments(): Appointment[] {
  const db = loadDatabase();
  return [...db.appointments].sort((a, b) => {
    const dtA = `${a.date}T${a.time}`;
    const dtB = `${b.date}T${b.time}`;
    return dtB.localeCompare(dtA);
  });
}

export function getAppointmentsByDate(date: string): Appointment[] {
  const db = loadDatabase();
  return db.appointments.filter((a) => a.date === date);
}

export function addAppointment(
  input: Omit<Appointment, "id" | "createdAt">
): Appointment {
  const db = loadDatabase();
  const appointment: Appointment = {
    ...input,
    id: `apt-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
    createdAt: new Date().toISOString(),
  };
  db.appointments.unshift(appointment);
  db.inquiries[appointment.serviceName] =
    (db.inquiries[appointment.serviceName] || 0) + 1;
  persistDatabase(db);
  return appointment;
}

export function updateAppointmentStatus(
  id: string,
  status: AppointmentStatus
): Appointment | null {
  const db = loadDatabase();
  const idx = db.appointments.findIndex((a) => a.id === id);
  if (idx === -1) return null;
  db.appointments[idx] = { ...db.appointments[idx], status };
  persistDatabase(db);
  return db.appointments[idx];
}

export function getLeads(): PatientLead[] {
  const db = loadDatabase();
  return [...db.leads].sort((a, b) => b.createdAt.localeCompare(a.createdAt));
}

export function upsertLead(
  input: Omit<PatientLead, "id" | "createdAt">
): PatientLead {
  const db = loadDatabase();
  const cleanPhone = input.phone.replace(/\D/g, "");
  const existingIdx = db.leads.findIndex(
    (l) =>
      (cleanPhone && l.phone.replace(/\D/g, "") === cleanPhone) ||
      (input.email && l.email.toLowerCase() === input.email.toLowerCase())
  );

  if (existingIdx !== -1) {
    const existing = db.leads[existingIdx];
    const updated: PatientLead = {
      ...existing,
      name: input.name || existing.name,
      phone: input.phone || existing.phone,
      email: input.email || existing.email,
      treatment: input.treatment || existing.treatment,
      preferredDate: input.preferredDate || existing.preferredDate,
      notes: input.notes
        ? `${existing.notes ? existing.notes + " | " : ""}${input.notes}`
        : existing.notes,
      status: input.status || existing.status,
    };
    db.leads[existingIdx] = updated;
    persistDatabase(db);
    return updated;
  }

  const lead: PatientLead = {
    ...input,
    id: `lead-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
    createdAt: new Date().toISOString(),
  };
  db.leads.unshift(lead);
  persistDatabase(db);
  return lead;
}

export function updateLead(
  id: string,
  patch: Partial<Pick<PatientLead, "notes" | "status">>
): PatientLead | null {
  const db = loadDatabase();
  const idx = db.leads.findIndex((l) => l.id === id);
  if (idx === -1) return null;
  db.leads[idx] = { ...db.leads[idx], ...patch };
  persistDatabase(db);
  return db.leads[idx];
}

export function incrementInquiry(serviceName: string): void {
  if (!serviceName) return;
  const db = loadDatabase();
  db.inquiries[serviceName] = (db.inquiries[serviceName] || 0) + 1;
  persistDatabase(db);
}

export function getAnalytics() {
  const db = loadDatabase();
  const totalAppointments = db.appointments.length;
  const confirmedAppointments = db.appointments.filter(
    (a) => a.status === "Confirmada"
  ).length;
  const pendingAppointments = db.appointments.filter(
    (a) => a.status === "Pendiente"
  ).length;
  const attendedAppointments = db.appointments.filter(
    (a) => a.status === "Atendida"
  ).length;
  const totalLeads = db.leads.length;
  const aiLeads = db.leads.filter((l) => l.source === "Chatbot IA").length;

  const inquiryEntries = Object.entries(db.inquiries)
    .map(([serviceName, count]) => ({ serviceName, count }))
    .sort((a, b) => b.count - a.count);

  const topTreatment =
    inquiryEntries[0]?.serviceName || "Diseño de Sonrisa en Lentes Cerámicos";

  const conversionRate =
    totalLeads > 0
      ? Math.min(100, Math.round((totalAppointments / totalLeads) * 100))
      : 0;

  return {
    totalAppointments,
    confirmedAppointments,
    pendingAppointments,
    attendedAppointments,
    totalLeads,
    aiLeads,
    topTreatment,
    conversionRate,
    inquiryBreakdown: inquiryEntries.slice(0, 6),
    activeServicesCount: db.services.filter((s) => s.active).length,
    promoServicesCount: db.services.filter((s) => s.active && s.isPromo).length,
  };
}
