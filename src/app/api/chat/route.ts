import { NextResponse } from "next/server";
import {
  GoogleGenAI,
  Type,
  type Content,
  type FunctionDeclaration,
} from "@google/genai";
import { CLINIC_INFO, createWhatsAppUrl } from "@/lib/clinic-config";
import {
  findServiceByIdOrName,
  getServices,
  incrementInquiry,
  upsertLead,
} from "@/lib/clinic-store";
import {
  checkAvailability,
  createAppointmentWithCalendar,
  isGoogleCalendarConfigured,
} from "@/lib/google-calendar";
import type { Appointment, TimeSlot } from "@/types/clinic";

interface ClientChatMessage {
  role: "user" | "assistant";
  content: string;
}

function getBogotaTodayInfo() {
  const now = new Date();
  const date = new Intl.DateTimeFormat("en-CA", {
    timeZone: "America/Bogota",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(now);
  const weekday = new Intl.DateTimeFormat("es-CO", {
    timeZone: "America/Bogota",
    weekday: "long",
  }).format(now);
  const time = new Intl.DateTimeFormat("es-CO", {
    timeZone: "America/Bogota",
    hour: "2-digit",
    minute: "2-digit",
    hour12: true,
  }).format(now);

  return { date, weekday, time };
}

function addDaysToBogotaDate(baseDate: string, days: number): string {
  const [y, m, d] = baseDate.split("-").map(Number);
  const dt = new Date(Date.UTC(y, m - 1, d + days, 12, 0, 0));
  return dt.toISOString().slice(0, 10);
}

const CHECK_AVAILABILITY_TOOL: FunctionDeclaration = {
  name: "check_availability",
  description:
    "Consulta la disponibilidad real de citas en Google Calendar del Dr. Carlos Buelvas en zona horaria America/Bogota. Horarios: Lunes a Viernes 8:00 AM - 6:00 PM, Sábados 8:00 AM - 1:00 PM.",
  parameters: {
    type: Type.OBJECT,
    properties: {
      date: {
        type: Type.STRING,
        description: "Fecha a consultar en formato YYYY-MM-DD (hora Colombia).",
      },
      durationMinutes: {
        type: Type.INTEGER,
        description:
          "Duración estimada del servicio en minutos (entre 20 y 60 minutos).",
      },
    },
    required: ["date", "durationMinutes"],
  },
};

const CREATE_APPOINTMENT_TOOL: FunctionDeclaration = {
  name: "create_appointment",
  description:
    "Agenda una cita odontológica real en Google Calendar y registra al paciente en el Dashboard Clínico. Usar solo cuando ya se tengan: nombre completo, teléfono/WhatsApp, correo electrónico, tratamiento, fecha y hora disponible confirmada.",
  parameters: {
    type: Type.OBJECT,
    properties: {
      patientName: {
        type: Type.STRING,
        description: "Nombre completo del paciente.",
      },
      phone: {
        type: Type.STRING,
        description: "Número de teléfono o WhatsApp del paciente.",
      },
      email: {
        type: Type.STRING,
        description: "Correo electrónico del paciente.",
      },
      treatment: {
        type: Type.STRING,
        description: "Nombre del tratamiento o motivo de consulta.",
      },
      date: {
        type: Type.STRING,
        description: "Fecha de la cita en formato YYYY-MM-DD.",
      },
      time: {
        type: Type.STRING,
        description: "Hora de inicio en formato 24h HH:mm (ej. 09:30 o 15:00).",
      },
      durationMinutes: {
        type: Type.INTEGER,
        description: "Duración del servicio en minutos (20 a 60).",
      },
      notes: {
        type: Type.STRING,
        description: "Motivo de consulta, síntomas o notas relevantes.",
      },
    },
    required: ["patientName", "phone", "email", "treatment", "date", "time"],
  },
};

function detectTreatmentFromText(text: string): string | undefined {
  const clean = text
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "");

  if (
    clean.includes("dolor") ||
    clean.includes("urgencia") ||
    clean.includes("emergencia") ||
    clean.includes("fractur") ||
    clean.includes("sangr") ||
    clean.includes("inflam")
  ) {
    return "Urgencias Odontológicas Prioritarias";
  }
  if (
    clean.includes("lente") ||
    clean.includes("diseno") ||
    clean.includes("sonrisa") ||
    clean.includes("emax")
  ) {
    return "Diseño de Sonrisa en Lentes Cerámicos";
  }
  if (clean.includes("resina") || clean.includes("carilla")) {
    return "Carillas en Resina de Alta Densidad";
  }
  if (clean.includes("implante") || clean.includes("titanio")) {
    return "Implantes Dentales Guiados 3D";
  }
  if (
    clean.includes("ortodoncia") ||
    clean.includes("alineador") ||
    clean.includes("bracket") ||
    clean.includes("invisalign")
  ) {
    return "Ortodoncia Invisible & Alineadores 3D";
  }
  if (
    clean.includes("limpieza") ||
    clean.includes("profilaxis") ||
    clean.includes("blanqueamiento") ||
    clean.includes("aclaramiento")
  ) {
    return "Limpieza Profunda & Blanqueamiento Láser";
  }
  return undefined;
}

function extractPatientEntities(messages: ClientChatMessage[], treatmentContext?: string) {
  const userTexts = messages
    .filter((m) => m.role === "user")
    .map((m) => m.content);
  const joined = userTexts.join("\n");
  const { date: today } = getBogotaTodayInfo();

  let treatment = treatmentContext || undefined;
  for (const t of userTexts) {
    const found = detectTreatmentFromText(t);
    if (found) treatment = found;
  }

  const emailMatch = joined.match(/[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}/i);
  const email = emailMatch?.[0];

  const phoneMatch = joined.match(/(?:\+?57[\s-]?)?(3\d{2}[\s-]?\d{3}[\s-]?\d{4}|\d{7,12})/);
  const phone = phoneMatch?.[0]?.trim();

  // Intentar extraer nombre si el usuario escribió "me llamo X", "soy X", o línea con nombre propio
  let patientName: string | undefined;
  for (const txt of userTexts) {
    const explicit = txt.match(
      /(?:me llamo|mi nombre es|soy|nombre[:\s]+)\s*([A-Za-zÁÉÍÓÚáéíóúÑñ]+(?:\s+[A-Za-zÁÉÍÓÚáéíóúÑñ]+){1,3})/i
    );
    if (explicit?.[1]) {
      patientName = explicit[1].trim();
      break;
    }
  }
  if (!patientName) {
    // Buscar mensaje corto que parezca nombre completo junto a teléfono/correo o solo 2-4 palabras con letras
    for (const txt of userTexts) {
      const cleaned = txt
        .replace(/[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}/gi, "")
        .replace(/(?:\+?57[\s-]?)?3\d{2}[\s-]?\d{3}[\s-]?\d{4}/g, "")
        .replace(/[,;|-]/g, " ")
        .trim();
      const words = cleaned.split(/\s+/).filter(Boolean);
      const isOnlyLetters =
        words.length >= 2 &&
        words.length <= 4 &&
        words.every((w) => /^[A-Za-zÁÉÍÓÚáéíóúÑñ]{2,}$/.test(w));
      const lower = cleaned.toLowerCase();
      if (
        isOnlyLetters &&
        !lower.includes("lentes") &&
        !lower.includes("implante") &&
        !lower.includes("limpieza") &&
        !lower.includes("ortodoncia") &&
        !lower.includes("urgencia") &&
        !lower.includes("sonrisa") &&
        !lower.includes("manana") &&
        !lower.includes("mañana")
      ) {
        patientName = words
          .map((w) => w.charAt(0).toUpperCase() + w.slice(1).toLowerCase())
          .join(" ");
        break;
      }
    }
  }

  // Fecha YYYY-MM-DD o relativa ("hoy", "mañana", "pasado mañana")
  let date: string | undefined;
  const isoDateMatch = joined.match(/\b(202\d-\d{2}-\d{2})\b/);
  if (isoDateMatch) {
    date = isoDateMatch[1];
  } else {
    const lowerJoined = joined
      .toLowerCase()
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "");
    if (lowerJoined.includes("pasado manana")) {
      date = addDaysToBogotaDate(today, 2);
    } else if (lowerJoined.includes("manana")) {
      date = addDaysToBogotaDate(today, 1);
    } else if (lowerJoined.includes("hoy")) {
      date = today;
    }
  }

  // Hora HH:mm
  let time: string | undefined;
  const timeMatch = joined.match(
    /\b([01]?\d|2[0-3]):([0-5]\d)\s*(am|pm|a\.m\.|p\.m\.)?\b|\b(1[0-2]|[1-9])\s*(am|pm|a\.m\.|p\.m\.)\b/i
  );
  if (timeMatch) {
    if (timeMatch[1] !== undefined && timeMatch[2] !== undefined) {
      let hh = Number(timeMatch[1]);
      const mm = Number(timeMatch[2]);
      const mer = (timeMatch[3] || "").toLowerCase();
      if (mer.includes("p") && hh < 12) hh += 12;
      if (mer.includes("a") && hh === 12) hh = 0;
      time = `${String(hh).padStart(2, "0")}:${String(mm).padStart(2, "0")}`;
    } else if (timeMatch[4] !== undefined) {
      let hh = Number(timeMatch[4]);
      const mer = (timeMatch[5] || "").toLowerCase();
      if (mer.includes("p") && hh < 12) hh += 12;
      if (mer.includes("a") && hh === 12) hh = 0;
      time = `${String(hh).padStart(2, "0")}:00`;
    }
  }

  return { patientName, phone, email, treatment, date, time };
}

