import type { ClinicService } from "@/types/clinic";

export const CLINIC_INFO = {
  doctorName: "Dr. Carlos Buelvas",
  brandName: "Dr. Carlos Buelvas · Odontología Especializada & Estética Dental",
  tagline: "Odontología Especializada & Estética Dental",
  specialty: "Rehabilitación Oral, Diseño de Sonrisa & Estética de Alta Precisión",
  registrationNumber: "Reg. Profesional MinSalud Colombia: 08-9421",
  bio: "Especialista en Rehabilitación Oral y Estética Dental con más de 15 años de trayectoria transformando sonrisas en el Caribe colombiano. Pionero en odontología digital 3D mínimamente invasiva, biomateriales cerámicos de última generación y armonización de la sonrisa guiada por la anatomía facial única de cada paciente.",
  whatsappRaw: process.env.NEXT_PUBLIC_CLINIC_PHONE || "573007045427",
  whatsappFormatted: "+57 300 704 5427",
  email: "contacto@drcarlosbuelvas.com",
  city: "Barranquilla",
  department: "Atlántico",
  country: "Colombia",
  address: "Cra. 51B # 82-254, Medical Center Altos de Riomar / Consultorio 402",
  zone: "Altos de Riomar · Norte de Barranquilla",
  instagramHandle: "@dr.carlosbuelvas",
  instagramUrl: "https://www.instagram.com/dr.carlosbuelvas/",
  mapsUrl: "https://maps.google.com/?q=Dr+Carlos+Buelvas+Odontologia+Barranquilla",
  scheduleSummary: {
    weekdays: "Lunes a Viernes: 8:00 AM – 6:00 PM",
    saturday: "Sábados: 8:00 AM – 1:00 PM",
    sunday: "Domingos y Festivos: Urgencias VIP con cita previa",
  },
  stats: [
    { value: "+15 Años", label: "Experiencia Clínica" },
    { value: "+3.800", label: "Sonrisas Diseñadas" },
    { value: "Sin Dolor", label: "Anestesia Digital" },
    { value: "E-Max", label: "Cerámica Certificada" },
  ],
};

