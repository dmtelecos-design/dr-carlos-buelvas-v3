"use client";

import { useState } from "react";
import { Sparkles, Check, RotateCcw, CalendarCheck, MessageCircle } from "lucide-react";
import { createWhatsAppUrl } from "@/lib/clinic-config";

interface SmileQuizProps {
  onOpenChatWithContext: (treatment: string, contextMessage: string) => void;
}

const RECOMMENDATIONS: Record<
  string,
  { title: string; serviceName: string; desc: string }
> = {
  color: {
    title: "Limpieza Profunda + Blanqueamiento Láser",
    serviceName: "Limpieza Profunda & Blanqueamiento Láser",
    desc: "Ideal para aclarar de 4 a 6 tonos, eliminar manchas y devolver la luminosidad natural sin sensibilidad dental.",
  },
  alineacion: {
    title: "Ortodoncia Invisible con Alineadores 3D",
    serviceName: "Ortodoncia Invisible & Alineadores 3D",
    desc: "Corrección estética milimétrica sin brackets metálicos, cómoda y 100% removible para comer y sonreír.",
  },
  desgaste: {
    title: "Diseño de Sonrisa en Lentes Cerámicos E-Max",
    serviceName: "Diseño de Sonrisa en Lentes Cerámicos",
    desc: "Recupera la longitud, volumen y armonía juvenil de tus dientes con micro-preparación de mínima invasión.",
  },
  perdida: {
    title: "Implantes Dentales Guiados por Computador 3D",
    serviceName: "Implantes Dentales Guiados 3D",
    desc: "Reemplazo anatómico de titanio biocompatible con fuerza masticatoria idéntica al diente natural.",
  },
};