async function runSimulatedReceptionist(
  messages: ClientChatMessage[],
  treatmentContext?: string
) {
  const { date: today } = getBogotaTodayInfo();
  const entities = extractPatientEntities(messages, treatmentContext);
  const service = entities.treatment
    ? findServiceByIdOrName(entities.treatment)
    : undefined;
  const duration = service?.durationMinutes || 45;

  if (service) {
    incrementInquiry(service.name);
  }

  // Si tenemos todo para agendar
  if (
    entities.patientName &&
    entities.phone &&
    entities.email &&
    entities.treatment &&
    entities.date &&
    entities.time
  ) {
    const booking = await createAppointmentWithCalendar({
      patientName: entities.patientName,
      phone: entities.phone,
      email: entities.email,
      treatment: service?.name || entities.treatment,
      date: entities.date,
      time: entities.time,
      durationMinutes: duration,
      notes: "Cita agendada mediante Triaje Inteligente",
    });

    if (booking.success && booking.appointment) {
      return {
        reply:
          `¡Excelente, **${entities.patientName}**! Tu cita ha quedado confirmada en nuestra agenda:\n\n` +
          `• **Tratamiento:** ${booking.appointment.serviceName}\n` +
          `• **Fecha:** ${booking.appointment.date}\n` +
          `• **Hora:** ${booking.appointment.time} (Hora Colombia)\n` +
          `• **Sede:** ${CLINIC_INFO.address}\n\n` +
          `Presiona el botón de WhatsApp abajo para recibir tu pase de confirmación inmediata.`,
        bookedAppointment: booking.appointment,
        whatsappConfirmUrl: booking.whatsappConfirmUrl,
        calendarMode: booking.mode,
        aiMode: "simulation" as const,
      };
    }

    // Si el horario estaba ocupado o cerrado, mostrar disponibilidad
    const avail = await checkAvailability(entities.date, duration);
    const openSlots = avail.slots.filter((s) => s.available).slice(0, 6);
    return {
      reply:
        `${booking.message}\n\n` +
        (openSlots.length > 0
          ? `Para el **${entities.date}** tenemos estos espacios disponibles: ${openSlots
              .map((s) => s.label)
              .join(", ")}. ¿Cuál prefieres?`
          : `¿Te gustaría que revisemos disponibilidad para mañana (${addDaysToBogotaDate(
              today,
              1
            )})?`),
      availableSlots: avail.isOpen
        ? { date: avail.date, slots: openSlots }
        : undefined,
      calendarMode: avail.mode,
      aiMode: "simulation" as const,
    };
  }

  // Registrar lead parcial si ya dio nombre y teléfono
  if (entities.patientName && entities.phone) {
    upsertLead({
      name: entities.patientName,
      phone: entities.phone,
      email: entities.email || "",
      treatment: service?.name || entities.treatment || "Valoración Odontológica",
      preferredDate: entities.date,
      notes: "Triaje en curso con Recepcionista IA",
      source: "Chatbot IA",
      status: "Nuevo",
    });
  }

  const targetDate = entities.date || addDaysToBogotaDate(today, 1);
  const avail = await checkAvailability(targetDate, duration);
  const openSlots = avail.slots.filter((s) => s.available).slice(0, 6);

  if (!entities.treatment) {
    return {
      reply:
        "¡Hola! Soy la recepcionista virtual del **Dr. Carlos Buelvas** en Barranquilla. Será un gusto ayudarte.\n\n" +
        "¿Qué tratamiento te interesa consultar hoy? Atendemos **Diseño de Sonrisa (Lentes Cerámicos E-Max)**, **Implantes 3D**, **Ortodoncia Invisible**, **Limpieza Profunda** y **Urgencias Odontológicas**.",
      calendarMode: avail.mode,
      aiMode: "simulation" as const,
    };
  }

  const missing: string[] = [];
  if (!entities.patientName) missing.push("**Nombre completo**");
  if (!entities.phone) missing.push("**Teléfono / WhatsApp**");
  if (!entities.email) missing.push("**Correo electrónico**");

  if (missing.length > 0) {
    const isUrgent = service?.isUrgent;
    return {
      reply:
        (isUrgent
          ? `🚨 Entiendo que necesitas atención prioritaria para **${service?.name}**. Vamos a gestionarte un espacio cuanto antes.\n\n`
          : `Perfecto, te ayudo a agendar tu valoración para **${service?.name || entities.treatment}** (${duration} min).\n\n`) +
        `Para reservar tu espacio en la agenda del Dr. Carlos Buelvas, por favor compárteme: ${missing.join(
          ", "
        )}.` +
        (openSlots.length > 0
          ? `\n\n📅 También puedes elegir un horario disponible para el **${targetDate}** (${openSlots
              .slice(0, 4)
              .map((s) => s.label)
              .join(", ")}).`
          : ""),
      availableSlots:
        openSlots.length > 0
          ? { date: targetDate, slots: openSlots }
          : undefined,
      calendarMode: avail.mode,
      aiMode: "simulation" as const,
    };
  }

  // Tiene datos personales y tratamiento, falta fecha u hora
  return {
    reply:
      `¡Gracias, **${entities.patientName}**! Ya tengo tus datos de contacto.\n\n` +
      (avail.isOpen && openSlots.length > 0
        ? `Para el **${targetDate}** tenemos disponibilidad en **${openSlots
            .map((s) => s.label)
            .join(", ")}**. ¿A qué hora y fecha deseas confirmar tu cita?`
        : avail.reason ||
          "¿Para qué fecha y hora (Lun–Vie 8:00 AM–6:00 PM o Sáb 8:00 AM–1:00 PM) te gustaría agendar?"),
    availableSlots:
      avail.isOpen && openSlots.length > 0
        ? { date: targetDate, slots: openSlots }
        : undefined,
    calendarMode: avail.mode,
    aiMode: "simulation" as const,
  };
}

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as {
      messages?: ClientChatMessage[];
      treatmentContext?: string;
    };

    const messages = Array.isArray(body.messages) ? body.messages : [];
    const treatmentContext = body.treatmentContext?.trim();
    const calendarConfigured = isGoogleCalendarConfigured();

    if (messages.length === 0) {
      return NextResponse.json(
        { error: "Se requiere al menos un mensaje" },
        { status: 400 }
      );
    }

    const lastUserMessage = [...messages]
      .reverse()
      .find((m) => m.role === "user")?.content;
    if (lastUserMessage) {
      const detected = detectTreatmentFromText(lastUserMessage);
      if (detected) incrementInquiry(detected);
    }

    const geminiKey = process.env.GEMINI_API_KEY?.trim();

    if (!geminiKey) {
      const fallback = await runSimulatedReceptionist(messages, treatmentContext);
      return NextResponse.json({
        ...fallback,
        notice: calendarConfigured
          ? "Recepcionista IA en Modo Local (agrega GEMINI_API_KEY para activar Gemini)"
          : "Modo Simulación Realista · Agenda Local Activa",
      });
    }

    // Ejecución real con Google Gemini (@google/genai) + Function Calling
    const { date: today, weekday, time: currentTime } = getBogotaTodayInfo();
    const servicesList = getServices()
      .map(
        (s) =>
          `- ${s.name} (ID: ${s.id}, duración: ${s.durationMinutes} min, precio: ${s.priceLabel}${
            s.isPromo && s.promoLabel ? `, PROMO: ${s.promoLabel}` : ""
          })`
      )
      .join("\n");

    const systemInstruction = `Eres la recepcionista oficial y asistente de triaje odontológico del consultorio boutique del **Dr. Carlos Buelvas** en Barranquilla, Colombia (${CLINIC_INFO.address}).
Fecha y hora actual en Colombia (America/Bogota): ${weekday} ${today}, ${currentTime}.

CATÁLOGO DE SERVICIOS ACTUALIZADO:
${servicesList}

HORARIO DE ATENCIÓN OFICIAL (America/Bogota):
- Lunes a Viernes: 8:00 AM a 6:00 PM
- Sábados: 8:00 AM a 1:00 PM
- Domingos: Cerrado (solo urgencias VIP por WhatsApp ${CLINIC_INFO.whatsappFormatted})

REGLAS DE TRIAJE Y AGENDAMIENTO:
1. Saluda cordialmente en español colombiano profesional y cálido, identificando el tratamiento o urgencia del paciente.${
      treatmentContext
        ? `\n   CONTEXTO INICIAL DEL PACIENTE: El paciente hizo clic desde el tratamiento "${treatmentContext}". Confírmale brevemente los beneficios y guíalo para agendar su valoración.`
        : ""
    }
2. Si el paciente manifiesta dolor agudo, fractura o urgencia dental, prioriza su atención y usa el servicio "Urgencias Odontológicas Prioritarias" (30 min).
3. Antes de llamar a \`create_appointment\`, debes recopilar obligatoriamente:
   - Nombre completo
   - Teléfono / WhatsApp
   - Correo electrónico
   - Tratamiento de interés
   - Fecha y hora deseada
4. Usa SIEMPRE \`check_availability\` antes de confirmar un horario cuando el paciente proponga una fecha o pregunte por disponibilidad.
5. Cuando tengas todos los datos y el horario esté disponible, llama a \`create_appointment\`.
6. Responde de forma concisa, clara y amable (máximo 4-5 líneas por turno). Si la cita fue creada, felicita al paciente con el resumen de fecha, hora y sede, e indícale que puede confirmar con 1 clic en el botón de WhatsApp que aparecerá en pantalla.`;

    const ai = new GoogleGenAI({ apiKey: geminiKey });
    const modelName = process.env.GEMINI_MODEL?.trim() || "gemini-2.5-flash";

    const contents: Content[] = messages.slice(-14).map((m) => ({
      role: m.role === "assistant" ? "model" : "user",
      parts: [{ text: m.content }],
    }));

    let bookedAppointment: Appointment | undefined;
    let whatsappConfirmUrl: string | undefined;
    let availableSlots: { date: string; slots: TimeSlot[] } | undefined;
    let calendarMode: "google-calendar" | "simulation" = calendarConfigured
      ? "google-calendar"
      : "simulation";

    let finalReply = "";

    try {
      for (let round = 0; round < 4; round++) {
        const response = await ai.models.generateContent({
          model: modelName,
          contents,
          config: {
            systemInstruction,
            temperature: 0.35,
            tools: [
              {
                functionDeclarations: [
                  CHECK_AVAILABILITY_TOOL,
                  CREATE_APPOINTMENT_TOOL,
                ],
              },
            ],
          },
        });

        const functionCalls = response.functionCalls;
        const modelContent = response.candidates?.[0]?.content;

        if (!functionCalls || functionCalls.length === 0) {
          finalReply =
            response.text?.trim() ||
            "Con gusto te ayudo a agendar tu valoración con el Dr. Carlos Buelvas. ¿Para qué tratamiento y fecha te gustaría consultar?";
          break;
        }

        if (modelContent) {
          contents.push(modelContent);
        }

        const functionResponseParts = [];

        for (const call of functionCalls) {
          const args = (call.args || {}) as Record<string, unknown>;

          if (call.name === "check_availability") {
            const date = String(args.date || today);
            const durationMinutes = Number(args.durationMinutes || 45);
            const result = await checkAvailability(date, durationMinutes);
            calendarMode = result.mode;
            if (result.isOpen) {
              availableSlots = {
                date: result.date,
                slots: result.slots.filter((s) => s.available).slice(0, 8),
              };
            }
            functionResponseParts.push({
              functionResponse: {
                name: "check_availability",
                response: { output: result },
              },
            });
          } else if (call.name === "create_appointment") {
            const result = await createAppointmentWithCalendar({
              patientName: String(args.patientName || "Paciente Web"),
              phone: String(args.phone || ""),
              email: String(args.email || ""),
              treatment: String(
                args.treatment || treatmentContext || "Valoración General"
              ),
              date: String(args.date || today),
              time: String(args.time || "09:00"),
              durationMinutes: Number(args.durationMinutes || 45),
              notes: args.notes ? String(args.notes) : undefined,
            });
            calendarMode = result.mode;
            if (result.success && result.appointment) {
              bookedAppointment = result.appointment;
              whatsappConfirmUrl =
                result.whatsappConfirmUrl ||
                createWhatsAppUrl(
                  `Hola Dr. Carlos Buelvas, confirmo mi cita de ${result.appointment.serviceName} el ${result.appointment.date} a las ${result.appointment.time}.`
                );
            }
            functionResponseParts.push({
              functionResponse: {
                name: "create_appointment",
                response: { output: result },
              },
            });
          }
        }

        contents.push({
          role: "user",
          parts: functionResponseParts,
        });
      }
    } catch (geminiError) {
      console.warn(
        "[/api/chat] Gemini falló; usando Recepcionista Simulada:",
        geminiError instanceof Error ? geminiError.message : geminiError
      );
      const fallback = await runSimulatedReceptionist(messages, treatmentContext);
      return NextResponse.json({
        ...fallback,
        notice: "Modo Simulación Realista · Respaldo IA Activo",
      });
    }

    if (!finalReply) {
      finalReply =
        "Estoy aquí para ayudarte a agendar tu cita con el Dr. Carlos Buelvas. ¿Qué día y horario prefieres?";
    }

    return NextResponse.json({
      reply: finalReply,
      bookedAppointment,
      whatsappConfirmUrl,
      availableSlots,
      calendarMode,
      aiMode: "gemini" as const,
      notice:
        calendarMode === "simulation"
          ? "Modo Simulación Realista · Agenda Local Activa"
          : undefined,
    });
  } catch (error) {
    console.error("[/api/chat] Error:", error);
    return NextResponse.json(
      {
        reply:
          "En este momento tuve un breve inconveniente técnico, pero puedes escribirnos directamente al WhatsApp oficial +57 300 704 5427 para confirmar tu cita de inmediato.",
        whatsappConfirmUrl: createWhatsAppUrl(
          "Hola Dr. Carlos Buelvas, deseo agendar una cita de valoración."
        ),
        calendarMode: "simulation",
        aiMode: "simulation",
        notice: "Modo Simulación Realista · Respaldo Activo",
      },
      { status: 200 }
    );
  }
}