export const INITIAL_SERVICES: ClinicService[] = [
  {
    id: "diseno-sonrisa",
    name: "Diseño de Sonrisa en Lentes Cerámicos",
    shortName: "Diseño de Sonrisa",
    category: "Estética Dental",
    subtitle: "Disilicato de Litio E-Max & Armonización 3D",
    description:
      "Láminas cerámicas ultrafinas (0.2 a 0.3 mm) adheridas con precisión microscópica. No cambian de color con café ni vino, conservan brillo vítreo natural y preservan tu esmalte sano.",
    benefits: [
      "Brillo natural permanente y translucidez biomimética",
      "Simulación digital 3D previa antes de iniciar",
      "Garantía clínica certificada por escrito",
    ],
    idealFor: "Dientes manchados, desgastados, diastemas o asimetrías estéticas.",
    durationLabel: "Valoración 45 min",
    durationMinutes: 45,
    priceCop: 1200000,
    priceLabel: "Desde $1.200.000 COP / pieza",
    badge: "Tratamiento Estrella",
    isPromo: true,
    promoLabel: "Escaneo 3D Incluido",
    active: true,
    image:
      "https://images.unsplash.com/photo-1606811841689-23dfddce3e95?auto=format&fit=crop&w=900&q=80",
  },
  {
    id: "ortodoncia-invisible",
    name: "Ortodoncia Invisible & Alineadores 3D",
    shortName: "Ortodoncia",
    category: "Ortodoncia",
    subtitle: "Placas Transparentes Removibles sin Brackets",
    description:
      "Alineación dental progresiva con alineadores transparentes diseñados por computador. Cómodos, prácticamente imperceptibles y removibles para comer y cepillarte.",
    benefits: [
      "100% transparente sin alambres ni brackets metálicos",
      "Simulación 3D del resultado final desde la primera cita",
      "Controles clínicos ágiles y menor tiempo en silla",
    ],
    idealFor: "Adultos y ejecutivos que buscan corregir apiñamiento o mordida discretamente.",
    durationLabel: "Valoración 40 min",
    durationMinutes: 40,
    priceCop: 280000,
    priceLabel: "Cuotas desde $280.000 COP / mes",
    badge: "Sin Brackets",
    isPromo: false,
    promoLabel: "",
    active: true,
    image:
      "https://images.unsplash.com/photo-1579684385127-1ef15d508118?auto=format&fit=crop&w=900&q=80",
  },
  {
    id: "implantes-dentales",
    name: "Implantes Dentales Guiados 3D",
    shortName: "Implantes",
    category: "Implantología",
    subtitle: "Titanio Grado Médico & Cirugía Digital Guiada",
    description:
      "Reemplazo de dientes perdidos mediante implantes biocompatibles colocados con tomografía 3D y férulas quirúrgicas sin incisiones amplias ni suturas traumáticas.",
    benefits: [
      "Cirugía digital milimétrica sin inflamación severa",
      "Osteointegración acelerada con fuerza masticatoria natural",
      "Prevención de pérdida ósea facial",
    ],
    idealFor: "Pérdida de una o varias piezas dentales que requieren reemplazo fijo.",
    durationLabel: "Valoración 60 min",
    durationMinutes: 60,
    priceCop: 2400000,
    priceLabel: "Desde $2.400.000 COP",
    badge: "Tecnología 3D Guiada",
    isPromo: false,
    promoLabel: "",
    active: true,
    image:
      "https://images.unsplash.com/photo-1629909613654-28e377c37b09?auto=format&fit=crop&w=900&q=80",
  },
  {
    id: "limpieza-profunda",
    name: "Limpieza Profunda & Blanqueamiento Láser",
    shortName: "Limpieza Profunda",
    category: "Prevención & Aclaramiento",
    subtitle: "Profilaxis Ultrasónica + Spa Dental sin Sensibilidad",
    description:
      "Higiene clínica profunda con ultrasonido piezoeléctrico, aeropulidor de eritritol y opción de aclaramiento foto-térmico desensibilizante de 4 a 6 tonos en una sola sesión.",
    benefits: [
      "Eliminación indolora de cálculo subgingival y biofilm",
      "Aliento fresco, encías sanas y esmalte más luminoso",
      "Protocolo cero sensibilidad para encías delicadas",
    ],
    idealFor: "Mantenimiento preventivo semestral, encías inflamadas o manchas por café.",
    durationLabel: "Sesión 40 min",
    durationMinutes: 40,
    priceCop: 220000,
    priceLabel: "$220.000 COP (Limpieza) / $480.000 con Láser",
    badge: "Cero Sensibilidad",
    isPromo: true,
    promoLabel: "20% Off Primera Visita",
    active: true,
    image:
      "https://images.unsplash.com/photo-1606811971618-4486d14f3f99?auto=format&fit=crop&w=900&q=80",
  },
  {
    id: "carillas-resina",
    name: "Carillas en Resina de Alta Densidad",
    shortName: "Carillas en Resina",
    category: "Estética Dental",
    subtitle: "Estratificación Biomimética en 1 Sola Sesión",
    description:
      "Reconstrucción anatómica directa en nano-híbridos cerámicos que reproduce microtexturas y degradado natural de luz sin desgastar tus dientes sanos.",
    benefits: [
      "Sonrisa transformada en una sola cita clínica",
      "100% reversible y libre de desgaste dental agresivo",
      "Excelente relación costo-beneficio boutique",
    ],
    idealFor: "Quienes buscan mejorar forma, tamaño y color de manera inmediata.",
    durationLabel: "Valoración 45 min",
    durationMinutes: 45,
    priceCop: 450000,
    priceLabel: "Desde $450.000 COP / pieza",
    badge: "En 1 Sola Sesión",
    isPromo: false,
    promoLabel: "",
    active: true,
    image:
      "https://images.unsplash.com/photo-1588776814546-1ffcf47267a5?auto=format&fit=crop&w=900&q=80",
  },
  {
    id: "urgencias-odontologicas",
    name: "Urgencias Odontológicas Prioritarias",
    shortName: "Urgencias",
    category: "Atención Inmediata",
    subtitle: "Dolor Agudo, Fracturas, Abscesos o Traumas",
    description:
      "Atención prioritaria el mismo día para alivio inmediato del dolor dental, cementación de coronas o carillas desprendidas, fracturas dentales y control de infecciones.",
    benefits: [
      "Bloqueo inmediato del dolor con anestesia digital",
      "Prioridad absoluta en agenda clínica del día",
      "Diagnóstico radiográfico instantáneo en consultorio",
    ],
    idealFor: "Dolor intenso, inflamación facial, diente fracturado o sangrado activo.",
    durationLabel: "Atención 30 min",
    durationMinutes: 30,
    priceCop: 150000,
    priceLabel: "Valoración prioritaria $150.000 COP",
    badge: "Prioridad Hoy",
    isPromo: false,
    promoLabel: "",
    active: true,
    isUrgent: true,
    image:
      "https://images.unsplash.com/photo-1598256989800-fe5f95da9787?auto=format&fit=crop&w=900&q=80",
  },
];

