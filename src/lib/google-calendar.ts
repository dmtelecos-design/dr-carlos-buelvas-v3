import { google } from "googleapis";
import { createWhatsAppUrl } from "@/lib/clinic-config";
import {
  addAppointment,
  findServiceByIdOrName,
  getAppointmentsByDate,
  upsertLead,
} from "@/lib/clinic-store";
import type { Appointment, AvailabilityResult, TimeSlot } from "@/types/clinic";

const TIMEZONE = "America/Bogota" as const;

export function isGoogleCalendarConfigured(): boolean {
  const email = process.env.GOOGLE_CLIENT_EMAIL?.trim();
  const key = process.env.GOOGLE_PRIVATE_KEY?.trim();
  const calendarId = process.env.GOOGLE_CALENDAR_ID?.trim();
  return Boolean(email && key && calendarId);
}

function getCalendarClient() {
  const email = process.env.GOOGLE_CLIENT_EMAIL!.trim();
  const privateKey = process.env.GOOGLE_PRIVATE_KEY!.replace(/\\n/g, "\n").trim();

  const auth = new google.auth.JWT({
    email,
    key: privateKey,
    scopes: ["https://www.googleapis.com/auth/calendar"],
  });

  return google.calendar({ version: "v3", auth });
}

function getBogotaNowParts(): { date: string; minutesFromMidnight: number } {
  const now = new Date();
  const dateFmt = new Intl.DateTimeFormat("en-CA", {
    timeZone: TIMEZONE,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  });
  const timeFmt = new Intl.DateTimeFormat("en-GB", {
    timeZone: TIMEZONE,
    hour: "2-digit",
    minute: "2-digit",
    hour12: false,
  });

  const date = dateFmt.format(now);
  const [hh, mm] = timeFmt.format(now).split(":").map(Number);
  return { date, minutesFromMidnight: hh * 60 + mm };
}

function getDayOfWeekBogota(dateStr: string): number {
  const [y, m, d] = dateStr.split("-").map(Number);
  // Usar mediodía UTC-5 para evitar desfases de día
  const dt = new Date(Date.UTC(y, m - 1, d, 17, 0, 0));
  return dt.getUTCDay(); // 0=Dom, 1=Lun, ..., 6=Sab
}

function minutesToHHMM(totalMinutes: number): string {
  const h = Math.floor(totalMinutes / 60);
  const m = totalMinutes % 60;
  return `${String(h).padStart(2, "0")}:${String(m).padStart(2, "0")}`;
}

function hhmmToMinutes(hhmm: string): number {
  const [h, m] = hhmm.split(":").map(Number);
  return h * 60 + m;
}

function format12Hour(hhmm: string): string {
  const [h, m] = hhmm.split(":").map(Number);
  const suffix = h >= 12 ? "PM" : "AM";
  const h12 = h % 12 === 0 ? 12 : h % 12;
  return `${h12}:${String(m).padStart(2, "0")} ${suffix}`;
}

function isValidDateString(date: string): boolean {
  return /^\d{4}-\d{2}-\d{2}$/.test(date);
}

interface BusyInterval {
  startMs: number;
  endMs: number;
}

function toBogotaMs(dateStr: string, hhmm: string): number {
  return new Date(`${dateStr}T${hhmm}:00-05:00`).getTime();
}

