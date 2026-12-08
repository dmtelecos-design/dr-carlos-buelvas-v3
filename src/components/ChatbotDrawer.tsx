"use client";

import { useEffect, useRef, useState } from "react";
import {
  CalendarCheck,
  Mic,
  MicOff,
  Send,
  Volume2,
  VolumeX,
  X,
  MessageCircle,
  Clock,
  Sparkles,
} from "lucide-react";
import type { Appointment, TimeSlot } from "@/types/clinic";

export interface ChatContextTrigger {
  treatment?: string;
  initialPrompt: string;
  nonce: number;
}

interface ChatBubble {
  id: string;
  role: "user" | "assistant";
  content: string;
  availableSlots?: { date: string; slots: TimeSlot[] };
  bookedAppointment?: Appointment;
  whatsappConfirmUrl?: string;
  notice?: string;
}

interface ChatbotDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  contextTrigger: ChatContextTrigger | null;
  calendarModeLabel: string;
}

interface SpeechRecognitionAlternativeLike {
  transcript: string;
}

interface SpeechRecognitionResultLike {
  isFinal: boolean;
  0: SpeechRecognitionAlternativeLike;
}

interface SpeechRecognitionEventLike {
  resultIndex: number;
  results: ArrayLike<SpeechRecognitionResultLike>;
}

interface SpeechRecognitionInstance {
  lang: string;
  continuous: boolean;
  interimResults: boolean;
  onstart: (() => void) | null;
  onresult: ((e: SpeechRecognitionEventLike) => void) | null;
  onerror: (() => void) | null;
  onend: (() => void) | null;
  start: () => void;
  stop: () => void;
}

function renderFormattedLines(text: string) {
  const lines = text.split("\n");
  return lines.map((line, lineIdx) => {
    const parts = line.split(/(\*\*[^*]+\*\*)/g);
    return (
      <p key={lineIdx} className={lineIdx > 0 ? "mt-1.5" : ""}>
        {parts.map((part, pIdx) => {
          if (part.startsWith("**") && part.endsWith("**")) {
            return (
              <strong key={pIdx} className="font-semibold text-petroleo">
                {part.slice(2, -2)}
              </strong>
            );
          }
          return <span key={pIdx}>{part}</span>;
        })}
      </p>
    );
  });
}

const WELCOME_MESSAGE: ChatBubble = {
  id: "welcome-1",
  role: "assistant",
  content:
    "¡Hola! Un gusto saludarte. Soy la recepcionista virtual del **Dr. Carlos Buelvas** en Barranquilla.\n\nPuedo consultar nuestra agenda en tiempo real, orientarte sobre tratamientos o agendar tu cita hoy mismo. ¿En qué podemos ayudarte?",
};