export function SmileQuiz({ onOpenChatWithContext }: SmileQuizProps) {
  const [step, setStep] = useState<number>(1);
  const [goal, setGoal] = useState<string>("desgaste");
  const [goalLabel, setGoalLabel] = useState<string>(
    "Corregir bordes rotos o desgaste por bruxismo"
  );
  const [timeline, setTimeline] = useState<string>("Inmediato (Este mismo mes)");
  const [hasFiles, setHasFiles] = useState<string>(
    "No, prefiero tomar escaneo 3D en el consultorio"
  );
  const [showResult, setShowResult] = useState<boolean>(false);

  const rec = RECOMMENDATIONS[goal] || RECOMMENDATIONS.desgaste;

  const handleComplete = async () => {
    setShowResult(true);
  };

  const whatsappMessage =
    `✨ *PRE-VALORACIÓN VIRTUAL 3D — DR. CARLOS BUELVAS*\n\n` +
    `Hola Dr. Carlos Buelvas, completé el calculador de sonrisa en su web:\n` +
    `• *Objetivo:* ${goalLabel}\n` +
    `• *Tratamiento sugerido:* ${rec.title}\n` +
    `• *Plazo deseado:* ${timeline}\n` +
    `• *Ayudas diagnósticas:* ${hasFiles}\n\n` +
    `Quisiera agendar una cita de valoración personalizada.`;

  const aiContextMessage =
    `Completé el Calculador de Sonrisa 3D y quiero agendar una cita para ${rec.serviceName}. ` +
    `Mi objetivo es: ${goalLabel}. Plazo: ${timeline}. Diagnóstico previo: ${hasFiles}.`;

  const reset = () => {
    setStep(1);
    setShowResult(false);
  };

  return (
    <section
      id="calculador"
      className="py-14 sm:py-24 bg-gradient-to-b from-marfil to-slate-50 relative overflow-hidden"
    >
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="bg-white rounded-3xl border border-slate-200 shadow-clinical-lg p-6 sm:p-12 relative">
          <div className="text-center mb-6 sm:mb-8">
            <span className="inline-flex items-center gap-1.5 text-[11px] sm:text-xs uppercase tracking-widest text-dorado-dark font-bold mb-1">
              <Sparkles className="w-3.5 h-3.5" />
              Pre-Valoración Virtual
            </span>
            <h3 className="font-display text-2xl sm:text-3xl lg:text-4xl font-medium text-petroleo">
              Calculador Interactivo de Sonrisa
            </h3>
            <p className="text-xs sm:text-sm text-carbon-muted mt-2 max-w-lg mx-auto">
              Descubre en 3 sencillos pasos el tratamiento ideal para tu fisonomía
              y agenda directamente con nuestra Recepcionista IA.
            </p>

            {!showResult && (
              <>
                <div className="w-full bg-slate-100 rounded-full h-2 mt-5 sm:mt-6 overflow-hidden">
                  <div
                    className="bg-dorado h-2 rounded-full transition-all duration-300"
                    style={{ width: `${(step / 3) * 100}%` }}
                  />
                </div>
                <span className="text-[10px] sm:text-[11px] font-bold text-carbon-muted uppercase tracking-wider block mt-2">
                  Paso {step} de 3
                </span>
              </>
            )}
          </div>

          {!showResult ? (
            <div>
              {step === 1 && (
                <div className="space-y-4">
                  <h4 className="font-display text-base sm:text-lg font-bold text-petroleo text-center">
                    ¿Qué es lo principal que te gustaría mejorar en tu sonrisa?
                  </h4>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    {[
                      {
                        key: "color",
                        icon: "✨",
                        title: "Color, Manchas & Limpieza",
                        sub: "Aclarar tonos y hacer limpieza profunda ultrasónica.",
                        label: "Aclarar color, limpieza profunda y eliminar manchas",
                      },
                      {
                        key: "alineacion",
                        icon: "🌿",
                        title: "Alineación Dental",
                        sub: "Corregir apiñamiento o espacios con placas invisibles.",
                        label: "Alinear dientes sin brackets metálicos",
                      },
                      {
                        key: "desgaste",
                        icon: "💎",
                        title: "Diseño de Sonrisa / Lentes E-Max",
                        sub: "Recuperar simetría, brillo y bordes desgastados.",
                        label: "Corregir bordes rotos o renovar diseño de sonrisa",
                      },
                      {
                        key: "perdida",
                        icon: "🔩",
                        title: "Piezas Dentales Faltantes",
                        sub: "Implantes de titanio 3D con fuerza masticatoria total.",
                        label: "Reemplazar piezas dentales faltantes con implantes",
                      },
                    ].map((opt) => {
                      const active = goal === opt.key;
                      return (
                        <button
                          key={opt.key}
                          type="button"
                          onClick={() => {
                            setGoal(opt.key);
                            setGoalLabel(opt.label);
                          }}
                          className={`p-4 rounded-2xl border-2 transition-all text-left flex items-start gap-3 ${
                            active
                              ? "border-dorado bg-dorado/10 ring-2 ring-dorado/40"
                              : "border-slate-200 hover:border-dorado/60"
                          }`}
                        >
                          <span className="text-2xl shrink-0">{opt.icon}</span>
                          <div>
                            <strong className="block text-xs sm:text-sm text-petroleo font-bold">
                              {opt.title}
                            </strong>
                            <span className="text-[11px] sm:text-xs text-carbon-muted">
                              {opt.sub}
                            </span>
                          </div>
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}

              {step === 2 && (
                <div className="space-y-4">
                  <h4 className="font-display text-base sm:text-lg font-bold text-petroleo text-center">
                    ¿En qué plazo te gustaría iniciar tu tratamiento?
                  </h4>
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                    {[
                      {
                        icon: "⚡",
                        title: "Inmediato",
                        sub: "Este mismo mes",
                        value: "Inmediato (Este mismo mes)",
                      },
                      {
                        icon: "🗓️",
                        title: "1 a 3 Meses",
                        sub: "Planificando presupuesto",
                        value: "En 1 a 3 meses",
                      },
                      {
                        icon: "💍",
                        title: "Evento / Viaje",
                        sub: "Fecha fija especial",
                        value: "Planificando para un evento o viaje",
                      },
                    ].map((opt) => {
                      const active = timeline === opt.value;
                      return (
                        <button
                          key={opt.value}
                          type="button"
                          onClick={() => setTimeline(opt.value)}
                          className={`p-5 rounded-2xl border-2 transition-all text-center ${
                            active
                              ? "border-dorado bg-dorado/10 ring-2 ring-dorado/40"
                              : "border-slate-200 hover:border-dorado/60"
                          }`}
                        >
                          <span className="text-2xl block mb-1">{opt.icon}</span>
                          <strong className="block text-xs sm:text-sm text-petroleo font-bold">
                            {opt.title}
                          </strong>
                          <span className="text-[11px] sm:text-xs text-carbon-muted">
                            {opt.sub}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}

              {step === 3 && (
                <div className="space-y-4">
                  <h4 className="font-display text-base sm:text-lg font-bold text-petroleo text-center">
                    ¿Dispones de fotos de tu sonrisa o radiografías previas?
                  </h4>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    {[
                      {
                        icon: "📱",
                        title: "Sí, las tengo en mi celular",
                        sub: "Puedo enviarlas para pre-valoración virtual.",
                        value: "Sí, tengo fotos/radiografías en mi celular",
                      },
                      {
                        icon: "🏥",
                        title: "No, requiero valoración física",
                        sub: "Prefiero tomar escaneo 3D directo en el consultorio.",
                        value: "No, prefiero tomar escaneo 3D en el consultorio",
                      },
                    ].map((opt) => {
                      const active = hasFiles === opt.value;
                      return (
                        <button
                          key={opt.value}
                          type="button"
                          onClick={() => setHasFiles(opt.value)}
                          className={`p-5 rounded-2xl border-2 transition-all text-left flex items-center gap-3 ${
                            active
                              ? "border-dorado bg-dorado/10 ring-2 ring-dorado/40"
                              : "border-slate-200 hover:border-dorado/60"
                          }`}
                        >
                          <span className="text-3xl shrink-0">{opt.icon}</span>
                          <div>
                            <strong className="block text-xs sm:text-sm text-petroleo font-bold">
                              {opt.title}
                            </strong>
                            <span className="text-[11px] sm:text-xs text-carbon-muted">
                              {opt.sub}
                            </span>
                          </div>
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}

              <div className="flex items-center justify-between pt-6 sm:pt-8 border-t border-slate-100 mt-6">
                <button
                  type="button"
                  onClick={() => setStep((s) => Math.max(1, s - 1))}
                  disabled={step === 1}
                  className="px-4 py-2.5 rounded-full text-xs font-semibold uppercase tracking-wider text-carbon-muted hover:text-petroleo disabled:opacity-30 transition-colors"
                >
                  ← Anterior
                </button>
                <button
                  type="button"
                  onClick={() => {
                    if (step < 3) setStep(step + 1);
                    else handleComplete();
                  }}
                  className="px-6 py-3 rounded-full bg-dorado hover:bg-dorado-dark text-white font-bold text-xs uppercase tracking-wider transition-colors shadow-sm cursor-pointer"
                >
                  {step < 3 ? "Siguiente Paso →" : "Ver Diagnóstico Sugerido →"}
                </button>
              </div>
            </div>
          ) : (
            <div className="text-center py-4 space-y-6">
              <div className="w-16 h-16 rounded-full bg-emerald-100 text-emerald-600 flex items-center justify-center mx-auto">
                <Check className="w-8 h-8" />
              </div>
              <div>
                <span className="text-[11px] sm:text-xs uppercase font-bold text-dorado-dark tracking-widest block mb-1">
                  Diagnóstico Preliminar Sugerido
                </span>
                <h4 className="font-display text-xl sm:text-3xl font-bold text-petroleo">
                  {rec.title}
                </h4>
                <p className="text-xs sm:text-sm text-carbon-muted mt-2 max-w-lg mx-auto">
                  {rec.desc}
                </p>
              </div>

              <div className="pt-2 max-w-md mx-auto space-y-3">
                <button
                  type="button"
                  onClick={() =>
                    onOpenChatWithContext(rec.serviceName, aiContextMessage)
                  }
                  className="w-full py-3.5 px-6 rounded-full bg-petroleo hover:bg-petroleo-dark text-white font-bold text-xs sm:text-sm tracking-wide uppercase shadow-clinical hover:shadow-clinical-lg transition-all flex items-center justify-center gap-2 cursor-pointer"
                >
                  <CalendarCheck className="w-4 h-4 text-dorado" />
                  <span>Agendar Cita con Asistente IA</span>
                </button>
                <a
                  href={createWhatsAppUrl(whatsappMessage)}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="w-full py-3 px-6 rounded-full bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs tracking-wide uppercase transition-all flex items-center justify-center gap-2"
                >
                  <MessageCircle className="w-4 h-4" />
                  <span>Enviar Pre-Valoración por WhatsApp</span>
                </a>
                <button
                  type="button"
                  onClick={reset}
                  className="inline-flex items-center gap-1.5 text-xs font-semibold text-carbon-muted hover:text-petroleo underline cursor-pointer pt-1"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  Reiniciar Calculador
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
