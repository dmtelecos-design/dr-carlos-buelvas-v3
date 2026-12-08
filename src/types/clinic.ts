export type AppointmentStatus = "Confirmada" | "Pendiente" | "Atendida";

export interface ClinicService {
  id: string;
  name: string;
  shortName: string;
  category: string;
  subtitle: string;
  description: string;
  benefits: string[];
  idealFor: string;
  durationLabel: string;
  durationMinutes: number; // 20 - 60 min para slot de valoración/cita
  priceCop: number;
  priceLabel: string;
  badge: string;
  isPromo: boolean;
  promoLabel?: string;
  active: boolean;
  image: string;
  isUrgent?: boolean;
}

export interface Appointment {
  id: string;
  patientName: string;
  phone: string;
  email: string;
  serviceId: string;
  serviceName: string;
  date: string; // YYYY-MM-DD (America/Bogota)
  time: string; // HH:mm (24h, America/Bogota)
  durationMinutes: number;
  status: AppointmentStatus;
  notes: string;
  source: "Chatbot IA" | "Web" | "Manual";
  googleEventId?: string;
  mode: "google-calendar" | "simulation";
  createdAt: string;
}

export interface PatientLead {
  id: string;
  name: string;
  phone: string;
  email: string;
  treatment: string;
  preferredDate?: string;
  notes: string;
  source: "Chatbot IA" | "Calculador 3D" | "Formulario Web";
  status: "Nuevo" | "Agendado" | "En Seguimiento";
  createdAt: string;
}

export interface ServiceInquiryCount {
  serviceName: string;
  count: number;
}

export interface ClinicDatabase {
  appointments: Appointment[];
  leads: PatientLead[];
  services: ClinicService[];
  inquiries: Record<string, number>;
}

export interface TimeSlot {
  time: string; // HH:mm
  label: string; // 08:00 AM
  available: boolean;
}

export interface AvailabilityResult {
  date: string;
  timezone: "America/Bogota";
  isOpen: boolean;
  reason?: string;
  durationMinutes: number;
  slots: TimeSlot[];
  mode: "google-calendar" | "simulation";
}