export async function checkAvailability(
  date: string,
  durationMinutes = 45
): Promise<AvailabilityResult> {
  const duration = Math.min(60, Math.max(20, Number(durationMinutes) || 45));

  if (!isValidDateString(date)) {
    return {
      date,
      timezone: TIMEZONE,
      isOpen: false,
      reason: "Formato de fecha inválido. Usa YYYY-MM-DD.",
      durationMinutes: duration,
      slots: [],
      mode: isGoogleCalendarConfigured() ? "google-calendar" : "simulation",
    };
  }

  const bogotaNow = getBogotaNowParts();
  if (date < bogotaNow.date) {
    return {
      date,
      timezone: TIMEZONE,
      isOpen: false,
      reason: "No es posible agendar citas en fechas pasadas.",
      durationMinutes: duration,
      slots: [],
      mode: isGoogleCalendarConfigured() ? "google-calendar" : "simulation",
    };
  }

  const dow = getDayOfWeekBogota(date);
  if (dow === 0) {
    return {
      date,
      timezone: TIMEZONE,
      isOpen: false,
      reason:
        "Los domingos el consultorio solo atiende urgencias VIP con cita previa por WhatsApp. Horario regular: Lunes a Viernes 8:00 AM – 6:00 PM y Sábados 8:00 AM – 1:00 PM.",
      durationMinutes: duration,
      slots: [],
      mode: isGoogleCalendarConfigured() ? "google-calendar" : "simulation",
    };
  }

  const openMinutes = 8 * 60; // 08:00 AM
  const closeMinutes = dow === 6 ? 13 * 60 : 18 * 60; // Sab 1:00 PM, Lun-Vie 6:00 PM

  const busyIntervals: BusyInterval[] = [];
  let mode: "google-calendar" | "simulation" = "simulation";

  // 1. Citas ya registradas en el almacenamiento local/clínico
  const localAppointments = getAppointmentsByDate(date);
  for (const apt of localAppointments) {
    const startMs = toBogotaMs(apt.date, apt.time);
    const endMs = startMs + apt.durationMinutes * 60000;
    busyIntervals.push({ startMs, endMs });
  }

  // 2. Consulta real a Google Calendar si está configurado
  if (isGoogleCalendarConfigured()) {
    try {
      const calendar = getCalendarClient();
      const calendarId = process.env.GOOGLE_CALENDAR_ID!.trim();
      const fb = await calendar.freebusy.query({
        requestBody: {
          timeMin: `${date}T00:00:00-05:00`,
          timeMax: `${date}T23:59:59-05:00`,
          timeZone: TIMEZONE,
          items: [{ id: calendarId }],
        },
      });
      const busy = fb.data.calendars?.[calendarId]?.busy || [];
      for (const item of busy) {
        if (item.start && item.end) {
          busyIntervals.push({
            startMs: new Date(item.start).getTime(),
            endMs: new Date(item.end).getTime(),
          });
        }
      }
      mode = "google-calendar";
    } catch (error) {
      console.warn(
        "[GoogleCalendar] Error consultando disponibilidad; activando Modo Simulación Realista:",
        error instanceof Error ? error.message : error
      );
      mode = "simulation";
    }
  }

  const slots: TimeSlot[] = [];
  for (
    let startMin = openMinutes;
    startMin + duration <= closeMinutes;
    startMin += 30
  ) {
    // Si es hoy en Bogotá, omitir horas pasadas (+30 min de margen)
    if (date === bogotaNow.date && startMin <= bogotaNow.minutesFromMidnight + 30) {
      continue;
    }

    const hhmm = minutesToHHMM(startMin);
    const slotStartMs = toBogotaMs(date, hhmm);
    const slotEndMs = slotStartMs + duration * 60000;

    const overlaps = busyIntervals.some(
      (b) => slotStartMs < b.endMs && slotEndMs > b.startMs
    );

    slots.push({
      time: hhmm,
      label: format12Hour(hhmm),
      available: !overlaps,
    });
  }

  return {
    date,
    timezone: TIMEZONE,
    isOpen: true,
    durationMinutes: duration,
    slots,
    mode,
  };
}

export interface CreateAppointmentParams {
  patientName: string;
  phone: string;
  email: string;
  treatment: string;
  date: string; // YYYY-MM-DD
  time: string; // HH:mm
  durationMinutes?: number;
  notes?: string;
}

export interface CreateAppointmentResult {
  success: boolean;
  message: string;
  appointment?: Appointment;
  whatsappConfirmUrl?: string;
  mode: "google-calendar" | "simulation";
}

