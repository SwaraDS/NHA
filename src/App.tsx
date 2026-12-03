import { useEffect, useState } from "react";
import {
  ArrowLeft,
  Bell,
  CalendarClock,
  Check,
  Fingerprint,
  Pill,
  RefreshCw,
  RotateCcw,
  ShieldCheck,
  X,
} from "lucide-react";
import { AbhaSsoView } from "./components/AbhaSsoView";
import { AiCareAssistantPanel } from "./components/AiCareAssistantView";
import { JanaushadhiView } from "./components/JanaushadhiView";
import { NhaHeader } from "./components/NhaHeader";
import { PatientDashboard } from "./components/PatientDashboard";
import { PmJayView } from "./components/PmJayView";
import { SymptomTriageView } from "./components/SymptomTriageView";
import { TeleconsultView } from "./components/TeleconsultView";
import {
  DEMO_PATIENT_PROFILE,
  DEMO_PATIENT_PROFILES,
  DOCTORS_CATALOG,
  findDemoPatientByAbhaId,
} from "./data/mockAbdmData";
import {
  AppStep,
  DoctorProfile,
  DosageReminder,
  FontScale,
  JanaushadhiStore,
  PatientProfile,
  PharmacyOrder,
  PortalLanguage,
  PortalSection,
  Prescription,
  TriageInput,
  TriageResult,
} from "./types/health";
import {
  buildDosageRemindersFromRx,
  calculatePharmacySavings,
  createHealthLockerRecordFromRx,
  generatePrescriptionFromConsultation,
} from "./utils/healthEngine";
import { PORTAL_COPY } from "./utils/i18n";

interface SmartToast {
  id: string;
  kind: "opd" | "dosage" | "refill" | "locker";
  title: string;
  body: string;
  actionLabel?: string;
  targetSection?: PortalSection;
}

const INITIAL_TRIAGE_INPUT: TriageInput = {
  symptoms: ["Fever", "Cough", "Headache"],
  duration: "3 days",
  severity: "Moderate",
  notes: "Low-grade fever (100.6°F) with sore throat and nasal congestion.",
  allergies: [...DEMO_PATIENT_PROFILE.allergies],
  sharedRecordIds: DEMO_PATIENT_PROFILE.records
    .filter((r) => r.sharedByDefault)
    .map((r) => r.id),
};

