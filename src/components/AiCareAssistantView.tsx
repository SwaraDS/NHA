import React, { useState } from "react";
import {
  AlertTriangle,
  BellRing,
  CalendarClock,
  Check,
  Loader2,
  MessageSquareText,
  RefreshCw,
  Send,
  X,
} from "lucide-react";
import {
  ChatMessage,
  DosageReminder,
  PatientProfile,
  Prescription,
} from "../types/health";
import { answerPrescriptionQuestionOffline } from "../utils/healthEngine";

interface AiCareAssistantPanelProps {
  patient: PatientProfile | null;
  prescription: Prescription | null;
  reminders: DosageReminder[];
  onToggleReminder: (id: string) => void;
  autoReorderPlaced: boolean;
  onTriggerAutoReorder: () => void;
  followUpSlot: string;
  onRescheduleFollowUp: (newSlot: string) => void;
  onTriggerSmartPopup?: () => void;
  isDrawer?: boolean;
  onCloseDrawer?: () => void;
}

const RESCHEDULE_SLOTS = [
  "07 Dec 2026 · 10:30 AM",
  "08 Dec 2026 · 11:15 AM",
  "09 Dec 2026 · 04:30 PM",
];

export const AiCareAssistantPanel: React.FC<AiCareAssistantPanelProps> = ({
  patient,
  prescription,
  reminders,
  onToggleReminder,
  autoReorderPlaced,
  onTriggerAutoReorder,
  followUpSlot,
  onRescheduleFollowUp,
  onTriggerSmartPopup,
  isDrawer = false,
  onCloseDrawer,
}) => {
  const [language, setLanguage] = useState<"en" | "hi">("en");
  const [chatMode, setChatMode] = useState<"gemini" | "offline">("gemini");
  const [chatInput, setChatInput] = useState("");
  const [isSending, setIsSending] = useState(false);
  const [chatError, setChatError] = useState<string | null>(null);
  const [showSlotPicker, setShowSlotPicker] = useState(false);
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: "msg-welcome",
      role: "assistant",
      text: `Namaste! Ask me anything about your prescription dosage, meal timing, ${
        patient?.allergies[0]?.split(" (")[0] ?? "documented drug"
      } allergy precautions, or Janaushadhi generic pricing in English or Hindi.`,
      timestamp: "Just now",
    },
  ]);

  const takenCount = reminders.filter((r) => r.taken).length;

  const sendQuestion = async (questionText: string) => {
    const trimmed = questionText.trim();
    if (!trimmed) return;

    const userMsg: ChatMessage = {
      id: `user-${Date.now()}`,
      role: "user",
      text: trimmed,
      timestamp: "Now",
    };
    setMessages((prev) => [...prev, userMsg]);
    setChatInput("");
    setChatError(null);

    if (chatMode === "offline") {
      const reply = answerPrescriptionQuestionOffline(
        trimmed,
        language,
        prescription,
        patient
      );
      setMessages((prev) => [
        ...prev,
        {
          id: `bot-${Date.now()}`,
          role: "assistant",
          text: reply,
          timestamp: "Now",
          source: "offline-guide",
        },
      ]);
      return;
    }

    setIsSending(true);
    const controller = new AbortController();
    const timeoutId = window.setTimeout(() => controller.abort(), 10000);
    try {
      const res = await fetch("/api/health-chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        signal: controller.signal,
        body: JSON.stringify({
          message: trimmed,
          language,
          patient,
          prescription,
          history: messages.slice(-6),
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setChatError(
          data?.error ||
            "Live Gemini chat is unavailable right now. Switch to Offline Prescription Guide below."
        );
        return;
      }

      setMessages((prev) => [
        ...prev,
        {
          id: `bot-${Date.now()}`,
          role: "assistant",
          text: data.reply,
          timestamp: "Now",
          source: "gemini",
        },
      ]);
    } catch {
      setChatError(
        "AI chat request timed out or could not be reached. Switch to Offline Prescription Guide."
      );
    } finally {
      window.clearTimeout(timeoutId);
      setIsSending(false);
    }
  };

  const handleOfflineFallbackLastQuestion = () => {
    setChatMode("offline");
    setChatError(null);
    const lastUser = [...messages].reverse().find((m) => m.role === "user");
    if (lastUser) {
      const reply = answerPrescriptionQuestionOffline(
        lastUser.text,
        language,
        prescription,
        patient
      );
      setMessages((prev) => [
        ...prev,
        {
          id: `bot-${Date.now()}`,
          role: "assistant",
          text: reply,
          timestamp: "Now",
          source: "offline-guide",
        },
      ]);
    }
  };

  return (
    <div className="space-y-6">
      {isDrawer && (
        <div className="flex items-center justify-between border-b border-slate-200 pb-4">
          <div>
            <p className="text-xs font-semibold text-[#0D9488]">
              Module E · NHA AI Health Assistant
            </p>
            <h2 className="font-display text-lg font-bold text-[#0B2C5F]">
              Care Reminders, Refills &amp; Bilingual Chat
            </h2>
          </div>
          {onCloseDrawer && (
            <button
              type="button"
              onClick={onCloseDrawer}
              aria-label="Close AI Health Assistant panel"
              className="flex h-8 w-8 items-center justify-center rounded-lg border border-slate-200 text-slate-600 hover:bg-slate-50"
            >
              <X className="h-4 w-4" aria-hidden="true" />
            </button>
          )}
        </div>
      )}

      {!isDrawer && (
        <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="text-xs font-semibold text-[#0D9488]">
              Module E · Proactive Post-Consultation Care
            </p>
            <h1 className="font-display text-2xl font-bold tracking-tight text-[#0B2C5F] sm:text-3xl">
              AI Health Assistant &amp; Smart Care Alerts
            </h1>
            <p className="mt-1 text-sm text-slate-600">
              OPD appointment countdowns, daily medicine dosage tracking, Janaushadhi refill alerts, and bilingual English/Hindi support.
            </p>
          </div>

          {onTriggerSmartPopup && (
            <button
              type="button"
              onClick={onTriggerSmartPopup}
              className="inline-flex items-center gap-1.5 rounded-lg border border-[#0B2C5F] bg-white px-3.5 py-2 text-xs font-semibold text-[#0B2C5F] hover:bg-slate-50 whitespace-nowrap shrink-0 self-start sm:self-auto"
            >
              <BellRing className="h-3.5 w-3.5 text-[#F97316]" aria-hidden="true" />
              <span>Preview Smart Toast Alerts</span>
            </button>
          )}
        </div>
      )}

      <div
        className={
          isDrawer ? "space-y-5" : "grid grid-cols-1 gap-6 lg:grid-cols-12"
        }
      >
        {/* Reminders & Refill Alerts Column */}
        <div className={isDrawer ? "space-y-5" : "space-y-5 lg:col-span-6"}>
          {/* 1. Daily Dosage Schedule */}
          <div className="rounded-xl border border-slate-200 bg-white p-5 space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <h2 className="font-display text-base font-bold text-[#0B2C5F]">
                  Today&apos;s Medicine Dosage Reminders
                </h2>
                <p className="text-xs text-slate-500">
                  Synced with {prescription ? prescription.id : "your ABDM Health Locker"}
                </p>
              </div>
              <span
                data-testid="dosage-progress"
                className="font-mono text-xs font-semibold text-[#0D9488] tabular-nums"
              >
                {takenCount}/{reminders.length} taken
              </span>
            </div>

            <div className="divide-y divide-slate-100">
              {reminders.map((rem) => (
                <div
                  key={rem.id}
                  className="py-3 flex items-center justify-between gap-3"
                >
                  <div className="min-w-0 space-y-0.5">
                    <p
                      className={`text-sm font-semibold ${
                        rem.taken
                          ? "text-slate-400 line-through"
                          : "text-slate-900"
                      }`}
                    >
                      {rem.medicineName}
                    </p>
                    <p className="text-xs text-slate-500">
                      {rem.slot} · {rem.dosage} · {rem.instruction}
                    </p>
                  </div>

                  <button
                    type="button"
                    aria-pressed={rem.taken}
                    onClick={() => onToggleReminder(rem.id)}
                    className={`inline-flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
                      rem.taken
                        ? "border-teal-200 bg-teal-50 text-[#0D9488]"
                        : "border-slate-300 bg-white text-slate-800 hover:bg-slate-50"
                    }`}
                  >
                    <Check className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>{rem.taken ? "Taken" : "Mark as Taken"}</span>
                  </button>
                </div>
              ))}
            </div>
          </div>

          {/* 2. Automated Refill Countdown Alert */}
          <div className="rounded-xl border border-orange-200 bg-orange-50/75 p-5 space-y-3">
            <div className="space-y-1">
              <p className="text-xs font-semibold text-[#F97316] flex items-center gap-1.5">
                <RefreshCw className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Smart Refill Countdown Alert</span>
              </p>
              <h3 className="font-display text-sm font-bold text-[#0B2C5F]">
                2 days of medication left — Reorder from nearest Janaushadhi Kendra?
              </h3>
              <p className="text-xs text-slate-700">
                Your Paracetamol 650 mg &amp; Azithromycin 500 mg course runs low in 2 days. PMBJK Shivajinagar Civil Gate (0.7 km) has full generic stock ready.
              </p>
            </div>

            {autoReorderPlaced ? (
              <p
                data-testid="auto-reorder-confirmed"
                className="text-xs font-semibold text-[#0D9488]"
              >
                Auto-reorder reserved at PMBJK Shivajinagar Civil Gate for pickup or delivery.
              </p>
            ) : (
              <button
                type="button"
                onClick={onTriggerAutoReorder}
                className="rounded-lg bg-[#0B2C5F] px-4 py-2 text-xs font-semibold text-white hover:bg-[#08224A] transition-colors"
              >
                Reorder from PMBJK Shivajinagar
              </button>
            )}
          </div>

          {/* 3. Next OPD Appointment Countdown */}
          <div className="rounded-xl border border-slate-200 bg-white p-5 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="space-y-0.5">
                <p className="text-xs font-semibold text-[#0D9488] flex items-center gap-1.5">
                  <CalendarClock className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Next eSanjeevani OPD Appointment Countdown · In 4 Days</span>
                </p>
                <p
                  data-testid="followup-slot-text"
                  className="font-mono text-sm font-bold text-[#0B2C5F] tabular-nums"
                >
                  {followUpSlot}
                </p>
                <p className="text-xs text-slate-600">
                  {prescription ? prescription.doctorName : "Dr. Ananya Deshmukh"} ·{" "}
                  {prescription ? prescription.opdDepartment : "General Medicine / ENT OPD"}
                </p>
              </div>

              <button
                type="button"
                onClick={() => setShowSlotPicker((s) => !s)}
                aria-expanded={showSlotPicker}
                className="rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-xs font-semibold text-slate-800 hover:bg-slate-50 whitespace-nowrap shrink-0"
              >
                {showSlotPicker ? "Cancel" : "One-Click Reschedule"}
              </button>
            </div>

            {showSlotPicker && (
              <div className="flex flex-wrap gap-2 border-t border-slate-100 pt-3">
                {RESCHEDULE_SLOTS.map((slot) => (
                  <button
                    key={slot}
                    type="button"
                    onClick={() => {
                      onRescheduleFollowUp(slot);
                      setShowSlotPicker(false);
                    }}
                    className={`rounded-lg border px-3 py-1.5 font-mono text-xs font-medium tabular-nums ${
                      slot === followUpSlot
                        ? "border-[#0B2C5F] bg-[#0B2C5F] text-white"
                        : "border-slate-200 bg-[#F4F7FA] text-slate-800 hover:bg-slate-100"
                    }`}
                  >
                    {slot}
                  </button>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Interactive Bilingual AI Health Chat Column */}
        <div
          className={`rounded-xl border border-slate-200 bg-white flex flex-col overflow-hidden ${
            isDrawer ? "h-[460px]" : "h-[540px] lg:col-span-6"
          }`}
        >
          {/* Chat Header */}
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-200 px-5 py-4 shrink-0">
            <div className="flex items-center gap-2">
              <MessageSquareText className="h-4 w-4 text-[#0D9488]" aria-hidden="true" />
              <h2 className="font-display text-base font-bold text-[#0B2C5F]">
                AI Health Chat (English / हिन्दी)
              </h2>
            </div>

            <div className="flex items-center gap-2">
              {/* Language Switcher */}
              <div className="inline-flex rounded-lg bg-slate-100 p-0.5 text-xs">
                <button
                  type="button"
                  onClick={() => setLanguage("en")}
                  className={`px-2.5 py-1 rounded-md font-medium ${
                    language === "en"
                      ? "bg-white text-[#0B2C5F] shadow-sm"
                      : "text-slate-600"
                  }`}
                >
                  English
                </button>
                <button
                  type="button"
                  onClick={() => setLanguage("hi")}
                  className={`px-2.5 py-1 rounded-md font-medium ${
                    language === "hi"
                      ? "bg-white text-[#0B2C5F] shadow-sm"
                      : "text-slate-600"
                  }`}
                >
                  हिन्दी
                </button>
              </div>

              {/* Engine Switcher */}
              <button
                type="button"
                onClick={() =>
                  setChatMode((m) => (m === "gemini" ? "offline" : "gemini"))
                }
                className="rounded-md border border-slate-200 px-2.5 py-1 text-[11px] font-medium text-slate-600 hover:bg-slate-50 whitespace-nowrap"
              >
                {chatMode === "gemini" ? "Mode: Gemini AI" : "Mode: Offline Guide"}
              </button>
            </div>
          </div>

          {/* Messages */}
          <div
            data-testid="ai-chat-messages"
            className="flex-1 space-y-3 overflow-y-auto p-5"
          >
            {messages.map((msg) => (
              <div
                key={msg.id}
                className={`flex ${
                  msg.role === "user" ? "justify-end" : "justify-start"
                }`}
              >
                <div
                  className={`max-w-[85%] rounded-xl px-4 py-2.5 text-sm leading-relaxed ${
                    msg.role === "user"
                      ? "bg-[#0B2C5F] text-white"
                      : "border border-slate-200 bg-[#F4F7FA] text-slate-800"
                  }`}
                >
                  <p>{msg.text}</p>
                </div>
              </div>
            ))}

            {isSending && (
              <div className="flex items-center gap-2 text-xs text-slate-500">
                <Loader2 className="h-3.5 w-3.5 animate-spin" aria-hidden="true" />
                <span>Consulting NHA AI Care Companion...</span>
              </div>
            )}

            {chatError && (
              <div
                role="alert"
                className="rounded-lg border border-amber-200 bg-amber-50 p-3 text-xs text-amber-900 space-y-2"
              >
                <p className="flex items-start gap-1.5 font-medium">
                  <AlertTriangle className="h-4 w-4 shrink-0 mt-0.5" aria-hidden="true" />
                  <span>{chatError}</span>
                </p>
                <button
                  type="button"
                  onClick={handleOfflineFallbackLastQuestion}
                  className="rounded-md bg-[#0B2C5F] px-3 py-1.5 text-xs font-semibold text-white hover:bg-[#08224A]"
                >
                  Switch to Offline Prescription Guide
                </button>
              </div>
            )}
          </div>

          {/* Quick Prompt Chips & Input */}
          <div className="border-t border-slate-200 p-4 space-y-3">
            <div className="flex flex-wrap gap-1.5">
              {(language === "hi"
                ? [
                    "दवा कब और कैसे लेनी है?",
                    "क्या यह सल्फा एलर्जी में सुरक्षित है?",
                    "जनऔषधि से कितनी बचत होगी?",
                  ]
                : [
                    "When should I take my dosage?",
                    "Is this safe with my Sulfa Drugs allergy?",
                    "How much do I save at Janaushadhi?",
                  ]
              ).map((prompt) => (
                <button
                  key={prompt}
                  type="button"
                  onClick={() => sendQuestion(prompt)}
                  className="rounded-md border border-slate-200 bg-[#F4F7FA] px-2.5 py-1 text-xs font-medium text-slate-700 hover:bg-slate-200/70"
                >
                  {prompt}
                </button>
              ))}
            </div>

            <form
              onSubmit={(e) => {
                e.preventDefault();
                sendQuestion(chatInput);
              }}
              className="flex gap-2"
            >
              <label htmlFor="ai-care-chat-input" className="sr-only">
                Ask about your prescription or dosage
              </label>
              <input
                id="ai-care-chat-input"
                type="text"
                value={chatInput}
                onChange={(e) => setChatInput(e.target.value)}
                placeholder={
                  language === "hi"
                    ? "अपनी दवा या खुराक के बारे में पूछें..."
                    : "Ask about dosage timing, food, or generics..."
                }
                className="flex-1 rounded-lg border border-slate-300 px-3.5 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0B2C5F]"
              />
              <button
                type="submit"
                disabled={isSending || !chatInput.trim()}
                aria-label="Send message"
                className="inline-flex items-center gap-1.5 rounded-lg bg-[#0D9488] px-4 py-2 text-xs font-semibold text-white hover:bg-teal-700 disabled:opacity-50 transition-colors shrink-0"
              >
                <Send className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Send</span>
              </button>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
};