export function ChatbotDrawer({
  isOpen,
  onClose,
  contextTrigger,
  calendarModeLabel,
}: ChatbotDrawerProps) {
  const [messages, setMessages] = useState<ChatBubble[]>([WELCOME_MESSAGE]);
  const [input, setInput] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [activeTreatment, setActiveTreatment] = useState<string | undefined>();
  const [autoVoice, setAutoVoice] = useState(false);
  const [isListening, setIsListening] = useState(false);
  const [modeNotice, setModeNotice] = useState<string | undefined>();

  const scrollRef = useRef<HTMLDivElement>(null);
  const recognitionRef = useRef<SpeechRecognitionInstance | null>(null);
  const lastHandledNonceRef = useRef<number>(0);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages, isLoading, isOpen]);

  const speakText = (rawText: string) => {
    if (typeof window === "undefined" || !("speechSynthesis" in window)) return;
    window.speechSynthesis.cancel();
    const clean = rawText.replace(/[*_#`]/g, "").replace(/https?:\/\/\S+/g, "");
    const utterance = new SpeechSynthesisUtterance(clean);
    utterance.lang = "es-CO";
    utterance.rate = 1.02;
    window.speechSynthesis.speak(utterance);
  };

  const sendMessage = async (text: string, overrideTreatment?: string) => {
    const trimmed = text.trim();
    if (!trimmed || isLoading) return;

    const treatmentToSend = overrideTreatment ?? activeTreatment;
    const userMsg: ChatBubble = {
      id: `user-${Date.now()}`,
      role: "user",
      content: trimmed,
    };

    const nextMessages = [...messages, userMsg];
    setMessages(nextMessages);
    setInput("");
    setIsLoading(true);

    try {
      const apiMessages = nextMessages
        .filter((m) => m.id !== "welcome-1")
        .map((m) => ({ role: m.role, content: m.content }));

      const res = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          messages: apiMessages,
          treatmentContext: treatmentToSend,
        }),
      });

      const data = await res.json();
      if (data.notice) {
        setModeNotice(data.notice);
      }

      const botMsg: ChatBubble = {
        id: `bot-${Date.now()}`,
        role: "assistant",
        content:
          data.reply ||
          "Con gusto te ayudo a agendar tu valoración con el Dr. Carlos Buelvas.",
        availableSlots: data.availableSlots,
        bookedAppointment: data.bookedAppointment,
        whatsappConfirmUrl: data.whatsappConfirmUrl,
        notice: data.notice,
      };

      setMessages((prev) => [...prev, botMsg]);

      if (autoVoice) {
        speakText(botMsg.content);
      }
    } catch {
      setMessages((prev) => [
        ...prev,
        {
          id: `err-${Date.now()}`,
          role: "assistant",
          content:
            "Ocurrió una interrupción temporal de red. Intenta nuevamente o escríbenos por WhatsApp al **+57 300 704 5427**.",
        },
      ]);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    if (
      isOpen &&
      contextTrigger &&
      contextTrigger.nonce !== lastHandledNonceRef.current
    ) {
      lastHandledNonceRef.current = contextTrigger.nonce;
      setActiveTreatment(contextTrigger.treatment);
      void sendMessage(contextTrigger.initialPrompt, contextTrigger.treatment);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isOpen, contextTrigger]);

  const toggleMicrophone = () => {
    if (typeof window === "undefined") return;
    const win = window as unknown as {
      SpeechRecognition?: new () => SpeechRecognitionInstance;
      webkitSpeechRecognition?: new () => SpeechRecognitionInstance;
    };
    const SpeechRec = win.SpeechRecognition || win.webkitSpeechRecognition;
    if (!SpeechRec) return;

    if (isListening && recognitionRef.current) {
      recognitionRef.current.stop();
      setIsListening(false);
      return;
    }

    const rec = new SpeechRec();
    rec.lang = "es-CO";
    rec.continuous = false;
    rec.interimResults = true;
    rec.onstart = () => setIsListening(true);
    rec.onresult = (e) => {
      let transcript = "";
      let isFinal = false;
      for (let i = e.resultIndex; i < e.results.length; i++) {
        transcript += e.results[i][0].transcript;
        if (e.results[i].isFinal) isFinal = true;
      }
      setInput(transcript);
      if (isFinal && transcript.trim()) {
        setIsListening(false);
        void sendMessage(transcript);
      }
    };
    rec.onerror = () => setIsListening(false);
    rec.onend = () => setIsListening(false);
    recognitionRef.current = rec;
    rec.start();
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex justify-end bg-petroleo/50 backdrop-blur-xs">
      <div
        className="w-full sm:w-[460px] bg-white h-full shadow-drawer flex flex-col border-l border-slate-200 animate-in slide-in-from-right duration-200"
        role="dialog"
        aria-label="Asistente Recepcionista IA Dr. Carlos Buelvas"
      >
        {/* Header del Chatbot */}
        <div className="bg-petroleo text-white p-4 sm:p-5 flex items-center justify-between shrink-0">
          <div className="flex items-center gap-3 min-w-0">
            <div className="relative shrink-0">
              <div className="w-10 h-10 rounded-full bg-dorado-light text-petroleo flex items-center justify-center font-bold text-base border-2 border-dorado">
                CB
              </div>
              <span className="absolute bottom-0 right-0 w-3 h-3 rounded-full bg-emerald-400 ring-2 ring-petroleo" />
            </div>
            <div className="min-w-0">
              <h3 className="font-display text-base font-bold truncate">
                Recepcionista IA · Dr. Buelvas
              </h3>
              <p className="text-[11px] text-emerald-300 flex items-center gap-1.5 truncate">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
                <span className="truncate">{calendarModeLabel}</span>
              </p>
            </div>
          </div>

          <div className="flex items-center gap-1 shrink-0">
            <button
              type="button"
              onClick={() => {
                if (autoVoice && "speechSynthesis" in window) {
                  window.speechSynthesis.cancel();
                }
                setAutoVoice((v) => !v);
              }}
              className={`p-2 rounded-full transition-colors cursor-pointer ${
                autoVoice
                  ? "text-dorado bg-white/10"
                  : "text-slate-300 hover:bg-white/10"
              }`}
              title={autoVoice ? "Desactivar voz automática" : "Activar lectura por voz"}
            >
              {autoVoice ? (
                <Volume2 className="w-4 h-4" />
              ) : (
                <VolumeX className="w-4 h-4" />
              )}
            </button>
            <button
              type="button"
              onClick={onClose}
              className="p-2 rounded-full text-slate-300 hover:text-white hover:bg-white/10 transition-colors cursor-pointer"
              aria-label="Cerrar asistente"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Aviso discreto de modo simulación / tratamiento activo */}
        {(modeNotice || activeTreatment) && (
          <div className="bg-dorado-light/60 border-b border-dorado/30 px-4 py-2 flex items-center justify-between gap-2 text-[11px] text-petroleo shrink-0">
            <span className="font-semibold truncate">
              {activeTreatment ? `📌 Consulta: ${activeTreatment}` : "Triaje Odontológico IA"}
            </span>
            {modeNotice && (
              <span className="text-[10px] font-medium text-dorado-dark shrink-0">
                {modeNotice}
              </span>
            )}
          </div>
        )}

        {/* Estado de micrófono */}
        {isListening && (
          <div className="bg-red-50 text-red-700 px-4 py-2 text-xs font-bold text-center border-b border-red-100 flex items-center justify-center gap-2 shrink-0">
            <span className="w-2 h-2 rounded-full bg-red-600 animate-ping" />
            <span>Escuchando tu voz... Habla ahora</span>
          </div>
        )}

        {/* Historial de mensajes */}
        <div
          ref={scrollRef}
          className="flex-1 overflow-y-auto p-4 space-y-4 bg-slate-50/70"
        >
          {messages.map((msg) => {
            const isUser = msg.role === "user";
            return (
              <div
                key={msg.id}
                className={`flex gap-2.5 ${
                  isUser ? "justify-end" : "justify-start"
                }`}
              >
                {!isUser && (
                  <div className="w-8 h-8 rounded-full bg-petroleo text-dorado flex items-center justify-center shrink-0 text-xs font-bold mt-1">
                    <Sparkles className="w-4 h-4" />
                  </div>
                )}

                <div
                  className={`max-w-[85%] rounded-2xl px-4 py-3 text-xs sm:text-sm leading-relaxed shadow-xs ${
                    isUser
                      ? "bg-petroleo text-white rounded-tr-sm"
                      : "bg-white border border-slate-200/80 text-slate-800 rounded-tl-sm"
                  }`}
                >
                  <div>
                    {isUser ? (
                      <p>{msg.content}</p>
                    ) : (
                      renderFormattedLines(msg.content)
                    )}
                  </div>

                  {/* Chips rápidos en mensaje de bienvenida */}
                  {msg.id === "welcome-1" && (
                    <div className="mt-3 pt-2.5 border-t border-slate-100 flex flex-wrap gap-1.5">
                      {[
                        {
                          label: "✨ Diseño de Sonrisa",
                          query: "Quiero agendar valoración para Diseño de Sonrisa",
                        },
                        {
                          label: "🔩 Implantes 3D",
                          query: "Deseo información y cita para Implantes Dentales 3D",
                        },
                        {
                          label: "🌿 Ortodoncia",
                          query: "Quiero consultar sobre Ortodoncia Invisible",
                        },
                        {
                          label: "🫧 Limpieza Profunda",
                          query: "Quiero agendar una Limpieza Profunda",
                        },
                        {
                          label: "🚨 Urgencia Dental",
                          query: "Tengo dolor dental y necesito una cita de urgencia hoy",
                        },
                      ].map((chip) => (
                        <button
                          key={chip.label}
                          type="button"
                          onClick={() => void sendMessage(chip.query)}
                          className="text-[11px] px-2.5 py-1 rounded-full bg-dorado-light text-petroleo font-bold hover:bg-dorado hover:text-white transition-colors cursor-pointer"
                        >
                          {chip.label}
                        </button>
                      ))}
                    </div>
                  )}

                  {/* Slots disponibles clicables */}
                  {msg.availableSlots && msg.availableSlots.slots.length > 0 && (
                    <div className="mt-3 pt-2.5 border-t border-slate-100">
                      <p className="text-[10px] font-bold uppercase tracking-wider text-carbon-muted mb-2 flex items-center gap-1">
                        <Clock className="w-3 h-3 text-turquesa" />
                        Horarios disponibles ({msg.availableSlots.date}):
                      </p>
                      <div className="flex flex-wrap gap-1.5">
                        {msg.availableSlots.slots.map((slot) => (
                          <button
                            key={slot.time}
                            type="button"
                            onClick={() =>
                              void sendMessage(
                                `Elijo el horario ${slot.label} (${slot.time}) del ${msg.availableSlots?.date}`
                              )
                            }
                            className="text-[11px] px-2.5 py-1 rounded-full bg-turquesa/10 text-turquesa border border-turquesa/30 font-semibold hover:bg-turquesa hover:text-white transition-colors cursor-pointer"
                          >
                            {slot.label}
                          </button>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* Tarjeta de Cita Confirmada + Botón WhatsApp */}
                  {msg.bookedAppointment && (
                    <div className="mt-3 p-3 rounded-xl bg-emerald-50 border border-emerald-200 space-y-2">
                      <div className="flex items-center justify-between text-[11px] font-bold text-emerald-800">
                        <span className="flex items-center gap-1">
                          <CalendarCheck className="w-4 h-4" />
                          Cita Agendada
                        </span>
                        <span className="px-2 py-0.5 rounded-full bg-white text-emerald-700 border border-emerald-200 text-[10px]">
                          {msg.bookedAppointment.mode === "google-calendar"
                            ? "Google Calendar"
                            : "Agenda Local"}
                        </span>
                      </div>
                      <p className="text-[11px] text-emerald-900">
                        <strong>{msg.bookedAppointment.serviceName}</strong> ·{" "}
                        {msg.bookedAppointment.date} a las{" "}
                        {msg.bookedAppointment.time}
                      </p>
                    </div>
                  )}

                  {msg.whatsappConfirmUrl && (
                    <div className="mt-3 pt-2.5 border-t border-slate-100">
                      <a
                        href={msg.whatsappConfirmUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-2 px-3.5 py-2 rounded-full bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs shadow-xs transition-all"
                      >
                        <MessageCircle className="w-4 h-4" />
                        <span>Confirmar Cita por WhatsApp</span>
                      </a>
                    </div>
                  )}
                </div>
              </div>
            );
          })}

          {isLoading && (
            <div className="flex items-center gap-2 text-xs text-carbon-muted px-2 italic">
              <span className="w-2 h-2 rounded-full bg-turquesa animate-bounce" />
              <span>Consultando agenda del Dr. Carlos Buelvas...</span>
            </div>
          )}
        </div>

        {/* Barra de entrada */}
        <div className="p-3.5 bg-white border-t border-slate-200 shrink-0">
          <form
            onSubmit={(e) => {
              e.preventDefault();
              void sendMessage(input);
            }}
            className="flex items-center gap-2"
          >
            <button
              type="button"
              onClick={toggleMicrophone}
              className={`p-2.5 rounded-full transition-all shrink-0 cursor-pointer ${
                isListening
                  ? "mic-active"
                  : "bg-slate-100 text-slate-700 hover:bg-slate-200"
              }`}
              title="Hablar por micrófono"
            >
              {isListening ? (
                <MicOff className="w-5 h-5" />
              ) : (
                <Mic className="w-5 h-5" />
              )}
            </button>

            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Escribe tu consulta, fecha o datos..."
              className="flex-1 px-4 py-2.5 rounded-full bg-slate-100 text-xs sm:text-sm text-slate-800 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-petroleo/30"
            />

            <button
              type="submit"
              disabled={isLoading || !input.trim()}
              className="p-2.5 rounded-full bg-petroleo text-white hover:bg-petroleo-dark disabled:opacity-40 transition-all shrink-0 shadow-xs cursor-pointer"
              title="Enviar mensaje"
            >
              <Send className="w-5 h-5" />
            </button>
          </form>
          <p className="mt-2 text-center text-[10px] text-slate-400">
            Agenda Inteligente Gemini + Google Calendar · WhatsApp +57 300 704 5427
          </p>
        </div>
      </div>
    </div>
  );
}