export default function App() {
  const [language, setLanguage] = useState<PortalLanguage>("en");
  const [fontScale, setFontScale] = useState<FontScale>("base");
  const [activeSection, setActiveSection] = useState<PortalSection>("home");
  const [currentStep, setCurrentStep] = useState<AppStep>(1);

  const [patient, setPatient] = useState<PatientProfile | null>(null);
  const [triageInput, setTriageInput] =
    useState<TriageInput>(INITIAL_TRIAGE_INPUT);
  const [triageResult, setTriageResult] = useState<TriageResult | null>(null);
  const [selectedDoctor, setSelectedDoctor] = useState<DoctorProfile>(
    DOCTORS_CATALOG[0]
  );
  const [prescription, setPrescription] = useState<Prescription | null>(null);
  const [orders, setOrders] = useState<PharmacyOrder[]>([]);
  const [reminders, setReminders] = useState<DosageReminder[]>(() =>
    buildDosageRemindersFromRx(null)
  );
  const [autoReorderPlaced, setAutoReorderPlaced] = useState(false);
  const [followUpSlot, setFollowUpSlot] = useState("07 Dec 2026 · 10:30 AM");
  const [careDrawerOpen, setCareDrawerOpen] = useState(false);
  const [smartToasts, setSmartToasts] = useState<SmartToast[]>([]);

  const copy = PORTAL_COPY[language];

  useEffect(() => {
    const px = fontScale === "sm" ? "14px" : fontScale === "lg" ? "18px" : "16px";
    document.documentElement.style.fontSize = px;
    return () => {
      document.documentElement.style.fontSize = "";
    };
  }, [fontScale]);

  const pushSmartToasts = (items: SmartToast[]) => {
    setSmartToasts((prev) => {
      const ids = new Set(items.map((i) => i.id));
      const kept = prev.filter((p) => !ids.has(p.id));
      return [...kept, ...items].slice(-2);
    });
  };

  useEffect(() => {
    if (smartToasts.length === 0) return;
    const timer = window.setTimeout(() => {
      setSmartToasts([]);
    }, 9000);
    return () => window.clearTimeout(timer);
  }, [smartToasts]);

  const dismissToast = (id: string) => {
    setSmartToasts((prev) => prev.filter((t) => t.id !== id));
  };

  const handleLoginWithAbha = (formattedAbhaId: string) => {
    const loggedInPatient = findDemoPatientByAbhaId(formattedAbhaId);
    setPatient(loggedInPatient);
    setTriageResult(null);
    setPrescription(null);
    setOrders([]);
    setReminders(buildDosageRemindersFromRx(null));
    setAutoReorderPlaced(false);
    if (activeSection === "unified" && currentStep === 1) {
      setCurrentStep(2);
    }
    setTriageInput({
      ...INITIAL_TRIAGE_INPUT,
      allergies: [...loggedInPatient.allergies],
      sharedRecordIds: loggedInPatient.records
        .filter((r) => r.sharedByDefault)
        .map((r) => r.id),
    });

    pushSmartToasts([
      {
        id: "toast-dosage-login",
        kind: "dosage",
        title: "Daily Medicine Dosage Reminder",
        body: "Paracetamol 650 mg (SOS) due at Night (9:00 PM) after dinner.",
        actionLabel: "Open Care Alerts",
        targetSection: "alerts",
      },
      {
        id: "toast-opd-login",
        kind: "opd",
        title: "Upcoming eSanjeevani OPD Countdown",
        body: "Next follow-up check-in in 4 days (07 Dec 2026 · 10:30 AM).",
        actionLabel: "View Schedule",
        targetSection: "alerts",
      },
    ]);
  };

  const handleDemoQuickLogin = (abhaId?: string) => {
    handleLoginWithAbha(abhaId ?? DEMO_PATIENT_PROFILE.abhaId);
  };

  const handleSelectSection = (section: PortalSection) => {
    setActiveSection(section);
    if (section === "home") {
      setCurrentStep(1);
    } else if (section === "unified") {
      if (patient && currentStep === 1) {
        setCurrentStep(2);
      }
    } else if (section === "locker") {
      setCurrentStep(1);
    } else if (section === "esanjeevani") {
      setCurrentStep(3);
    } else if (section === "janaushadhi") {
      setCurrentStep(4);
    } else if (section === "alerts") {
      setCurrentStep(5);
    }
  };

  const handleSelectUnifiedStep = (step: AppStep) => {
    if (!patient && step > 1 && step < 5) {
      setActiveSection("home");
      setCurrentStep(1);
      return;
    }
    setCurrentStep(step);
    if (step === 1) setActiveSection("locker");
    else if (step === 2) setActiveSection("unified");
    else if (step === 3) setActiveSection("esanjeevani");
    else if (step === 4) setActiveSection("janaushadhi");
    else setActiveSection("alerts");
  };

  const handleTriageComplete = (result: TriageResult) => {
    setTriageResult(result);
    if (result.recommendedDoctors.length > 0) {
      setSelectedDoctor(result.recommendedDoctors[0]);
    }
  };

  const handleSelectDoctorForConsult = (doctor: DoctorProfile) => {
    setSelectedDoctor(doctor);
    setCurrentStep(3);
    setActiveSection("esanjeevani");
  };

  const handleGeneratePrescription = (clinicalNotes: string) => {
    const activePatient = patient ?? DEMO_PATIENT_PROFILE;
    const activeTriage: TriageResult = triageResult ?? {
      recommendedOpd: selectedDoctor.department,
      urgency: "Priority",
      probableFocus: "Acute Febrile Pharyngitis / Upper Respiratory Infection",
      clinicalSummary: `Citizen presents with ${triageInput.symptoms.join(", ")} for ${triageInput.duration}.`,
      redFlagAdvice: "Visit Civil Hospital emergency desk if breathing difficulty develops.",
      allergyAlert: "Sulfa Drugs allergy verified.",
      recommendedDoctors: [selectedDoctor],
      engineSource: "clinical-protocol",
    };

    const rx = generatePrescriptionFromConsultation({
      patient: activePatient,
      triage: activeTriage,
      doctor: selectedDoctor,
      symptoms:
        triageInput.symptoms.length > 0
          ? triageInput.symptoms
          : ["Fever", "Cough", "Headache"],
      duration: triageInput.duration,
      clinicalNotes,
    });

    const newLockerRecord = createHealthLockerRecordFromRx(rx);

    setPatient((prev) => {
      const base = prev ?? activePatient;
      const filtered = base.records.filter((r) => r.id !== newLockerRecord.id);
      return {
        ...base,
        records: [newLockerRecord, ...filtered],
      };
    });

    setTriageInput((prev) => ({
      ...prev,
      sharedRecordIds: prev.sharedRecordIds.includes(newLockerRecord.id)
        ? prev.sharedRecordIds
        : [newLockerRecord.id, ...prev.sharedRecordIds],
    }));

    setPrescription(rx);
    setReminders(buildDosageRemindersFromRx(rx));
    setFollowUpSlot(rx.followUpDate);

    pushSmartToasts([
      {
        id: "toast-rx-locker",
        kind: "locker",
        title: "Saved to ABDM Health Locker",
        body: `${rx.id} added to ${activePatient.name}'s ABDM records & synced with Janaushadhi.`,
        actionLabel: "View Locker",
        targetSection: "locker",
      },
      {
        id: "toast-refill-alert",
        kind: "refill",
        title: "Refill & Generic Savings Alert",
        body: "2 days of medication left — Reorder from nearest Janaushadhi Kendra?",
        actionLabel: "Find Kendra",
        targetSection: "janaushadhi",
      },
    ]);
  };

  const handlePlaceOrder = (
    store: JanaushadhiStore,
    mode: "pickup" | "delivery"
  ) => {
    if (!prescription) return;
    const savings = calculatePharmacySavings(prescription.medicines);
    const newOrder: PharmacyOrder = {
      orderId: `PMBJK-${Math.floor(100000 + Math.random() * 900000)}`,
      storeName: store.name,
      mode,
      totalPaid: savings.totalJanaushadhiPrice,
      totalSaved: savings.totalSavings,
      etaText:
        mode === "pickup"
          ? `Ready for store pickup in 15 mins (open until ${store.openUntil})`
          : `Home delivery arriving in ~${store.deliveryEtaMins} mins`,
      placedAt: "Just now",
      itemsCount: prescription.medicines.length,
    };
    setOrders((prev) => [newOrder, ...prev]);
  };

  const handleToggleReminder = (id: string) => {
    setReminders((prev) =>
      prev.map((rem) => (rem.id === id ? { ...rem, taken: !rem.taken } : rem))
    );
  };

  const handlePreviewSmartPopups = () => {
    pushSmartToasts([
      {
        id: "toast-opd-preview",
        kind: "opd",
        title: "OPD Appointment Countdown · In 4 Days",
        body: `${followUpSlot} with ${selectedDoctor.name}.`,
        actionLabel: "Manage",
        targetSection: "alerts",
      },
      {
        id: "toast-refill-preview",
        kind: "refill",
        title: "Automated Refill Alert",
        body: "2 days of medication left — Reorder from nearest Janaushadhi Kendra?",
        actionLabel: "Reorder",
        targetSection: "alerts",
      },
    ]);
  };

  const handleResetDemoFlow = () => {
    setPatient(null);
    setTriageInput(INITIAL_TRIAGE_INPUT);
    setTriageResult(null);
    setSelectedDoctor(DOCTORS_CATALOG[0]);
    setPrescription(null);
    setOrders([]);
    setReminders(buildDosageRemindersFromRx(null));
    setAutoReorderPlaced(false);
    setFollowUpSlot("07 Dec 2026 · 10:30 AM");
    setCareDrawerOpen(false);
    setSmartToasts([]);
    setCurrentStep(1);
    setActiveSection("home");
  };

  const unreadAlertsCount =
    reminders.filter((r) => !r.taken).length + (autoReorderPlaced ? 0 : 1);

  const renderAbhaAuthGate = (moduleLabel: string) => (
    <section className="rounded-xl border border-slate-200 bg-white p-8 sm:p-10 text-center space-y-5 max-w-2xl mx-auto">
      <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-xl bg-[#F4F7FA] text-[#0B2C5F]">
        <Fingerprint className="h-6 w-6 text-[#0D9488]" aria-hidden="true" />
      </div>
      <div className="space-y-2">
        <p className="text-xs font-semibold text-[#0D9488]">
          Unified ABHA Single Sign-On Required
        </p>
        <h1 className="font-display text-2xl font-bold text-[#0B2C5F]">
          Sign In Once to Access {moduleLabel}
        </h1>
        <p className="text-sm text-slate-600">
          Your 14-digit ABHA ID unlocks ABDM Health Locker records, eSanjeevani OPD teleconsultations, and PMBJP Janaushadhi generic ordering together.
        </p>
      </div>
      <div className="flex flex-wrap items-center justify-center gap-2.5">
        {DEMO_PATIENT_PROFILES.map((demo) => (
          <button
            key={demo.abhaId}
            type="button"
            onClick={() => handleDemoQuickLogin(demo.abhaId)}
            className="rounded-lg bg-[#0D9488] px-4 py-2 text-xs font-semibold text-white hover:bg-teal-700 transition-colors"
          >
            Login: {demo.name} ({demo.age}
            {demo.gender[0]})
          </button>
        ))}
        <button
          type="button"
          onClick={() => {
            setActiveSection("home");
            setCurrentStep(1);
          }}
          className="rounded-lg border border-[#0B2C5F] bg-white px-4 py-2 text-xs font-semibold text-[#0B2C5F] hover:bg-slate-50 transition-colors"
        >
          Enter 14-Digit ABHA ID
        </button>
      </div>
    </section>
  );

  const isStepCompleted = (step: AppStep): boolean => {
    if (step === 1) return Boolean(patient);
    if (step === 2) return Boolean(triageResult);
    if (step === 3) return Boolean(prescription);
    if (step === 4) return orders.length > 0;
    if (step === 5) return autoReorderPlaced || reminders.every((r) => r.taken);
    return false;
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#F4F7FA] text-slate-900">
      <NhaHeader
        language={language}
        onToggleLanguage={setLanguage}
        fontScale={fontScale}
        onChangeFontScale={setFontScale}
        onSelectSection={handleSelectSection}
        patient={patient}
        onTriggerLoginView={() => {
          setActiveSection("home");
          setCurrentStep(1);
        }}
        onSwitchPatient={handleResetDemoFlow}
      />

      <main
        id="main-content"
        className="mx-auto w-full max-w-7xl flex-1 px-4 py-7 pb-28 sm:px-6"
      >
        {activeSection !== "home" && (
          <div className="mb-5 flex flex-wrap items-center justify-between gap-3 rounded-md border border-slate-200 bg-white px-4 py-2.5 shadow-2xs no-print">
            <button
              type="button"
              onClick={() => handleSelectSection("home")}
              className="inline-flex items-center gap-2 text-xs font-semibold text-[#0B2C5F] hover:text-[#0D9488] transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0B2C5F] rounded"
            >
              <ArrowLeft className="h-4 w-4" aria-hidden="true" />
              <span>
                {language === "hi"
                  ? "होम पोर्टल पर वापस जाएं"
                  : "Back to Home Portal"}
              </span>
            </button>
            <span className="text-xs font-semibold text-[#0D9488]">
              {activeSection === "unified"
                ? copy.navUnified
                : activeSection === "pmjay"
                  ? copy.navPmjay
                  : activeSection === "locker"
                    ? copy.navLocker
                    : activeSection === "esanjeevani"
                      ? copy.navEsanjeevani
                      : activeSection === "janaushadhi"
                        ? copy.navJanaushadhi
                        : copy.navAlerts}
            </span>
          </div>
        )}

        {/* Home: Personalized Patient Dashboard when logged in, otherwise ABHA SSO */}
        {activeSection === "home" &&
          (patient ? (
            <PatientDashboard
              language={language}
              patient={patient}
              triageResult={triageResult}
              selectedDoctor={selectedDoctor}
              prescription={prescription}
              orders={orders}
              reminders={reminders}
              followUpSlot={followUpSlot}
              autoReorderPlaced={autoReorderPlaced}
              onNavigateSection={handleSelectSection}
              onStartTriage={() => {
                setActiveSection("unified");
                setCurrentStep(2);
              }}
            />
          ) : (
            <AbhaSsoView
              language={language}
              patient={patient}
              onLogin={handleLoginWithAbha}
              onDemoQuickLogin={handleDemoQuickLogin}
              onProceedToTriage={() => {
                setActiveSection("unified");
                setCurrentStep(2);
              }}
              onSelectSection={handleSelectSection}
              unreadAlertsCount={unreadAlertsCount}
              mode="home"
            />
          ))}

        {/* ABDM Health Locker Tab */}
        {activeSection === "locker" &&
          (patient ? (
            <AbhaSsoView
              language={language}
              patient={patient}
              onLogin={handleLoginWithAbha}
              onDemoQuickLogin={handleDemoQuickLogin}
              onProceedToTriage={() => {
                setActiveSection("unified");
                setCurrentStep(2);
              }}
              mode="locker"
            />
          ) : (
            renderAbhaAuthGate("ABDM Health Locker")
          ))}

        {/* PM-JAY Coverage Tab */}
        {activeSection === "pmjay" && (
          <PmJayView
            patient={patient}
            onStartUnifiedCare={() => {
              setActiveSection("unified");
              setCurrentStep(patient ? 2 : 1);
            }}
            onDemoLogin={() => handleDemoQuickLogin()}
          />
        )}

        {/* Unified Care Portal (New) — End-to-End 5-Step Journey */}
        {activeSection === "unified" && (
          <>
            {currentStep === 1 &&
              (patient ? (
                <AbhaSsoView
                  language={language}
                  patient={patient}
                  onLogin={handleLoginWithAbha}
                  onDemoQuickLogin={handleDemoQuickLogin}
                  onProceedToTriage={() => setCurrentStep(2)}
                  mode="home"
                />
              ) : (
                renderAbhaAuthGate(copy.navUnified)
              ))}
            {currentStep === 2 &&
              (patient ? (
                <SymptomTriageView
                  patient={patient}
                  triageInput={triageInput}
                  triageResult={triageResult}
                  onUpdateInput={setTriageInput}
                  onTriageComplete={handleTriageComplete}
                  onSelectDoctorForConsult={handleSelectDoctorForConsult}
                />
              ) : (
                renderAbhaAuthGate("AI Symptom Intake & OPD Triage")
              ))}
            {currentStep === 3 &&
              (patient ? (
                <TeleconsultView
                  patient={patient}
                  doctor={selectedDoctor}
                  triageInput={triageInput}
                  triageResult={triageResult}
                  prescription={prescription}
                  onGeneratePrescription={handleGeneratePrescription}
                  onProceedToPharmacy={() => handleSelectUnifiedStep(4)}
                  onViewHealthLocker={() => handleSelectSection("locker")}
                />
              ) : (
                renderAbhaAuthGate("eSanjeevani Teleconsultation")
              ))}
            {currentStep === 4 &&
              (patient ? (
                <JanaushadhiView
                  prescription={prescription}
                  orders={orders}
                  onPlaceOrder={handlePlaceOrder}
                  onGoToTeleconsult={() => handleSelectUnifiedStep(3)}
                  onProceedToCareAssistant={() => handleSelectUnifiedStep(5)}
                />
              ) : (
                renderAbhaAuthGate("Janaushadhi Generic Pharmacy")
              ))}
            {currentStep === 5 && (
              <AiCareAssistantPanel
                patient={patient}
                prescription={prescription}
                reminders={reminders}
                onToggleReminder={handleToggleReminder}
                autoReorderPlaced={autoReorderPlaced}
                onTriggerAutoReorder={() => setAutoReorderPlaced(true)}
                followUpSlot={followUpSlot}
                onRescheduleFollowUp={setFollowUpSlot}
                onTriggerSmartPopup={handlePreviewSmartPopups}
              />
            )}
          </>
        )}

        {/* Direct eSanjeevani OPD Tab */}
        {activeSection === "esanjeevani" &&
          (patient ? (
            <div className="space-y-4">
              {!prescription && (
                <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-slate-200 bg-white px-5 py-3 text-xs no-print">
                  <span className="text-slate-600">
                    Connected to <span className="font-semibold text-[#0B2C5F]">{selectedDoctor.name}</span> ({selectedDoctor.department})
                  </span>
                  <button
                    type="button"
                    onClick={() => {
                      setActiveSection("unified");
                      setCurrentStep(2);
                    }}
                    className="font-semibold text-[#0D9488] hover:underline"
                  >
                    Update Symptoms &amp; Triage First →
                  </button>
                </div>
              )}
              <TeleconsultView
                patient={patient}
                doctor={selectedDoctor}
                triageInput={triageInput}
                triageResult={triageResult}
                prescription={prescription}
                onGeneratePrescription={handleGeneratePrescription}
                onProceedToPharmacy={() => handleSelectSection("janaushadhi")}
                onViewHealthLocker={() => handleSelectSection("locker")}
              />
            </div>
          ) : (
            renderAbhaAuthGate("eSanjeevani Teleconsultation OPD")
          ))}

        {/* Direct Janaushadhi Kendra Tab */}
        {activeSection === "janaushadhi" &&
          (patient ? (
            <JanaushadhiView
              prescription={prescription}
              orders={orders}
              onPlaceOrder={handlePlaceOrder}
              onGoToTeleconsult={() => handleSelectSection("esanjeevani")}
              onProceedToCareAssistant={() => handleSelectSection("alerts")}
            />
          ) : (
            renderAbhaAuthGate("Janaushadhi Generic Pharmacy Finder")
          ))}

        {/* AI Care Alerts Tab */}
        {activeSection === "alerts" && (
          <AiCareAssistantPanel
            patient={patient}
            prescription={prescription}
            reminders={reminders}
            onToggleReminder={handleToggleReminder}
            autoReorderPlaced={autoReorderPlaced}
            onTriggerAutoReorder={() => setAutoReorderPlaced(true)}
            followUpSlot={followUpSlot}
            onRescheduleFollowUp={setFollowUpSlot}
            onTriggerSmartPopup={handlePreviewSmartPopups}
          />
        )}
      </main>

      {/* Real-Time Smart Care Toast Pop-ups (Top-Right so bottom inputs/tables stay clear) */}
      {smartToasts.length > 0 && (
        <aside
          aria-label="Proactive AI health notifications"
          className="fixed top-4 right-4 z-50 flex w-[calc(100%-2rem)] max-w-sm flex-col gap-2.5 no-print sm:top-6 sm:right-6"
        >
          {smartToasts.map((toast) => (
            <div
              key={toast.id}
              role="status"
              data-testid={`smart-toast-${toast.kind}`}
              className="rounded-xl border border-slate-200 bg-white p-3.5 shadow-xl space-y-2"
            >
              <div className="flex items-start justify-between gap-2">
                <div className="flex items-start gap-2.5">
                  <span
                    className={`mt-0.5 flex h-7 w-7 items-center justify-center rounded-lg shrink-0 ${
                      toast.kind === "refill"
                        ? "bg-orange-50 text-[#F97316]"
                        : toast.kind === "locker"
                          ? "bg-teal-50 text-[#0D9488]"
                          : "bg-slate-100 text-[#0B2C5F]"
                    }`}
                  >
                    {toast.kind === "refill" ? (
                      <RefreshCw className="h-4 w-4" aria-hidden="true" />
                    ) : toast.kind === "opd" ? (
                      <CalendarClock className="h-4 w-4" aria-hidden="true" />
                    ) : toast.kind === "locker" ? (
                      <ShieldCheck className="h-4 w-4" aria-hidden="true" />
                    ) : (
                      <Pill className="h-4 w-4" aria-hidden="true" />
                    )}
                  </span>
                  <div className="space-y-0.5">
                    <p className="text-xs font-bold text-[#0B2C5F]">{toast.title}</p>
                    <p className="text-xs text-slate-600 leading-snug">
                      {toast.body}
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => dismissToast(toast.id)}
                  aria-label="Dismiss notification"
                  className="rounded p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-700"
                >
                  <X className="h-3.5 w-3.5" aria-hidden="true" />
                </button>
              </div>
              {toast.actionLabel && toast.targetSection && (
                <div className="flex justify-end">
                  <button
                    type="button"
                    onClick={() => {
                      handleSelectSection(toast.targetSection!);
                      dismissToast(toast.id);
                    }}
                    className="text-xs font-semibold text-[#0D9488] hover:underline"
                  >
                    {toast.actionLabel} →
                  </button>
                </div>
              )}
            </div>
          ))}
        </aside>
      )}

      {/* Floating AI Notification Bell Button */}
      <button
        type="button"
        onClick={() => setCareDrawerOpen(true)}
        aria-label={`Open AI Health Assistant (${unreadAlertsCount} active alerts)`}
        data-testid="floating-ai-bell"
        className="fixed bottom-24 right-4 z-40 inline-flex items-center gap-2 rounded-full bg-[#0B2C5F] px-3.5 py-3 text-xs font-semibold text-white shadow-lg hover:bg-[#08224A] transition-colors no-print sm:bottom-14 sm:right-6 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F97316]"
      >
        <Bell className="h-4 w-4 text-[#F97316]" aria-hidden="true" />
        <span className="hidden sm:inline">AI Care Assistant</span>
        <span className="inline-flex h-5 min-w-5 items-center justify-center rounded-full bg-[#F97316] px-1.5 font-mono text-[11px] font-bold text-white tabular-nums">
          {unreadAlertsCount}
        </span>
      </button>

      {/* Slide-Over AI Health Assistant Drawer */}
      {careDrawerOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="AI Health Assistant Drawer"
          className="fixed inset-0 z-50 flex justify-end bg-slate-900/45 backdrop-blur-[1px] no-print"
        >
          <div className="h-full w-full max-w-lg overflow-y-auto bg-[#F4F7FA] p-6 shadow-2xl border-l border-slate-200">
            <AiCareAssistantPanel
              patient={patient}
              prescription={prescription}
              reminders={reminders}
              onToggleReminder={handleToggleReminder}
              autoReorderPlaced={autoReorderPlaced}
              onTriggerAutoReorder={() => setAutoReorderPlaced(true)}
              followUpSlot={followUpSlot}
              onRescheduleFollowUp={setFollowUpSlot}
              onTriggerSmartPopup={handlePreviewSmartPopups}
              isDrawer
              onCloseDrawer={() => setCareDrawerOpen(false)}
            />
          </div>
        </div>
      )}

      {/* Bottom Sticky Status Bar: Live 5-Step Progress Tracker + Reset Hackathon Demo */}
      <footer className="sticky bottom-0 z-30 border-t border-slate-200 bg-white/95 backdrop-blur-sm no-print">
        <div className="mx-auto flex max-w-7xl flex-col gap-2.5 px-4 py-2.5 lg:flex-row lg:items-center lg:justify-between sm:px-6">
          <nav
            aria-label="Unified citizen care progress tracker"
            className="flex items-center gap-1.5 overflow-x-auto py-0.5"
          >
            {copy.stepLabels.map((label, index) => {
              const stepNum = (index + 1) as AppStep;
              const isCurrent = currentStep === stepNum;
              const done = isStepCompleted(stepNum);
              const locked = !patient && stepNum > 1 && stepNum < 5;

              return (
                <button
                  key={label}
                  type="button"
                  onClick={() => handleSelectUnifiedStep(stepNum)}
                  disabled={locked}
                  aria-current={isCurrent ? "step" : undefined}
                  className={`inline-flex items-center gap-1.5 rounded-md px-2.5 py-1.5 text-[11px] font-semibold transition-colors whitespace-nowrap shrink-0 ${
                    isCurrent
                      ? "bg-[#0B2C5F] text-white"
                      : done
                        ? "bg-teal-50 text-[#0D9488] border border-teal-200 hover:bg-teal-100/70"
                        : locked
                          ? "text-slate-400 cursor-not-allowed"
                          : "bg-slate-100 text-slate-700 hover:bg-slate-200/70"
                  }`}
                >
                  {done && !isCurrent && (
                    <Check className="h-3 w-3 shrink-0" aria-hidden="true" />
                  )}
                  {isCurrent && (
                    <span
                      className="h-1.5 w-1.5 rounded-full bg-[#F97316] shrink-0"
                      aria-hidden="true"
                    />
                  )}
                  <span>{label}</span>
                </button>
              );
            })}
          </nav>

          <div className="flex items-center justify-between gap-3 shrink-0">
            <span className="hidden 2xl:inline text-[11px] text-slate-500">
              Unified NHA Citizen Portal · ABDM · eSanjeevani · PMBJP Janaushadhi
            </span>
            <button
              type="button"
              onClick={handleResetDemoFlow}
              data-testid="reset-hackathon-demo"
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-semibold text-[#0B2C5F] hover:bg-slate-50 transition-colors whitespace-nowrap shrink-0"
            >
              <RotateCcw className="h-3.5 w-3.5 text-[#F97316]" aria-hidden="true" />
              <span>{copy.resetDemoBtn}</span>
            </button>
          </div>
        </div>
      </footer>
    </div>
  );
}
