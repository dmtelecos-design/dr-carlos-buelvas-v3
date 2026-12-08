"use client";

import { useState } from "react";
import Link from "next/link";
import {
  CalendarCheck,
  ChevronDown,
  Clock,
  MapPin,
  Menu,
  MessageCircle,
  Phone,
  ShieldCheck,
  Sparkles,
  X,
  ArrowUpRight,
  Check,
  Lock,
} from "lucide-react";
import {
  CLINIC_FAQS,
  CLINIC_INFO,
  CLINICAL_CASES,
  createWhatsAppUrl,
} from "@/lib/clinic-config";
import { ChatbotDrawer, type ChatContextTrigger } from "@/components/ChatbotDrawer";
import { SmileQuiz } from "@/components/SmileQuiz";
import type { ClinicService } from "@/types/clinic";

interface ClinicLandingProps {
  initialServices: ClinicService[];
  calendarStatusLabel: string;
}

export function ClinicLanding({
  initialServices,
  calendarStatusLabel,
}: ClinicLandingProps) {
  const [chatOpen, setChatOpen] = useState(false);
  const [chatTrigger, setChatTrigger] = useState<ChatContextTrigger | null>(null);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [openFaqIdx, setOpenFaqIdx] = useState<number | null>(0);

  const openAssistantWithContext = (treatment?: string, customPrompt?: string) => {
    const prompt =
      customPrompt ||
      (treatment
        ? `Hola, deseo agendar una cita / solicitar valoración para ${treatment}.`
        : "Hola, deseo agendar una cita de valoración odontológica con el Dr. Carlos Buelvas.");

    setChatTrigger({
      treatment,
      initialPrompt: prompt,
      nonce: Date.now(),
    });
    setChatOpen(true);
    setMobileMenuOpen(false);
  };

  return (
    <div className="min-h-screen flex flex-col">
      {/* Barra Superior de Disponibilidad en Tiempo Real */}
      <aside
        className="bg-petroleo text-marfil text-[11px] sm:text-xs py-2 px-3 sm:px-4 text-center tracking-wide font-medium flex items-center justify-center gap-2.5 border-b border-petroleo-light"
        aria-label="Estado de agenda digital"
      >
        <span className="inline-flex items-center gap-1.5 text-emerald-300 font-semibold">
          <span className="w-2 h-2 rounded-full bg-emerald-400 animate-ping" />
          <span>{calendarStatusLabel}</span>
        </span>
        <span className="hidden md:inline text-slate-300">
          · Atención Boutique en Barranquilla
        </span>
        <a
          href={createWhatsAppUrl(
            "Hola Dr. Carlos Buelvas, deseo consultar disponibilidad."
          )}
          target="_blank"
          rel="noopener noreferrer"
          className="hidden sm:inline-flex items-center gap-1 font-bold text-dorado hover:underline ml-1"
        >
          WhatsApp: {CLINIC_INFO.whatsappFormatted}
        </a>
        <Link
          href="/admin"
          className="hidden lg:inline-flex items-center gap-1 ml-3 px-2.5 py-0.5 rounded-full bg-white/10 hover:bg-white/20 text-[10px] text-slate-200 transition-colors"
        >
          <Lock className="w-3 h-3" />
          Panel Clínico
        </Link>
      </aside>

      {/* Header Sticky con Glassmorphism */}
      <header className="sticky top-0 z-40 glass-panel border-b border-slate-200/80 transition-all">
        <div className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8 h-16 sm:h-20 flex items-center justify-between">
          <a
            href="#"
            className="group flex flex-col items-start rounded-xl p-1 max-w-[225px] sm:max-w-none"
          >
            <div className="flex items-center gap-2">
              <span className="font-display text-xl sm:text-2xl lg:text-3xl font-semibold tracking-tight text-petroleo group-hover:text-dorado-dark transition-colors truncate">
                {CLINIC_INFO.doctorName}
              </span>
              <span className="text-[9px] font-sans tracking-widest text-petroleo font-bold uppercase px-2 py-0.5 rounded-full bg-dorado-light border border-dorado/40 shrink-0">
                Estética Dental
              </span>
            </div>
            <span className="text-[9px] sm:text-[10px] tracking-wider sm:tracking-[0.18em] uppercase text-carbon-muted -mt-0.5 font-medium truncate w-full">
              Rehabilitación Oral & Lentes Cerámicos · Barranquilla
            </span>
          </a>

          <nav
            className="hidden lg:flex items-center gap-6 xl:gap-7 text-sm font-medium text-carbon-muted"
            aria-label="Navegación principal"
          >
            <a href="#tratamientos" className="hover:text-petroleo transition-colors">
              Tratamientos
            </a>
            <a href="#antes-despues" className="hover:text-petroleo transition-colors">
              Casos Clínicos
            </a>
            <a href="#doctor" className="hover:text-petroleo transition-colors">
              El Especialista
            </a>
            <a href="#calculador" className="hover:text-petroleo transition-colors">
              Calculador 3D
            </a>
            <a href="#ubicacion" className="hover:text-petroleo transition-colors">
              Ubicación
            </a>
          </nav>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => openAssistantWithContext()}
              className="shimmer-luxury inline-flex items-center gap-1.5 px-3.5 sm:px-4 py-2 sm:py-2.5 rounded-full bg-petroleo text-white hover:bg-petroleo-dark text-[11px] sm:text-xs font-bold tracking-wide transition-all shadow-clinical cursor-pointer"
            >
              <CalendarCheck className="w-3.5 h-3.5 text-dorado" />
              <span className="hidden sm:inline">Agendar con IA</span>
              <span className="sm:hidden">Agendar IA</span>
            </button>

            <a
              href={createWhatsAppUrl(
                "Hola Dr. Carlos Buelvas, estoy visitando su página web y quisiera agendar una valoración."
              )}
              target="_blank"
              rel="noopener noreferrer"
              className="hidden sm:inline-flex items-center gap-1.5 px-3.5 py-2.5 rounded-full bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold transition-all shadow-xs"
            >
              <MessageCircle className="w-3.5 h-3.5" />
              <span>WhatsApp</span>
            </a>

            <button
              type="button"
              onClick={() => setMobileMenuOpen(true)}
              className="lg:hidden p-2 rounded-xl text-petroleo hover:bg-slate-100 border border-slate-200 bg-white"
              aria-label="Abrir menú móvil"
            >
              <Menu className="w-5 h-5" />
            </button>
          </div>
        </div>
      </header>

      {/* Drawer Móvil */}
      {mobileMenuOpen && (
        <div className="fixed inset-0 z-50 bg-petroleo/70 backdrop-blur-sm lg:hidden flex justify-end">
          <div className="w-[86vw] max-w-[360px] bg-white h-full shadow-drawer flex flex-col">
            <div className="p-5 bg-petroleo text-white flex items-center justify-between">
              <div>
                <h3 className="font-display text-base font-bold">
                  {CLINIC_INFO.doctorName}
                </h3>
                <p className="text-[10px] text-dorado font-bold uppercase tracking-widest">
                  Agenda Digital 24/7
                </p>
              </div>
              <button
                type="button"
                onClick={() => setMobileMenuOpen(false)}
                className="p-2 rounded-full bg-white/10 text-white"
                aria-label="Cerrar menú"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto p-4 space-y-2">
              {[
                { href: "#tratamientos", label: "Tratamientos Odontológicos", emoji: "🦷" },
                { href: "#calculador", label: "Calculador de Sonrisa 3D", emoji: "✨" },
                { href: "#doctor", label: "Dr. Carlos Buelvas", emoji: "👨‍⚕️" },
                { href: "#antes-despues", label: "Casos Clínicos Reales", emoji: "💎" },
                { href: "#ubicacion", label: "Ubicación & Horarios", emoji: "📍" },
                { href: "#faq", label: "Preguntas Frecuentes", emoji: "❓" },
              ].map((item) => (
                <a
                  key={item.href}
                  href={item.href}
                  onClick={() => setMobileMenuOpen(false)}
                  className="flex items-center gap-3 p-3 rounded-2xl bg-marfil border border-slate-200 text-sm font-semibold text-petroleo"
                >
                  <span>{item.emoji}</span>
                  <span>{item.label}</span>
                </a>
              ))}
              <Link
                href="/admin"
                onClick={() => setMobileMenuOpen(false)}
                className="flex items-center gap-3 p-3 rounded-2xl bg-slate-100 border border-slate-200 text-sm font-semibold text-petroleo"
              >
                <Lock className="w-4 h-4" />
                <span>Dashboard Clínico (/admin)</span>
              </Link>
            </div>

            <div className="p-4 border-t border-slate-200 space-y-2.5 bg-slate-50">
              <button
                type="button"
                onClick={() => openAssistantWithContext()}
                className="w-full py-3 px-4 rounded-2xl bg-petroleo text-white font-bold text-xs uppercase tracking-wider flex items-center justify-center gap-2"
              >
                <CalendarCheck className="w-4 h-4 text-dorado" />
                <span>Agendar Cita con Asistente IA</span>
              </button>
              <a
                href={createWhatsAppUrl(
                  "Hola Dr. Carlos Buelvas, quisiera agendar una cita."
                )}
                target="_blank"
                rel="noopener noreferrer"
                className="w-full py-3 px-4 rounded-2xl bg-emerald-600 text-white font-bold text-xs uppercase tracking-wider flex items-center justify-center gap-2"
              >
                <MessageCircle className="w-4 h-4" />
                <span>WhatsApp Oficial</span>
              </a>
            </div>
          </div>
        </div>
      )}

      <main className="flex-1">
        {/* 1. HERO SECTION */}
        <section className="relative pt-8 pb-16 sm:pt-14 sm:pb-24 overflow-hidden bg-gradient-to-b from-marfil via-white to-marfil">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
              <div className="lg:col-span-7 space-y-5 sm:space-y-7 text-center lg:text-left">
                <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-emerald-50 border border-emerald-200 text-petroleo text-[11px] sm:text-xs font-bold">
                  <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
                  <span>{calendarStatusLabel}</span>
                </div>

                <h1 className="font-display text-3xl sm:text-5xl md:text-6xl text-petroleo leading-[1.12] tracking-tight font-medium">
                  El arte del diseño de sonrisa con{" "}
                  <span className="italic font-normal text-dorado-dark">
                    precisión digital 3D
                  </span>{" "}
                  y armonía facial.
                </h1>

                <p className="text-carbon-muted text-sm sm:text-lg leading-relaxed max-w-2xl mx-auto lg:mx-0">
                  Creaciones dentales personalizadas lideradas por el{" "}
                  <strong>Dr. Carlos Buelvas</strong> en Barranquilla. Lentes
                  cerámicos E-Max, implantes guiados 3D, ortodoncia invisible y
                  atención prioritaria de urgencias con agenda digital en tiempo
                  real.
                </p>

                <div className="flex flex-col sm:flex-row flex-wrap items-stretch sm:items-center justify-center lg:justify-start gap-3 pt-1">
                  <button
                    type="button"
                    onClick={() => openAssistantWithContext()}
                    className="shimmer-luxury w-full sm:w-auto px-7 py-4 rounded-full bg-petroleo hover:bg-petroleo-dark text-white text-xs font-bold tracking-wider uppercase transition-all shadow-clinical hover:shadow-clinical-lg flex items-center justify-center gap-2 cursor-pointer"
                  >
                    <CalendarCheck className="w-4 h-4 text-dorado" />
                    <span>Agendar Cita · Asistente IA</span>
                  </button>

                  <button
                    type="button"
                    onClick={() =>
                      openAssistantWithContext(
                        "Valoración Odontológica Personalizada",
                        "Hola, quiero solicitar una valoración odontológica con el Dr. Carlos Buelvas y consultar los horarios disponibles."
                      )
                    }
                    className="w-full sm:w-auto px-6 py-4 rounded-full bg-white hover:bg-dorado-light text-petroleo text-xs font-bold tracking-wider uppercase transition-all border-2 border-dorado/50 flex items-center justify-center gap-2 shadow-xs cursor-pointer"
                  >
                    <Sparkles className="w-4 h-4 text-dorado-dark" />
                    <span>Solicitar Valoración</span>
                  </button>

                  <a
                    href="#calculador"
                    className="w-full sm:w-auto px-6 py-4 rounded-full bg-slate-100 hover:bg-slate-200 text-carbon text-xs font-semibold tracking-wider uppercase transition-all text-center"
                  >
                    Calculador 3D
                  </a>
                </div>

                <div className="pt-6 sm:pt-8 border-t border-slate-200 grid grid-cols-2 sm:grid-cols-4 gap-3 text-center">
                  {CLINIC_INFO.stats.map((stat) => (
                    <div
                      key={stat.label}
                      className="p-3 rounded-2xl bg-white/80 border border-slate-200/70 shadow-xs"
                    >
                      <span className="block font-display text-xl sm:text-2xl font-semibold text-petroleo">
                        {stat.value}
                      </span>
                      <span className="text-[11px] text-carbon-muted font-medium">
                        {stat.label}
                      </span>
                    </div>
                  ))}
                </div>
              </div>

              <div className="lg:col-span-5 relative mt-4 lg:mt-0">
                <div className="relative rounded-3xl overflow-hidden shadow-clinical-float group bg-slate-100 border border-slate-200">
                  <img
                    src="https://images.unsplash.com/photo-1606811841689-23dfddce3e95?auto=format&fit=crop&w=900&q=80"
                    alt="Diseño de sonrisa dental por el Dr. Carlos Buelvas"
                    className="w-full h-[340px] sm:h-[470px] object-cover group-hover:scale-105 transition-transform duration-700"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-petroleo/90 via-petroleo/25 to-transparent" />
                  <div className="absolute bottom-5 left-5 right-5 text-white">
                    <span className="text-[10px] font-bold uppercase tracking-widest text-dorado block mb-1">
                      Excelencia Clínica & Estética
                    </span>
                    <h3 className="font-display text-xl sm:text-2xl font-medium">
                      Naturalidad, Brillo y Simetría Perfecta
                    </h3>
                    <p className="text-xs text-slate-200 mt-1">
                      Planificación digital guiada por tomografía y escáner intraoral 3D.
                    </p>
                    <div className="mt-3 pt-3 border-t border-white/20 flex items-center justify-between">
                      <a
                        href={CLINIC_INFO.instagramUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-xs font-bold text-dorado hover:underline flex items-center gap-1"
                      >
                        <span>{CLINIC_INFO.instagramHandle}</span>
                        <ArrowUpRight className="w-3.5 h-3.5" />
                      </a>
                      <span className="text-[10px] uppercase font-bold text-emerald-300 bg-petroleo/80 px-2.5 py-0.5 rounded-full border border-emerald-500/30">
                        Garantía Escrita
                      </span>
                    </div>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => openAssistantWithContext()}
                  className="absolute -bottom-4 -left-2 sm:-left-4 bg-white/95 backdrop-blur-md px-4 py-3 rounded-2xl shadow-clinical border border-slate-200 flex items-center gap-3 hover:border-dorado transition-colors cursor-pointer text-left"
                >
                  <div className="w-10 h-10 rounded-full bg-dorado-light flex items-center justify-center text-petroleo">
                    <Sparkles className="w-5 h-5 text-dorado-dark" />
                  </div>
                  <div>
                    <p className="text-xs font-bold text-petroleo uppercase tracking-wider">
                      Recepcionista IA 24/7
                    </p>
                    <p className="text-[11px] text-carbon-muted">
                      Consulta horarios y agenda en 1 min
                    </p>
                  </div>
                </button>
              </div>
            </div>
          </div>
        </section>

        {/* 2. CATÁLOGO DE SERVICIOS CON CONVERSIÓN DIRECTA AL CHATBOT */}
        <section
          id="tratamientos"
          className="py-14 sm:py-24 bg-white border-y border-slate-200/80"
        >
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="max-w-3xl mx-auto text-center mb-10 sm:mb-16">
              <span className="text-xs uppercase tracking-[0.25em] text-dorado-dark font-bold block mb-2">
                Procedimientos de Alta Precisión
              </span>
              <h2 className="font-display text-2xl sm:text-4xl lg:text-5xl font-medium text-petroleo">
                Tratamientos Clínicos Especializados
              </h2>
              <p className="text-xs sm:text-base text-carbon-muted mt-3">
                Selecciona un tratamiento y agenda directamente con nuestra
                Recepcionista IA conectada en tiempo real a la agenda del{" "}
                <strong>Dr. Carlos Buelvas</strong>.
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 sm:gap-8">
              {initialServices.map((service) => (
                <article
                  key={service.id}
                  className="bg-marfil rounded-3xl overflow-hidden border border-slate-200 shadow-clinical hover:shadow-clinical-lg transition-all duration-300 flex flex-col group"
                >
                  <div className="relative h-52 overflow-hidden bg-slate-200">
                    <img
                      src={service.image}
                      alt={service.name}
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                    />
                    <span
                      className={`absolute top-3.5 left-3.5 text-[10px] font-bold uppercase tracking-widest px-3 py-1 rounded-full border ${
                        service.isUrgent
                          ? "bg-red-600 text-white border-red-400"
                          : "bg-petroleo/90 text-dorado border-dorado/30"
                      }`}
                    >
                      {service.badge}
                    </span>

                    {service.isPromo && service.promoLabel && (
                      <span className="absolute top-3.5 right-3.5 bg-turquesa text-white text-[10px] font-bold uppercase tracking-wider px-2.5 py-1 rounded-full shadow-xs">
                        {service.promoLabel}
                      </span>
                    )}
                  </div>

                  <div className="p-6 flex-1 flex flex-col justify-between space-y-4">
                    <div>
                      <span className="text-[10px] font-bold text-dorado-dark uppercase tracking-widest block mb-1">
                        {service.subtitle}
                      </span>
                      <h3 className="font-display text-xl font-bold text-petroleo leading-snug">
                        {service.name}
                      </h3>
                      <p className="text-xs text-carbon-muted mt-2 leading-relaxed">
                        {service.description}
                      </p>
                    </div>

                    <div className="space-y-1.5 pt-2 border-t border-slate-200/80">
                      {service.benefits.slice(0, 2).map((b) => (
                        <div
                          key={b}
                          className="flex items-start gap-2 text-xs text-carbon-muted"
                        >
                          <Check className="w-3.5 h-3.5 text-emerald-600 shrink-0 mt-0.5" />
                          <span>{b}</span>
                        </div>
                      ))}
                    </div>

                    <div className="pt-3 border-t border-slate-200/80 space-y-3">
                      <div className="flex items-center justify-between text-xs">
                        <span className="inline-flex items-center gap-1 text-carbon-muted font-medium">
                          <Clock className="w-3.5 h-3.5 text-turquesa" />
                          {service.durationLabel}
                        </span>
                        <strong className="text-petroleo font-bold">
                          {service.priceLabel}
                        </strong>
                      </div>

                      <button
                        type="button"
                        onClick={() =>
                          openAssistantWithContext(
                            service.name,
                            `Hola, quiero agendar una cita / solicitar valoración para ${service.name} (${service.durationMinutes} min).`
                          )
                        }
                        className={`w-full py-3 px-4 rounded-full text-xs font-bold uppercase tracking-wider transition-all flex items-center justify-center gap-2 cursor-pointer shadow-xs ${
                          service.isUrgent
                            ? "bg-red-600 hover:bg-red-700 text-white"
                            : "bg-petroleo hover:bg-dorado hover:text-petroleo text-white"
                        }`}
                      >
                        <CalendarCheck className="w-4 h-4" />
                        <span>
                          {service.isUrgent
                            ? "Solicitar Atención Urgente"
                            : "Agendar Cita / Valoración"}
                        </span>
                      </button>
                    </div>
                  </div>
                </article>
              ))}
            </div>
          </div>
        </section>

        {/* 3. CALCULADOR INTERACTIVO DE SONRISA 3D */}
        <SmileQuiz onOpenChatWithContext={openAssistantWithContext} />

        {/* 4. PERFIL DEL ESPECIALISTA */}
        <section
          id="doctor"
          className="py-14 sm:py-24 bg-white border-b border-slate-200/80"
        >
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center">
              <div className="lg:col-span-5 relative">
                <div className="rounded-3xl overflow-hidden shadow-clinical-lg border border-slate-200 bg-slate-900 relative">
                  <img
                    src="/assets/dr-carlos-buelvas.jpg"
                    alt="Dr. Carlos Buelvas en atención clínica personalizada"
                    className="w-full h-[380px] sm:h-[500px] object-cover"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-petroleo/85 via-transparent to-transparent opacity-75" />
                  <div className="absolute bottom-4 left-4 right-4 bg-white/95 backdrop-blur-md rounded-2xl p-3 border border-dorado/30 flex items-center justify-between gap-2">
                    <div>
                      <p className="text-[10px] font-bold text-dorado-dark uppercase tracking-wider">
                        Atención Clínica Real
                      </p>
                      <p className="text-xs font-semibold text-petroleo">
                        Dr. Carlos Buelvas en consulta
                      </p>
                    </div>
                    <span className="text-[10px] font-bold px-2.5 py-1 rounded-full bg-turquesa/10 text-turquesa border border-turquesa/30">
                      CB Estética Dental
                    </span>
                  </div>
                </div>
              </div>

              <div className="lg:col-span-7 space-y-5">
                <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-dorado-light border border-dorado/30 text-petroleo text-xs tracking-wider uppercase font-bold">
                  <ShieldCheck className="w-4 h-4 text-dorado-dark" />
                  <span>Dirección Clínica Personalizada</span>
                </div>

                <h2 className="font-display text-3xl sm:text-4xl lg:text-5xl font-medium text-petroleo">
                  {CLINIC_INFO.doctorName}
                </h2>
                <p className="text-xs sm:text-sm font-semibold text-dorado-dark uppercase tracking-wider">
                  {CLINIC_INFO.specialty}
                </p>

                <p className="text-carbon-muted text-sm sm:text-base leading-relaxed">
                  {CLINIC_INFO.bio}
                </p>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-2 border-t border-slate-100">
                  <div className="p-4 rounded-2xl bg-marfil border border-slate-200/70">
                    <strong className="text-xs font-bold text-petroleo block uppercase">
                      🔬 Mínima Invasión
                    </strong>
                    <span className="text-[11px] text-carbon-muted">
                      Preservación máxima del esmalte natural.
                    </span>
                  </div>
                  <div className="p-4 rounded-2xl bg-marfil border border-slate-200/70">
                    <strong className="text-xs font-bold text-petroleo block uppercase">
                      💻 Flujo Digital 3D
                    </strong>
                    <span className="text-[11px] text-carbon-muted">
                      Escáner intraoral sin moldes incómodos.
                    </span>
                  </div>
                  <div className="p-4 rounded-2xl bg-marfil border border-slate-200/70">
                    <strong className="text-xs font-bold text-petroleo block uppercase">
                      🤝 1 Paciente por Turno
                    </strong>
                    <span className="text-[11px] text-carbon-muted">
                      Atención VIP sin salas abarrotadas.
                    </span>
                  </div>
                </div>

                <div className="pt-2 flex flex-col sm:flex-row gap-3">
                  <button
                    type="button"
                    onClick={() =>
                      openAssistantWithContext(
                        "Diseño de Sonrisa en Lentes Cerámicos",
                        "Hola, quiero agendar una consulta directa con el Dr. Carlos Buelvas."
                      )
                    }
                    className="px-7 py-3.5 rounded-full bg-petroleo hover:bg-petroleo-dark text-white font-bold text-xs tracking-wider uppercase transition-colors cursor-pointer"
                  >
                    Agendar con el Doctor
                  </button>
                  <a
                    href={CLINIC_INFO.instagramUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="px-6 py-3.5 rounded-full bg-slate-100 hover:bg-slate-200 text-carbon font-semibold text-xs tracking-wider uppercase transition-colors flex items-center justify-center gap-1.5"
                  >
                    <span>Instagram {CLINIC_INFO.instagramHandle}</span>
                    <ArrowUpRight className="w-4 h-4" />
                  </a>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* 5. CASOS CLÍNICOS */}
        <section id="antes-despues" className="py-14 sm:py-24 bg-marfil">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="max-w-3xl mx-auto text-center mb-10 sm:mb-16">
              <span className="text-xs uppercase tracking-[0.25em] text-dorado-dark font-bold block mb-2">
                Transformaciones Reales
              </span>
              <h2 className="font-display text-2xl sm:text-4xl lg:text-5xl font-medium text-petroleo">
                Galería de Casos Clínicos
              </h2>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 sm:gap-8">
              {CLINICAL_CASES.map((item) => (
                <div
                  key={item.id}
                  className="bg-white rounded-3xl overflow-hidden border border-slate-200 shadow-clinical group flex flex-col"
                >
                  <div className="relative h-60 overflow-hidden">
                    <img
                      src={item.image}
                      alt={item.title}
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                    />
                    <div
                      className={`absolute top-4 left-4 ${item.badgeClass} text-[10px] font-bold uppercase tracking-widest px-3 py-1 rounded-full`}
                    >
                      {item.badge}
                    </div>
                  </div>
                  <div className="p-6 flex-1 flex flex-col justify-between space-y-4">
                    <div>
                      <h4 className="font-display text-lg font-bold text-petroleo">
                        {item.title}
                      </h4>
                      <p className="text-xs text-carbon-muted mt-2 leading-relaxed">
                        {item.description}
                      </p>
                    </div>
                    <div className="pt-3 border-t border-slate-100 flex items-center justify-between">
                      <span className="text-[11px] font-bold text-dorado-dark">
                        {item.meta}
                      </span>
                      <button
                        type="button"
                        onClick={() =>
                          openAssistantWithContext(
                            item.treatmentContext,
                            `Vi el caso clínico "${item.title}" y me gustaría agendar una valoración para ${item.treatmentContext}.`
                          )
                        }
                        className="text-xs font-bold text-petroleo hover:text-turquesa transition-colors cursor-pointer"
                      >
                        Agendar similar →
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* 6. PREGUNTAS FRECUENTES */}
        <section
          id="faq"
          className="py-14 sm:py-24 bg-white border-t border-slate-200/80"
        >
          <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="text-center mb-10">
              <span className="text-xs uppercase tracking-widest text-dorado-dark font-bold block mb-1">
                Resolución de Dudas
              </span>
              <h2 className="font-display text-2xl sm:text-4xl font-medium text-petroleo">
                Preguntas Frecuentes de Pacientes
              </h2>
            </div>

            <div className="space-y-3">
              {CLINIC_FAQS.map((faq, idx) => {
                const isOpen = openFaqIdx === idx;
                return (
                  <div
                    key={faq.question}
                    className="border border-slate-200 rounded-2xl overflow-hidden bg-marfil"
                  >
                    <button
                      type="button"
                      onClick={() => setOpenFaqIdx(isOpen ? null : idx)}
                      className="w-full px-5 py-4 text-left font-display text-sm sm:text-base font-semibold text-petroleo flex items-center justify-between gap-4 cursor-pointer"
                    >
                      <span>{faq.question}</span>
                      <ChevronDown
                        className={`w-5 h-5 text-dorado-dark shrink-0 transition-transform ${
                          isOpen ? "rotate-180" : ""
                        }`}
                      />
                    </button>
                    {isOpen && (
                      <div className="px-5 pb-5 pt-3 text-xs sm:text-sm text-carbon-muted leading-relaxed border-t border-slate-200/70">
                        {faq.answer}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        </section>

        {/* 7. UBICACIÓN Y HORARIOS */}
        <section
          id="ubicacion"
          className="py-14 sm:py-24 bg-marfil border-t border-slate-200/80"
        >
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
              <div className="lg:col-span-6 space-y-5">
                <span className="text-xs uppercase tracking-widest text-dorado-dark font-bold block">
                  Consultorio Exclusivo
                </span>
                <h2 className="font-display text-2xl sm:text-4xl font-medium text-petroleo">
                  Ubicación & Horarios en Barranquilla
                </h2>
                <p className="text-xs sm:text-sm text-carbon-muted leading-relaxed">
                  Ubicados en el epicentro médico del norte de Barranquilla, con
                  atención privada por cita previa y parqueadero vigilado.
                </p>

                <div className="space-y-3.5 pt-2">
                  <div className="flex items-start gap-3">
                    <MapPin className="w-5 h-5 text-turquesa shrink-0 mt-0.5" />
                    <div>
                      <strong className="text-xs sm:text-sm text-petroleo font-bold block">
                        Dirección:
                      </strong>
                      <span className="text-xs sm:text-sm text-carbon-muted">
                        {CLINIC_INFO.address}
                      </span>
                    </div>
                  </div>
                  <div className="flex items-start gap-3">
                    <Clock className="w-5 h-5 text-turquesa shrink-0 mt-0.5" />
                    <div>
                      <strong className="text-xs sm:text-sm text-petroleo font-bold block">
                        Horario de Agenda Digital:
                      </strong>
                      <span className="text-xs sm:text-sm text-carbon-muted block">
                        {CLINIC_INFO.scheduleSummary.weekdays}
                      </span>
                      <span className="text-xs sm:text-sm text-carbon-muted block">
                        {CLINIC_INFO.scheduleSummary.saturday}
                      </span>
                    </div>
                  </div>
                  <div className="flex items-start gap-3">
                    <Phone className="w-5 h-5 text-turquesa shrink-0 mt-0.5" />
                    <div>
                      <strong className="text-xs sm:text-sm text-petroleo font-bold block">
                        Teléfono & WhatsApp Oficial:
                      </strong>
                      <span className="text-xs sm:text-sm text-carbon-muted">
                        {CLINIC_INFO.whatsappFormatted} · {CLINIC_INFO.email}
                      </span>
                    </div>
                  </div>
                </div>

                <div className="pt-3 flex flex-col sm:flex-row gap-3">
                  <button
                    type="button"
                    onClick={() => openAssistantWithContext()}
                    className="px-6 py-3.5 rounded-full bg-petroleo text-white text-xs font-bold uppercase tracking-wider hover:bg-petroleo-dark transition-colors cursor-pointer"
                  >
                    Consultar Horarios con IA
                  </button>
                  <a
                    href={CLINIC_INFO.mapsUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="px-6 py-3.5 rounded-full bg-white border border-slate-300 text-petroleo text-xs font-semibold uppercase tracking-wider hover:bg-slate-50 transition-colors flex items-center justify-center gap-1.5"
                  >
                    <span>Abrir en Google Maps</span>
                    <ArrowUpRight className="w-4 h-4" />
                  </a>
                </div>
              </div>

              <div className="lg:col-span-6">
                <div className="rounded-3xl overflow-hidden shadow-clinical border border-slate-200 relative bg-white p-2">
                  <img
                    src="https://images.unsplash.com/photo-1629909615184-74f495363b67?auto=format&fit=crop&w=900&q=80"
                    alt="Consultorio odontológico Dr. Carlos Buelvas en Barranquilla"
                    className="w-full h-64 sm:h-96 object-cover rounded-2xl"
                  />
                  <div className="absolute bottom-5 left-5 right-5 bg-petroleo/90 backdrop-blur-md p-4 rounded-xl text-white text-xs flex items-center justify-between gap-2">
                    <div>
                      <strong className="block font-bold">
                        Medical Center Altos de Riomar
                      </strong>
                      <span className="text-slate-300">
                        Consultorio 402 · Barranquilla, Atlántico
                      </span>
                    </div>
                    <a
                      href={CLINIC_INFO.mapsUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="px-3.5 py-1.5 rounded-full bg-dorado text-white font-bold text-[11px] hover:bg-dorado-dark transition-colors shrink-0"
                    >
                      Cómo llegar
                    </a>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>
      </main>

      {/* Footer */}
      <footer className="bg-petroleo text-white pt-12 pb-20 sm:pb-10 border-t border-petroleo-light">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-6 pb-8 border-b border-white/10">
            <div className="space-y-2 max-w-md">
              <div className="flex items-center gap-2">
                <span className="font-display text-2xl font-semibold">
                  {CLINIC_INFO.doctorName}
                </span>
                <span className="text-[11px] px-2.5 py-0.5 rounded-full bg-white/10 text-dorado">
                  v3.0
                </span>
              </div>
              <p className="text-xs text-slate-300 leading-relaxed">
                Odontología Especializada, Rehabilitación Oral y Diseño de
                Sonrisa 3D. {CLINIC_INFO.registrationNumber}.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-3">
              <button
                type="button"
                onClick={() => openAssistantWithContext()}
                className="px-4 py-2 rounded-full bg-dorado text-petroleo text-xs font-bold hover:bg-dorado-light transition-colors cursor-pointer"
              >
                Abrir Recepcionista IA
              </button>
              <Link
                href="/admin"
                className="px-4 py-2 rounded-full bg-white/10 hover:bg-white/20 text-white text-xs font-semibold flex items-center gap-1.5 transition-colors"
              >
                <Lock className="w-3.5 h-3.5" />
                <span>Dashboard Clínico (/admin)</span>
              </Link>
            </div>
          </div>

          <div className="pt-6 flex flex-col sm:flex-row items-center justify-between text-[11px] text-slate-400 gap-2">
            <p>
              © {new Date().getFullYear()} {CLINIC_INFO.doctorName} · Barranquilla,
              Colombia.
            </p>
            <p className="text-emerald-300 font-medium">{calendarStatusLabel}</p>
          </div>
        </div>
      </footer>

      {/* Botones Flotantes (WhatsApp Business + Recepcionista IA) */}
      <div className="fixed bottom-4 sm:bottom-6 right-4 sm:right-6 z-40 flex flex-col items-end gap-2.5">
        <a
          href={createWhatsAppUrl(
            "Hola Dr. Carlos Buelvas, quisiera agendar una cita de valoración."
          )}
          target="_blank"
          rel="noopener noreferrer"
          className="w-12 h-12 rounded-full bg-emerald-600 hover:bg-emerald-700 text-white flex items-center justify-center shadow-clinical-float hover:scale-105 transition-all"
          title={`WhatsApp Oficial (${CLINIC_INFO.whatsappFormatted})`}
          aria-label="WhatsApp Business Oficial"
        >
          <MessageCircle className="w-6 h-6" />
        </a>

        <button
          type="button"
          onClick={() => openAssistantWithContext()}
          className="px-4 py-3 rounded-full bg-petroleo hover:bg-petroleo-dark text-white flex items-center gap-2 shadow-clinical-float border border-dorado/40 hover:scale-105 transition-all cursor-pointer"
          title="Abrir Recepcionista IA"
        >
          <span className="w-2.5 h-2.5 rounded-full bg-emerald-400 animate-ping" />
          <Sparkles className="w-4 h-4 text-dorado" />
          <span className="text-xs font-bold uppercase tracking-wider">
            Agendar con IA
          </span>
        </button>
      </div>

      {/* Drawer del Chatbot IA */}
      <ChatbotDrawer
        isOpen={chatOpen}
        onClose={() => setChatOpen(false)}
        contextTrigger={chatTrigger}
        calendarModeLabel={calendarStatusLabel}
      />
    </div>
  );
}