export const CLINIC_FAQS = [
  {
    question: "¿El Diseño de Sonrisa en Lentes Cerámicos desgasta mis dientes naturales?",
    answer:
      "No realizamos desgastes agresivos. En la odontología estética moderna del Dr. Carlos Buelvas aplicamos micro-preparaciones de 0.2 a 0.3 mm (el grosor de un lente de contacto) o técnica aditiva No-Prep, preservando más del 95% de tu esmalte dental intacto.",
  },
  {
    question: "¿Cómo funciona la agenda digital con el Asistente IA?",
    answer:
      "Nuestra recepcionista virtual verifica en tiempo real los espacios disponibles en la agenda del Dr. Carlos Buelvas (Lunes a Viernes de 8:00 AM a 6:00 PM y Sábados de 8:00 AM a 1:00 PM, hora de Colombia), reserva tu cita y te entrega confirmación inmediata por WhatsApp.",
  },
  {
    question: "¿Qué facilidades de pago o financiación ofrecen en Barranquilla?",
    answer:
      "Contamos con planes de pago escalonados por fases clínicas, recepción de todas las tarjetas de crédito, transferencias bancarias, alianzas de crédito odontológico y tarifas preferenciales para pacientes de turismo dental internacional.",
  },
  {
    question: "¿Los implantes dentales duelen durante o después del procedimiento?",
    answer:
      "El procedimiento es prácticamente indoloro gracias a la anestesia digital de precisión y la cirugía guiada 3D por computador sin incisiones amplias. La mayoría de los pacientes retoma sus actividades al día siguiente.",
  },
  {
    question: "¿Atienden urgencias odontológicas el mismo día?",
    answer:
      "Sí. Reservamos bloques diarios de atención prioritaria para dolor agudo, fracturas o desprendimiento de restauraciones. Puedes solicitar un espacio de urgencia directamente desde nuestro Asistente IA.",
  },
];

export const CLINICAL_CASES = [
  {
    id: "caso-lentes",
    badge: "Lentes Cerámicos E-Max",
    badgeClass: "bg-petroleo/90 text-white",
    title: "Cierre de Diastemas & Luminosidad",
    description:
      "Transformación de 8 piezas superiores en disilicato de litio feldespático. Se corrigieron separaciones dentales y se recuperó la curvatura armónica del labio.",
    meta: "Duración: 3 Citas",
    treatmentContext: "Diseño de Sonrisa en Lentes Cerámicos",
    image:
      "https://images.unsplash.com/photo-1588776814546-1ffcf47267a5?auto=format&fit=crop&w=800&q=80",
  },
  {
    id: "caso-implantes",
    badge: "Implantes Digitales 3D",
    badgeClass: "bg-bosque/90 text-white",
    title: "Recuperación de Piezas Posteriores",
    description:
      "Colocación de 2 implantes de titanio con férula quirúrgica guiada por tomografía computarizada. Procedimiento libre de suturas agresivas.",
    meta: "Cirugía Mínimamente Invasiva",
    treatmentContext: "Implantes Dentales Guiados 3D",
    image:
      "https://images.unsplash.com/photo-1629909613654-28e377c37b09?auto=format&fit=crop&w=800&q=80",
  },
  {
    id: "caso-alineadores",
    badge: "Alineadores Invisibles",
    badgeClass: "bg-turquesa/90 text-white",
    title: "Corrección de Apiñamiento sin Brackets",
    description:
      "Tratamiento estético completado en 9 meses con alineadores transparentes removibles en paciente ejecutivo sin afectar su imagen profesional.",
    meta: "Duración: 9 Meses",
    treatmentContext: "Ortodoncia Invisible & Alineadores 3D",
    image:
      "https://images.unsplash.com/photo-1579684385127-1ef15d508118?auto=format&fit=crop&w=800&q=80",
  },
];

export function formatCop(amount: number): string {
  return new Intl.NumberFormat("es-CO", {
    style: "currency",
    currency: "COP",
    maximumFractionDigits: 0,
  }).format(amount);
}

export function createWhatsAppUrl(message: string, targetPhone?: string): string {
  const digits = (targetPhone || CLINIC_INFO.whatsappRaw).replace(/\D/g, "");
  const normalized =
    digits.length === 10 && digits.startsWith("3") ? `57${digits}` : digits;
  return `https://wa.me/${normalized}?text=${encodeURIComponent(message)}`;
}