export async function createAppointmentWithCalendar(
  params: CreateAppointmentParams
): Promise<CreateAppointmentResult> {
  const matchedService = findServiceByIdOrName(params.treatment);
  const serviceName = matchedService?.name || params.treatment;
  const serviceId = matchedService?.id || "consulta-general";
  const duration = Math.min(
    60,
    Math.max(
      20,
      Number(params.durationMinutes) || matchedService?.durationMinutes || 45
    )
  );

  // Normalizar hora HH:mm
  const normalizedTime = params.time.trim().slice(0, 5);
  if (!isValidDateString(params.date) || !/^\d{2}:\d{2}$/.test(normalizedTime)) {
    return {
      success: false,
      message: "Fecha u hora inválida. Usa formato YYYY-MM-DD y HH:mm (ej: 10:30).",
      mode: isGoogleCalendarConfigured() ? "google-calendar" : "simulation",
    };
  }

  const availability = await checkAvailability(params.date, duration);
  if (!availability.isOpen) {
    return {
      success: false,
      message: availability.reason || "El consultorio está cerrado en esa fecha.",
      mode: availability.mode,
    };
  }

  const slot = availability.slots.find((s) => s.time === normalizedTime);
  if (slot && !slot.available) {
    return {
      success: false,
      message: `El horario ${format12Hour(normalizedTime)} del ${params.date} ya se encuentra ocupado. Por favor elige otro espacio disponible.`,
      mode: availability.mode,
    };
  }

  const startMin = hhmmToMinutes(normalizedTime);
  const endMin = startMin + duration;
  const dow = getDayOfWeekBogota(params.date);
  const closeMinutes = dow === 6 ? 13 * 60 : 18 * 60;
  if (startMin < 8 * 60 || endMin > closeMinutes) {
    return {
      success: false,
      message:
        "La hora solicitada está fuera del horario clínico (Lun–Vie 8:00 AM–6:00 PM, Sáb 8:00 AM–1:00 PM).",
      mode: availability.mode,
    };
  }

  const startIso = `${params.date}T${normalizedTime}:00-05:00`;
  const endIso = `${params.date}T${minutesToHHMM(endMin)}:00-05:00`;
  const eventTitle = `[Cita Web] - ${serviceName} - ${params.patientName}`;
  const description = [
    `Paciente: ${params.patientName}`,
    `Teléfono / WhatsApp: ${params.phone}`,
    `Correo: ${params.email}`,
    `Tratamiento: ${serviceName}`,
    `Duración estimada: ${duration} minutos`,
    `Motivo / Notas: ${params.notes || "Valoración odontológica solicitada por Recepcionista IA"}`,
    `Canal: Plataforma Web Dr. Carlos Buelvas v3.0`,
  ].join("\n");

  let googleEventId: string | undefined;
  let mode: "google-calendar" | "simulation" = "simulation";

  if (isGoogleCalendarConfigured()) {
    try {
      const calendar = getCalendarClient();
      const calendarId = process.env.GOOGLE_CALENDAR_ID!.trim();
      const created = await calendar.events.insert({
        calendarId,
        requestBody: {
          summary: eventTitle,
          description,
          location:
            "Cra. 51B # 82-254, Medical Center Altos de Riomar / Consultorio 402, Barranquilla",
          start: { dateTime: startIso, timeZone: TIMEZONE },
          end: { dateTime: endIso, timeZone: TIMEZONE },
        },
      });
      googleEventId = created.data.id || undefined;
      mode = "google-calendar";
    } catch (error) {
      console.warn(
        "[GoogleCalendar] No se pudo insertar el evento; guardando en Modo Simulación Realista:",
        error instanceof Error ? error.message : error
      );
      mode = "simulation";
    }
  } else {
    console.info(
      `[Modo Simulación Realista] Cita creada localmente: ${eventTitle} (${startIso})`
    );
  }

  const savedAppointment = addAppointment({
    patientName: params.patientName,
    phone: params.phone,
    email: params.email,
    serviceId,
    serviceName,
    date: params.date,
    time: normalizedTime,
    durationMinutes: duration,
    status: "Confirmada",
    notes: params.notes || "Agendada mediante Recepcionista IA",
    source: "Chatbot IA",
    googleEventId,
    mode,
  });

  upsertLead({
    name: params.patientName,
    phone: params.phone,
    email: params.email,
    treatment: serviceName,
    preferredDate: `${params.date} ${normalizedTime}`,
    notes: params.notes || "Cita confirmada desde Chatbot IA",
    source: "Chatbot IA",
    status: "Agendado",
  });

  const waMessage =
    `Hola Dr. Carlos Buelvas, acabo de agendar mi cita desde la web:\n\n` +
    `• Paciente: ${params.patientName}\n` +
    `• Tratamiento: ${serviceName}\n` +
    `• Fecha: ${params.date}\n` +
    `• Hora: ${format12Hour(normalizedTime)} (Hora Colombia)\n` +
    `• Teléfono: ${params.phone}\n` +
    `• Correo: ${params.email}\n\n` +
    `¡Quedo atento a su confirmación en el consultorio de Altos de Riomar!`;

  const whatsappConfirmUrl = createWhatsAppUrl(waMessage);

  return {
    success: true,
    message:
      mode === "google-calendar"
        ? "Cita agendada y sincronizada en tiempo real con Google Calendar."
        : "Cita agendada en Modo Simulación Realista (Agenda Local Activa).",
    appointment: savedAppointment,
    whatsappConfirmUrl,
    mode,
  };
}

export async function getCalendarSyncStatus() {
  const configured = isGoogleCalendarConfigured();
  return {
    configured,
    mode: configured ? ("google-calendar" as const) : ("simulation" as const),
    timezone: TIMEZONE,
    label: configured
      ? "Agenda Digital Activa • Sincronizada con Google Calendar"
      : "Agenda Digital Activa • Sincronizada",
    detail: configured
      ? "Conexión en tiempo real con Google Calendar API"
      : "Modo Simulación Realista (Agenda Local Activa)",
  };
}
