"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import {
  BarChart3,
  Calendar,
  CheckCircle2,
  Clock,
  ExternalLink,
  Lock,
  LogOut,
  MessageCircle,
  RefreshCw,
  Save,
  Search,
  Settings2,
  Sparkles,
  Tag,
  Users,
} from "lucide-react";
import { CLINIC_INFO, createWhatsAppUrl, formatCop } from "@/lib/clinic-config";
import type {
  Appointment,
  AppointmentStatus,
  ClinicService,
  PatientLead,
} from "@/types/clinic";

type AdminTab = "agenda" | "crm" | "servicios" | "analitica";

interface AnalyticsData {
  totalAppointments: number;
  confirmedAppointments: number;
  pendingAppointments: number;
  attendedAppointments: number;
  totalLeads: number;
  aiLeads: number;
  topTreatment: string;
  conversionRate: number;
  inquiryBreakdown: { serviceName: string; count: number }[];
  activeServicesCount: number;
  promoServicesCount: number;
}

interface SyncInfo {
  configured: boolean;
  mode: "google-calendar" | "simulation";
  label: string;
  detail: string;
}

interface AdminDashboardProps {
  initialAuthenticated: boolean;
}

export function AdminDashboard({ initialAuthenticated }: AdminDashboardProps) {
  const [authenticated, setAuthenticated] = useState(initialAuthenticated);
  const [pinInput, setPinInput] = useState("");
  const [authError, setAuthError] = useState("");
  const [authLoading, setAuthLoading] = useState(false);

  const [activeTab, setActiveTab] = useState<AdminTab>("agenda");
  const [loadingData, setLoadingData] = useState(false);

  const [appointments, setAppointments] = useState<Appointment[]>([]);
  const [leads, setLeads] = useState<PatientLead[]>([]);
  const [services, setServices] = useState<ClinicService[]>([]);
  const [analytics, setAnalytics] = useState<AnalyticsData | null>(null);
  const [syncInfo, setSyncInfo] = useState<SyncInfo | null>(null);

  const [statusFilter, setStatusFilter] = useState<string>("Todas");
  const [leadSearch, setLeadSearch] = useState("");
  const [editingNoteId, setEditingNoteId] = useState<string | null>(null);
  const [noteDraft, setNoteDraft] = useState("");
  const [toast, setToast] = useState<string | null>(null);

  const showToast = (msg: string) => {
    setToast(msg);
    setTimeout(() => setToast(null), 3000);
  };

  const fetchAllData = useCallback(async () => {
    setLoadingData(true);
    try {
      const [aptRes, leadRes, srvRes, anaRes] = await Promise.all([
        fetch("/api/appointments"),
        fetch("/api/leads"),
        fetch("/api/services?all=1"),
        fetch("/api/analytics"),
      ]);

      if (aptRes.status === 401) {
        setAuthenticated(false);
        return;
      }

      const [aptData, leadData, srvData, anaData] = await Promise.all([
        aptRes.json(),
        leadRes.json(),
        srvRes.json(),
        anaRes.json(),
      ]);

      setAppointments(aptData.appointments || []);
      setSyncInfo(aptData.sync || anaData.sync || null);
      setLeads(leadData.leads || []);
      setServices(srvData.services || []);
      setAnalytics(anaData.analytics || null);
    } finally {
      setLoadingData(false);
    }
  }, []);

  useEffect(() => {
    if (authenticated) {
      void fetchAllData();
    }
  }, [authenticated, fetchAllData]);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError("");
    setAuthLoading(true);
    try {
      const res = await fetch("/api/admin/auth", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ password: pinInput }),
      });
      if (!res.ok) {
        const err = await res.json();
        setAuthError(err.error || "PIN incorrecto");
        return;
      }
      setAuthenticated(true);
      setPinInput("");
    } catch {
      setAuthError("Error verificando acceso");
    } finally {
      setAuthLoading(false);
    }
  };

  const handleLogout = async () => {
    await fetch("/api/admin/auth", { method: "DELETE" });
    setAuthenticated(false);
  };

  const handleStatusChange = async (id: string, status: AppointmentStatus) => {
    const res = await fetch("/api/appointments", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id, status }),
    });
    if (res.ok) {
      setAppointments((prev) =>
        prev.map((a) => (a.id === id ? { ...a, status } : a))
      );
      showToast(`Estado actualizado a ${status}`);
      void fetchAllData();
    }
  };

  const handleSaveLeadNote = async (id: string) => {
    const res = await fetch("/api/leads", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id, notes: noteDraft }),
    });
    if (res.ok) {
      setLeads((prev) =>
        prev.map((l) => (l.id === id ? { ...l, notes: noteDraft } : l))
      );
      setEditingNoteId(null);
      showToast("Notas del paciente actualizadas");
    }
  };

  const handleLeadStatusChange = async (
    id: string,
    status: "Nuevo" | "Agendado" | "En Seguimiento"
  ) => {
    const res = await fetch("/api/leads", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id, status }),
    });
    if (res.ok) {
      setLeads((prev) =>
        prev.map((l) => (l.id === id ? { ...l, status } : l))
      );
      showToast("Estado del lead actualizado");
    }
  };

  const handleServiceUpdate = async (
    service: ClinicService,
    patch: Partial<ClinicService>
  ) => {
    const res = await fetch("/api/services", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id: service.id, ...patch }),
    });
    if (res.ok) {
      const data = await res.json();
      setServices((prev) =>
        prev.map((s) => (s.id === service.id ? data.service : s))
      );
      showToast(`Servicio "${service.shortName}" actualizado`);
    }
  };

  if (!authenticated) {
    return (
      <div className="min-h-screen bg-marfil flex items-center justify-center px-4">
        <div className="w-full max-w-md bg-white rounded-3xl border border-slate-200 shadow-clinical-lg p-8 space-y-6">
          <div className="text-center space-y-2">
            <div className="w-14 h-14 rounded-2xl bg-petroleo text-dorado flex items-center justify-center mx-auto shadow-clinical">
              <Lock className="w-7 h-7" />
            </div>
            <h1 className="font-display text-2xl font-bold text-petroleo">
              Dashboard Clínico
            </h1>
            <p className="text-xs text-carbon-muted">
              Consultorio Dr. Carlos Buelvas · Acceso restringido para equipo médico
            </p>
          </div>

          <form onSubmit={handleLogin} className="space-y-4">
            <div>
              <label
                htmlFor="admin-pin"
                className="block text-xs font-bold uppercase tracking-wider text-petroleo mb-1.5"
              >
                PIN / Contraseña Clínica
              </label>
              <input
                id="admin-pin"
                type="password"
                value={pinInput}
                onChange={(e) => setPinInput(e.target.value)}
                placeholder="Ingresa el PIN (por defecto: 2026)"
                className="w-full px-4 py-3 rounded-xl border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-petroleo/30"
                autoFocus
              />
            </div>

            {authError && (
              <p className="text-xs font-semibold text-red-600 bg-red-50 border border-red-200 rounded-xl px-3 py-2">
                {authError}
              </p>
            )}

            <button
              type="submit"
              disabled={authLoading || !pinInput.trim()}
              className="w-full py-3.5 rounded-full bg-petroleo hover:bg-petroleo-dark text-white font-bold text-xs uppercase tracking-wider transition-all disabled:opacity-50 cursor-pointer"
            >
              {authLoading ? "Verificando..." : "Ingresar al Panel"}
            </button>
          </form>

          <div className="text-center pt-2 border-t border-slate-100">
            <Link
              href="/"
              className="text-xs font-semibold text-carbon-muted hover:text-petroleo"
            >
              ← Volver a la página pública
            </Link>
          </div>
        </div>
      </div>
    );
  }

  const filteredAppointments =
    statusFilter === "Todas"
      ? appointments
      : appointments.filter((a) => a.status === statusFilter);

  const filteredLeads = leads.filter((l) => {
    const q = leadSearch.toLowerCase().trim();
    if (!q) return true;
    return (
      l.name.toLowerCase().includes(q) ||
      l.phone.toLowerCase().includes(q) ||
      l.email.toLowerCase().includes(q) ||
      l.treatment.toLowerCase().includes(q)
    );
  });

  const maxInquiry = Math.max(
    1,
    ...(analytics?.inquiryBreakdown.map((i) => i.count) || [1])
  );

  return (
    <div className="min-h-screen bg-slate-50 text-carbon">
      {toast && (
        <div className="fixed bottom-5 right-5 z-50 bg-petroleo text-white text-xs font-semibold px-4 py-3 rounded-2xl shadow-clinical-float flex items-center gap-2 border border-dorado/40">
          <CheckCircle2 className="w-4 h-4 text-emerald-400" />
          <span>{toast}</span>
        </div>
      )}

      {/* Top Bar del Dashboard */}
      <header className="bg-petroleo text-white border-b border-petroleo-light sticky top-0 z-30">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-9 h-9 rounded-xl bg-dorado-light text-petroleo font-bold flex items-center justify-center shrink-0">
              CB
            </div>
            <div className="min-w-0">
              <h1 className="font-display text-base sm:text-lg font-bold truncate">
                Dashboard Clínico · Dr. Carlos Buelvas
              </h1>
              <p className="text-[11px] text-emerald-300 flex items-center gap-1.5 truncate">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
                <span>
                  {syncInfo?.detail || "Agenda Digital Activa • Sincronizada"}
                </span>
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => void fetchAllData()}
              className="px-3 py-1.5 rounded-full bg-white/10 hover:bg-white/20 text-xs font-semibold flex items-center gap-1.5 cursor-pointer"
            >
              <RefreshCw
                className={`w-3.5 h-3.5 ${loadingData ? "animate-spin" : ""}`}
              />
              <span className="hidden sm:inline">Sincronizar</span>
            </button>
            <Link
              href="/"
              className="px-3 py-1.5 rounded-full bg-white/10 hover:bg-white/20 text-xs font-semibold flex items-center gap-1"
            >
              <span className="hidden sm:inline">Ver Web</span>
              <ExternalLink className="w-3.5 h-3.5" />
            </Link>
            <button
              type="button"
              onClick={handleLogout}
              className="px-3 py-1.5 rounded-full bg-red-500/20 hover:bg-red-500/30 text-red-100 text-xs font-semibold flex items-center gap-1 cursor-pointer"
            >
              <LogOut className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Salir</span>
            </button>
          </div>
        </div>
      </header>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8 space-y-6">
        {/* Navegación por Pestañas */}
        <div className="flex flex-wrap gap-2 bg-white p-2 rounded-2xl border border-slate-200 shadow-xs">
          {[
            { id: "agenda" as const, label: "Agenda en Tiempo Real", icon: Calendar },
            { id: "crm" as const, label: "CRM de Pacientes (Leads)", icon: Users },
            {
              id: "servicios" as const,
              label: "Gestor de Servicios (CMS)",
              icon: Settings2,
            },
            { id: "analitica" as const, label: "Analítica Clínica", icon: BarChart3 },
          ].map((tab) => {
            const Icon = tab.icon;
            const active = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveTab(tab.id)}
                className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs sm:text-sm font-bold transition-all cursor-pointer ${
                  active
                    ? "bg-petroleo text-white shadow-xs"
                    : "text-carbon-muted hover:bg-slate-100 hover:text-petroleo"
                }`}
              >
                <Icon className="w-4 h-4" />
                <span>{tab.label}</span>
              </button>
            );
          })}
        </div>

        {/* 1. VISTA AGENDA EN TIEMPO REAL */}
        {activeTab === "agenda" && (
          <section className="space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <h2 className="font-display text-2xl font-bold text-petroleo">
                  Agenda de Citas Sincronizada
                </h2>
                <p className="text-xs text-carbon-muted">
                  Gestiona confirmaciones y envía recordatorios automáticos por
                  WhatsApp en 1 clic.
                </p>
              </div>
              <div className="flex flex-wrap gap-1.5">
                {["Todas", "Confirmada", "Pendiente", "Atendida"].map((st) => (
                  <button
                    key={st}
                    type="button"
                    onClick={() => setStatusFilter(st)}
                    className={`px-3 py-1.5 rounded-full text-xs font-bold border cursor-pointer transition-colors ${
                      statusFilter === st
                        ? "bg-petroleo text-white border-petroleo"
                        : "bg-white text-carbon-muted border-slate-200 hover:border-petroleo/40"
                    }`}
                  >
                    {st}
                  </button>
                ))}
              </div>
            </div>

            {filteredAppointments.length === 0 ? (
              <div className="bg-white rounded-3xl border border-slate-200 p-10 text-center text-sm text-carbon-muted">
                No hay citas en este filtro todavía.
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {filteredAppointments.map((apt) => {
                  const reminderMsg =
                    `Hola ${apt.patientName}, te saludamos del consultorio del Dr. Carlos Buelvas 😊.\n\n` +
                    `Te recordamos tu cita odontológica:\n` +
                    `• Tratamiento: ${apt.serviceName}\n` +
                    `• Fecha: ${apt.date}\n` +
                    `• Hora: ${apt.time} (Hora Colombia)\n` +
                    `• Dirección: ${CLINIC_INFO.address}\n\n` +
                    `Por favor confírmanos tu asistencia respondiendo este mensaje.`;

                  return (
                    <div
                      key={apt.id}
                      className="bg-white rounded-2xl border border-slate-200 p-5 shadow-xs flex flex-col justify-between space-y-4"
                    >
                      <div className="flex items-start justify-between gap-3">
                        <div>
                          <div className="flex items-center gap-2 flex-wrap">
                            <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-petroleo text-white text-[11px] font-bold">
                              <Calendar className="w-3 h-3 text-dorado" />
                              {apt.date} · {apt.time}
                            </span>
                            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-slate-100 text-carbon-muted text-[10px] font-semibold">
                              <Clock className="w-3 h-3" />
                              {apt.durationMinutes} min
                            </span>
                            <span className="px-2 py-0.5 rounded-full bg-turquesa/10 text-turquesa text-[10px] font-bold">
                              {apt.mode === "google-calendar"
                                ? "Google Calendar"
                                : "Simulación Local"}
                            </span>
                          </div>
                          <h3 className="font-display text-lg font-bold text-petroleo mt-2">
                            {apt.patientName}
                          </h3>
                          <p className="text-xs font-semibold text-dorado-dark">
                            {apt.serviceName}
                          </p>
                        </div>

                        <select
                          value={apt.status}
                          onChange={(e) =>
                            void handleStatusChange(
                              apt.id,
                              e.target.value as AppointmentStatus
                            )
                          }
                          aria-label={`Estado de cita de ${apt.patientName}`}
                          className={`text-xs font-bold px-3 py-1.5 rounded-full border cursor-pointer focus:outline-none ${
                            apt.status === "Confirmada"
                              ? "bg-emerald-50 text-emerald-700 border-emerald-200"
                              : apt.status === "Atendida"
                              ? "bg-sky-50 text-sky-700 border-sky-200"
                              : "bg-amber-50 text-amber-700 border-amber-200"
                          }`}
                        >
                          <option value="Confirmada">Confirmada</option>
                          <option value="Pendiente">Pendiente</option>
                          <option value="Atendida">Atendida</option>
                        </select>
                      </div>

                      <div className="text-xs text-carbon-muted space-y-1 bg-slate-50 rounded-xl p-3 border border-slate-100">
                        <p>
                          <strong>Teléfono:</strong> {apt.phone} ·{" "}
                          <strong>Correo:</strong> {apt.email || "No registrado"}
                        </p>
                        <p>
                          <strong>Notas:</strong> {apt.notes}
                        </p>
                      </div>

                      <div className="flex items-center justify-between gap-2 pt-1">
                        <span className="text-[11px] text-carbon-muted">
                          Origen: <strong>{apt.source}</strong>
                        </span>
                        <a
                          href={createWhatsAppUrl(reminderMsg, apt.phone)}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold transition-colors"
                        >
                          <MessageCircle className="w-3.5 h-3.5" />
                          <span>Enviar Recordatorio WhatsApp</span>
                        </a>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </section>
        )}

        {/* 2. VISTA CRM DE PACIENTES (LEADS) */}
        {activeTab === "crm" && (
          <section className="space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <h2 className="font-display text-2xl font-bold text-petroleo">
                  CRM de Pacientes & Leads Capturados
                </h2>
                <p className="text-xs text-carbon-muted">
                  Pacientes registrados automáticamente por la Recepcionista IA y
                  formularios web.
                </p>
              </div>
              <div className="relative w-full sm:w-72">
                <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={leadSearch}
                  onChange={(e) => setLeadSearch(e.target.value)}
                  placeholder="Buscar por nombre, teléfono o tratamiento..."
                  className="w-full pl-9 pr-4 py-2 rounded-full bg-white border border-slate-200 text-xs focus:outline-none focus:ring-2 focus:ring-petroleo/20"
                />
              </div>
            </div>

            <div className="bg-white rounded-3xl border border-slate-200 shadow-xs overflow-hidden">
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse text-xs">
                  <thead>
                    <tr className="bg-slate-50 border-b border-slate-200 text-[11px] uppercase tracking-wider text-carbon-muted">
                      <th className="py-3.5 px-4 font-bold">Paciente</th>
                      <th className="py-3.5 px-4 font-bold">Contacto</th>
                      <th className="py-3.5 px-4 font-bold">Tratamiento</th>
                      <th className="py-3.5 px-4 font-bold">Fecha / Preferencia</th>
                      <th className="py-3.5 px-4 font-bold">Estado</th>
                      <th className="py-3.5 px-4 font-bold">Notas Clínicas</th>
                      <th className="py-3.5 px-4 font-bold text-right">Acción</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {filteredLeads.map((lead) => (
                      <tr key={lead.id} className="hover:bg-slate-50/70">
                        <td className="py-3.5 px-4 font-bold text-petroleo">
                          {lead.name}
                          <span className="block text-[10px] font-medium text-carbon-muted">
                            {lead.source}
                          </span>
                        </td>
                        <td className="py-3.5 px-4">
                          <span className="block font-semibold">{lead.phone}</span>
                          <span className="text-[11px] text-carbon-muted">
                            {lead.email || "—"}
                          </span>
                        </td>
                        <td className="py-3.5 px-4 font-medium text-dorado-dark">
                          {lead.treatment}
                        </td>
                        <td className="py-3.5 px-4 text-carbon-muted">
                          {lead.preferredDate ||
                            new Date(lead.createdAt).toLocaleDateString("es-CO")}
                        </td>
                        <td className="py-3.5 px-4">
                          <select
                            value={lead.status}
                            onChange={(e) =>
                              void handleLeadStatusChange(
                                lead.id,
                                e.target.value as
                                  | "Nuevo"
                                  | "Agendado"
                                  | "En Seguimiento"
                              )
                            }
                            className="px-2.5 py-1 rounded-full border border-slate-200 bg-white text-[11px] font-bold text-petroleo cursor-pointer"
                          >
                            <option value="Nuevo">Nuevo</option>
                            <option value="Agendado">Agendado</option>
                            <option value="En Seguimiento">En Seguimiento</option>
                          </select>
                        </td>
                        <td className="py-3.5 px-4 max-w-xs">
                          {editingNoteId === lead.id ? (
                            <div className="flex items-center gap-1.5">
                              <input
                                type="text"
                                value={noteDraft}
                                onChange={(e) => setNoteDraft(e.target.value)}
                                className="px-2.5 py-1 rounded-lg border border-slate-300 text-xs w-full"
                              />
                              <button
                                type="button"
                                onClick={() => void handleSaveLeadNote(lead.id)}
                                className="p-1.5 rounded-lg bg-petroleo text-white cursor-pointer"
                                title="Guardar"
                              >
                                <Save className="w-3.5 h-3.5" />
                              </button>
                            </div>
                          ) : (
                            <button
                              type="button"
                              onClick={() => {
                                setEditingNoteId(lead.id);
                                setNoteDraft(lead.notes || "");
                              }}
                              className="text-left text-carbon-muted hover:text-petroleo underline-offset-2 hover:underline cursor-pointer"
                              title="Clic para editar nota"
                            >
                              {lead.notes || "Agregar nota..."}
                            </button>
                          )}
                        </td>
                        <td className="py-3.5 px-4 text-right">
                          <a
                            href={createWhatsAppUrl(
                              `Hola ${lead.name}, te saludamos del consultorio del Dr. Carlos Buelvas respecto a tu interés en ${lead.treatment}.`,
                              lead.phone
                            )}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-1 px-3 py-1.5 rounded-full bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-[11px]"
                          >
                            <MessageCircle className="w-3 h-3" />
                            <span>WhatsApp</span>
                          </a>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </section>
        )}

        {/* 3. VISTA GESTOR DE SERVICIOS (CMS) */}
        {activeTab === "servicios" && (
          <section className="space-y-4">
            <div>
              <h2 className="font-display text-2xl font-bold text-petroleo">
                Gestor de Servicios & Promociones (CMS)
              </h2>
              <p className="text-xs text-carbon-muted">
                Actualiza tarifas, duración de citas (20–60 min) o activa
                etiquetas promocionales visibles en la web pública.
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {services.map((service) => (
                <div
                  key={service.id}
                  className="bg-white rounded-2xl border border-slate-200 p-5 shadow-xs space-y-4"
                >
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <span className="text-[10px] font-bold uppercase tracking-wider text-dorado-dark">
                        {service.category}
                      </span>
                      <h3 className="font-display text-lg font-bold text-petroleo">
                        {service.name}
                      </h3>
                    </div>
                    <label className="inline-flex items-center gap-1.5 text-xs font-bold cursor-pointer">
                      <input
                        type="checkbox"
                        checked={service.active}
                        onChange={(e) =>
                          void handleServiceUpdate(service, {
                            active: e.target.checked,
                          })
                        }
                        className="accent-petroleo w-4 h-4"
                      />
                      <span>Activo</span>
                    </label>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                    <div>
                      <label className="block font-bold text-carbon-muted mb-1">
                        Precio Base (COP)
                      </label>
                      <input
                        type="number"
                        defaultValue={service.priceCop}
                        onBlur={(e) => {
                          const val = Number(e.target.value);
                          if (val > 0 && val !== service.priceCop) {
                            void handleServiceUpdate(service, {
                              priceCop: val,
                              priceLabel: `Desde ${formatCop(val)} COP`,
                            });
                          }
                        }}
                        className="w-full px-3 py-2 rounded-xl border border-slate-200 font-semibold"
                      />
                    </div>
                    <div>
                      <label className="block font-bold text-carbon-muted mb-1">
                        Duración Agenda (min)
                      </label>
                      <input
                        type="number"
                        min={20}
                        max={60}
                        step={5}
                        defaultValue={service.durationMinutes}
                        onBlur={(e) => {
                          const val = Number(e.target.value);
                          if (val >= 20 && val <= 60 && val !== service.durationMinutes) {
                            void handleServiceUpdate(service, {
                              durationMinutes: val,
                            });
                          }
                        }}
                        className="w-full px-3 py-2 rounded-xl border border-slate-200 font-semibold"
                      />
                    </div>
                  </div>

                  <div className="pt-2 border-t border-slate-100 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                    <label className="inline-flex items-center gap-2 text-xs font-bold text-petroleo cursor-pointer">
                      <input
                        type="checkbox"
                        checked={service.isPromo}
                        onChange={(e) =>
                          void handleServiceUpdate(service, {
                            isPromo: e.target.checked,
                            promoLabel:
                              e.target.checked && !service.promoLabel
                                ? "Promoción Especial"
                                : service.promoLabel,
                          })
                        }
                        className="accent-turquesa w-4 h-4"
                      />
                      <Tag className="w-3.5 h-3.5 text-turquesa" />
                      <span>Promoción Activa</span>
                    </label>

                    <input
                      type="text"
                      defaultValue={service.promoLabel || ""}
                      placeholder="Texto de promoción (ej. 20% Off)"
                      onBlur={(e) => {
                        if (e.target.value !== (service.promoLabel || "")) {
                          void handleServiceUpdate(service, {
                            promoLabel: e.target.value,
                          });
                        }
                      }}
                      className="px-3 py-1.5 rounded-xl border border-slate-200 text-xs flex-1 sm:max-w-[220px]"
                    />
                  </div>
                </div>
              ))}
            </div>
          </section>
        )}

        {/* 4. VISTA ANALÍTICA CLÍNICA */}
        {activeTab === "analitica" && analytics && (
          <section className="space-y-6">
            <div>
              <h2 className="font-display text-2xl font-bold text-petroleo">
                Analítica de Conversión & Triaje IA
              </h2>
              <p className="text-xs text-carbon-muted">
                Métricas en tiempo real del rendimiento de citas, leads y
                tratamientos más consultados.
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-xs">
                <span className="text-xs font-bold uppercase tracking-wider text-carbon-muted">
                  Citas Agendadas
                </span>
                <p className="font-display text-3xl font-bold text-petroleo mt-2">
                  {analytics.totalAppointments}
                </p>
                <p className="text-[11px] text-emerald-700 font-semibold mt-1">
                  {analytics.confirmedAppointments} confirmadas ·{" "}
                  {analytics.pendingAppointments} pendientes
                </p>
              </div>

              <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-xs">
                <span className="text-xs font-bold uppercase tracking-wider text-carbon-muted">
                  Leads Capturados por IA
                </span>
                <p className="font-display text-3xl font-bold text-petroleo mt-2">
                  {analytics.aiLeads}
                </p>
                <p className="text-[11px] text-turquesa font-semibold mt-1">
                  De {analytics.totalLeads} leads totales ({analytics.conversionRate}%
                  conversión)
                </p>
              </div>

              <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-xs">
                <span className="text-xs font-bold uppercase tracking-wider text-carbon-muted">
                  Tratamiento Más Consultado
                </span>
                <p className="font-display text-lg font-bold text-petroleo mt-2 leading-snug">
                  {analytics.topTreatment}
                </p>
                <p className="text-[11px] text-dorado-dark font-semibold mt-1 flex items-center gap-1">
                  <Sparkles className="w-3 h-3" />
                  Mayor demanda del mes
                </p>
              </div>

              <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-xs">
                <span className="text-xs font-bold uppercase tracking-wider text-carbon-muted">
                  Catálogo & Promociones
                </span>
                <p className="font-display text-3xl font-bold text-petroleo mt-2">
                  {analytics.activeServicesCount}
                </p>
                <p className="text-[11px] text-carbon-muted font-semibold mt-1">
                  {analytics.promoServicesCount} promociones activas en web
                </p>
              </div>
            </div>

            <div className="bg-white rounded-3xl border border-slate-200 p-6 shadow-xs space-y-4">
              <h3 className="font-display text-lg font-bold text-petroleo">
                Consultas por Tratamiento
              </h3>
              <div className="space-y-3">
                {analytics.inquiryBreakdown.map((item) => (
                  <div key={item.serviceName} className="space-y-1">
                    <div className="flex items-center justify-between text-xs">
                      <span className="font-semibold text-petroleo">
                        {item.serviceName}
                      </span>
                      <span className="font-bold text-turquesa">
                        {item.count} consultas
                      </span>
                    </div>
                    <div className="w-full h-2.5 bg-slate-100 rounded-full overflow-hidden">
                      <div
                        className="h-full bg-gradient-to-r from-petroleo to-turquesa rounded-full"
                        style={{
                          width: `${Math.round((item.count / maxInquiry) * 100)}%`,
                        }}
                      />
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </section>
        )}
      </div>
    </div>
  );
}
