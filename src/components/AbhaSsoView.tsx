import React, { useState } from "react";
import {
  AlertTriangle,
  ArrowRight,
  BellRing,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  FileHeart,
  Fingerprint,
  Lock,
  ShieldAlert,
  ShieldCheck,
  Stethoscope,
  Store,
  Unlock,
  Video,
} from "lucide-react";
import {
  AbdmRecord,
  PatientProfile,
  PortalLanguage,
  PortalSection,
} from "../types/health";
import { DEMO_PATIENT_PROFILES } from "../data/mockAbdmData";
import { formatAbhaId, validateAbhaId } from "../utils/healthEngine";
import { PORTAL_COPY } from "../utils/i18n";

interface AbhaSsoViewProps {
  language: PortalLanguage;
  patient: PatientProfile | null;
  onLogin: (abhaId: string) => void;
  onDemoQuickLogin: (abhaId?: string) => void;
  onProceedToTriage: () => void;
  onSelectSection?: (section: PortalSection) => void;
  unreadAlertsCount?: number;
  mode?: "home" | "locker";
}

const CAROUSEL_SLIDES = [
  {
    kicker: "Flagship Initiative · Unified Digital Care Flow",
    title: "One 14-digit ABHA login replacing fragmented health portals.",
    body: "Connect your ABDM Health Locker, eSanjeevani government doctors, and PMBJP Janaushadhi generic pharmacies in one uninterrupted citizen journey.",
    stat: "75% avg. medicine savings · Zero repeat registration",
  },
  {
    kicker: "ABDM Health Locker · Consent-First Architecture",
    title: "Your lab reports, chronic history & Sulfa allergy alerts auto-synced.",
    body: "Every eSanjeevani consultation automatically receives your verified diagnostic reports and drug allergy alerts—eliminating paper files.",
    stat: "100% paperless · Instant Rx Locker sync",
  },
  {
    kicker: "PMBJP + eSanjeevani · End-to-End Care",
    title: "Tele-OPD e-Prescriptions matched automatically to Janaushadhi generics.",
    body: "Consult Govt. Civil Hospital doctors online and reserve affordable generic equivalents at the nearest Janaushadhi Kendra in seconds.",
    stat: "10,000+ Kendras · Live stock & pickup",
  },
];

export const AbhaSsoView: React.FC<AbhaSsoViewProps> = ({
  language,
  patient,
  onLogin,
  onDemoQuickLogin,
  onProceedToTriage,
  onSelectSection,
  unreadAlertsCount = 0,
  mode = "home",
}) => {
  const [abhaInput, setAbhaInput] = useState("");
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [expandedRecordId, setExpandedRecordId] = useState<string | null>(
    "rec-cbc-2026"
  );
  const [slideIndex, setSlideIndex] = useState(0);
  const [heroImgFailed, setHeroImgFailed] = useState(false);
  const [avatarFailed, setAvatarFailed] = useState(false);

  const copy = PORTAL_COPY[language];
  const currentSlide = CAROUSEL_SLIDES[slideIndex];

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const formatted = formatAbhaId(e.target.value);
    setAbhaInput(formatted);
    if (errorMsg) setErrorMsg(null);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const check = validateAbhaId(abhaInput);
    if (!check.valid) {
      setErrorMsg(check.error ?? "Invalid 14-digit ABHA ID.");
      return;
    }
    setErrorMsg(null);
    onLogin(check.formatted);
  };

  if (patient && (mode === "locker" || mode === "home")) {
    return (
      <section aria-label="Unified ABHA Health Locker" className="space-y-6">
        {/* Unlocked Citizen Banner */}
        <div className="rounded-xl border border-slate-200 bg-white p-6 sm:p-8 shadow-xs">
          <div className="flex flex-col gap-6 lg:flex-row lg:items-center lg:justify-between">
            <div className="flex items-start gap-4 sm:items-center">
              {!avatarFailed ? (
                <img
                  src={patient.avatarUrl}
                  alt={patient.name}
                  referrerPolicy="no-referrer"
                  onError={() => setAvatarFailed(true)}
                  className="h-16 w-16 rounded-xl object-cover border border-slate-200 shrink-0"
                />
              ) : (
                <div className="flex h-16 w-16 items-center justify-center rounded-xl bg-[#0B2C5F] font-display text-lg font-bold text-white shrink-0">
                  {patient.name
                    .split(" ")
                    .map((n) => n[0])
                    .join("")
                    .slice(0, 2)
                    .toUpperCase()}
                </div>
              )}

              <div className="space-y-1.5">
                <div className="flex flex-wrap items-center gap-2 text-xs font-semibold text-[#0D9488]">
                  <Unlock className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>ABDM Health Locker Unlocked via Unified ABHA SSO</span>
                </div>
                <h1 className="font-display text-2xl font-bold tracking-tight text-[#0B2C5F]">
                  {patient.name}
                </h1>
                <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-sm text-slate-600">
                  <span className="font-mono tabular-nums font-semibold text-slate-900">
                    ABHA: {patient.abhaId}
                  </span>
                  <span className="text-slate-300" aria-hidden="true">·</span>
                  <span>{patient.abhaAddress}</span>
                  <span className="text-slate-300" aria-hidden="true">·</span>
                  <span>Age: {patient.age} yrs ({patient.gender})</span>
                  <span className="text-slate-300" aria-hidden="true">·</span>
                  <span className="font-semibold text-[#0B2C5F]">
                    Blood Group: {patient.bloodGroup}
                  </span>
                </div>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-3 shrink-0">
              <button
                type="button"
                onClick={onProceedToTriage}
                className="inline-flex items-center gap-2 rounded-lg bg-[#0B2C5F] px-5 py-3 text-sm font-semibold text-white hover:bg-[#08224A] transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F97316]"
              >
                <span>Proceed to Symptom Intake &amp; OPD Triage</span>
                <ArrowRight className="h-4 w-4 text-[#F97316]" aria-hidden="true" />
              </button>
            </div>
          </div>

          {/* Vitals & Prominent Sulfa Drugs Allergy Alert Strip */}
          <div className="mt-6 grid grid-cols-1 gap-4 border-t border-slate-100 pt-6 md:grid-cols-4">
            <div>
              <p className="text-xs font-medium text-slate-500">Latest Blood Pressure</p>
              <p className="mt-1 font-mono text-base font-semibold text-slate-900 tabular-nums">
                {patient.vitals.bp}
              </p>
            </div>
            <div>
              <p className="text-xs font-medium text-slate-500">Oxygen Saturation (SpO2)</p>
              <p className="mt-1 font-mono text-base font-semibold text-slate-900 tabular-nums">
                {patient.vitals.spo2}
              </p>
            </div>
            <div>
              <p className="text-xs font-medium text-slate-500">Chronic Baseline</p>
              <p className="mt-1 text-sm font-semibold text-slate-900">
                {patient.chronicBaseline ?? "Mild Seasonal Allergic Rhinitis"}
              </p>
            </div>
            <div className="rounded-lg border border-rose-200 bg-rose-50 px-3.5 py-2.5">
              <p className="text-xs font-bold text-rose-800 flex items-center gap-1.5">
                <ShieldAlert className="h-4 w-4 shrink-0" aria-hidden="true" />
                <span>Allergy Alert</span>
              </p>
              <p className="mt-0.5 text-sm font-bold text-rose-950">
                {patient.allergies.join(" · ")}
              </p>
            </div>
          </div>
        </div>

        {/* Stored ABDM Health Locker Records */}
        <div className="rounded-xl border border-slate-200 bg-white">
          <div className="flex flex-col gap-2 border-b border-slate-200 px-6 py-5 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <h2 className="font-display text-lg font-bold text-[#0B2C5F]">
                Stored ABDM Health Locker Records
              </h2>
              <p className="text-sm text-slate-600">
                Past lab reports, chronic conditions, and verified e-Prescriptions synced automatically—zero re-entry needed.
              </p>
            </div>
            <span className="font-mono text-xs font-semibold text-[#0D9488] tabular-nums">
              {patient.records.length} synced records
            </span>
          </div>

          <div className="divide-y divide-slate-200">
            {patient.records.map((rec: AbdmRecord) => {
              const isOpen = expandedRecordId === rec.id;
              return (
                <div key={rec.id} className="px-6 py-4">
                  <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                    <div className="space-y-1">
                      <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500">
                        <span className="font-semibold text-[#0D9488]">{rec.category}</span>
                        <span aria-hidden="true">·</span>
                        <span>{rec.facility}</span>
                        <span aria-hidden="true">·</span>
                        <span className="font-mono tabular-nums">{rec.date}</span>
                      </div>
                      <h3 className="text-base font-semibold text-slate-900">
                        {rec.title}
                      </h3>
                    </div>

                    <button
                      type="button"
                      onClick={() =>
                        setExpandedRecordId(isOpen ? null : rec.id)
                      }
                      aria-expanded={isOpen}
                      className="self-start rounded-md border border-slate-300 px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50 transition-colors whitespace-nowrap shrink-0 sm:self-center"
                    >
                      {isOpen ? "Hide Record Details" : "View Record Details"}
                    </button>
                  </div>

                  {isOpen && (
                    <div className="mt-3 rounded-lg bg-[#F4F7FA] p-4 text-sm text-slate-700 space-y-2">
                      <p>{rec.summary}</p>
                      <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs font-medium text-slate-700">
                        {rec.highlights.map((h) => (
                          <span key={h} className="inline-flex items-center gap-1.5">
                            <CheckCircle2 className="h-3.5 w-3.5 text-[#0D9488]" aria-hidden="true" />
                            <span>{h}</span>
                          </span>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </section>
    );
  }

  return (
    <section aria-label="NHA Unified Care Portal Home and ABHA SSO" className="space-y-8">
      {/* Flagship NHA Carousel Banner + 14-Digit ABHA SSO Card */}
      <div className="grid grid-cols-1 items-stretch gap-6 lg:grid-cols-12">
        {/* Left: Flagship NHA Carousel */}
        <div className="rounded-xl border border-slate-200 bg-[#0B2C5F] text-white overflow-hidden flex flex-col justify-between lg:col-span-7">
          <div className="relative h-60 sm:h-80 w-full overflow-hidden bg-[#0B2C5F]">
            {!heroImgFailed ? (
              <img
                src="/src/assets/images/family_india_hero_1796292389760.jpg"
                alt="Happy Indian family of four with mother, father, and two children in front of a subtle translucent Indian tricolor flag"
                referrerPolicy="no-referrer"
                onError={() => setHeroImgFailed(true)}
                className="h-full w-full object-cover object-[center_20%]"
              />
            ) : null}
            <div className="absolute inset-0 bg-gradient-to-t from-[#0B2C5F] via-[#0B2C5F]/25 via-30% to-transparent to-60%" />
            <div className="absolute bottom-4 left-6 right-6 flex items-end justify-between gap-4">
              <span className="text-xs font-semibold text-orange-300">
                {currentSlide.kicker}
              </span>
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  aria-label="Previous flagship highlight"
                  onClick={() =>
                    setSlideIndex(
                      (i) => (i - 1 + CAROUSEL_SLIDES.length) % CAROUSEL_SLIDES.length
                    )
                  }
                  className="flex h-7 w-7 items-center justify-center rounded-md bg-white/15 text-white hover:bg-white/25"
                >
                  <ChevronLeft className="h-4 w-4" aria-hidden="true" />
                </button>
                <button
                  type="button"
                  aria-label="Next flagship highlight"
                  onClick={() =>
                    setSlideIndex((i) => (i + 1) % CAROUSEL_SLIDES.length)
                  }
                  className="flex h-7 w-7 items-center justify-center rounded-md bg-white/15 text-white hover:bg-white/25"
                >
                  <ChevronRight className="h-4 w-4" aria-hidden="true" />
                </button>
              </div>
            </div>
          </div>

          <div className="p-6 sm:p-8 flex-1 flex flex-col justify-between space-y-5">
            <div className="space-y-3">
              <p className="text-xs font-semibold text-teal-300">
                {copy.heroEyebrow}
              </p>
              <h1
                className="font-display font-bold tracking-tight text-white"
                style={{
                  fontSize: "clamp(1.65rem, 3vw, 2.5rem)",
                  lineHeight: 1.15,
                  textWrap: "balance",
                }}
              >
                {slideIndex === 0 ? copy.heroTitle : currentSlide.title}
              </h1>
              <p className="text-sm leading-relaxed text-slate-200 max-w-2xl">
                {slideIndex === 0 ? copy.heroSubtitle : currentSlide.body}
              </p>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3 border-t border-white/15 pt-4 text-xs text-slate-200">
              <span className="font-medium text-orange-300">{currentSlide.stat}</span>
              <div className="flex items-center gap-1.5">
                {CAROUSEL_SLIDES.map((s, idx) => (
                  <button
                    key={s.kicker}
                    type="button"
                    aria-label={`View slide ${idx + 1}`}
                    onClick={() => setSlideIndex(idx)}
                    className={`h-2 rounded-full transition-all ${
                      idx === slideIndex ? "w-6 bg-[#F97316]" : "w-2 bg-white/35"
                    }`}
                  />
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* Right: Login with 14-Digit ABHA ID Card */}
        <div className="flex flex-col justify-between rounded-xl border border-slate-200 bg-white p-6 sm:p-8 lg:col-span-5">
          <div className="space-y-5">
            <div className="space-y-1.5">
              <div className="flex items-center gap-2 text-xs font-semibold text-[#0D9488]">
                <Fingerprint className="h-4 w-4" aria-hidden="true" />
                <span>Unified NHA Single Sign-On (SSO)</span>
              </div>
              <h2 className="font-display text-xl font-bold text-[#0B2C5F]">
                {copy.loginCardTitle}
              </h2>
              <p className="text-xs text-slate-600 leading-relaxed">
                Sign in once to access ABDM Health Locker, eSanjeevani OPD, and PMBJP Janaushadhi Kendra without external redirects.
              </p>
            </div>

            <form onSubmit={handleSubmit} noValidate className="space-y-4">
              <div className="space-y-1.5">
                <label
                  htmlFor="abha-id-input"
                  className="block text-xs font-semibold text-slate-800"
                >
                  14-Digit ABHA Number
                </label>
                <input
                  id="abha-id-input"
                  type="text"
                  inputMode="numeric"
                  autoComplete="off"
                  placeholder="91-3847-2910-8842"
                  value={abhaInput}
                  onChange={handleInputChange}
                  aria-describedby={errorMsg ? "abha-error" : "abha-hint"}
                  className={`w-full rounded-lg border px-4 py-2.5 font-mono text-base tracking-wider text-slate-900 placeholder:text-slate-400 focus-visible:outline-none focus-visible:ring-2 ${
                    errorMsg
                      ? "border-rose-500 focus-visible:ring-rose-500"
                      : "border-slate-300 focus-visible:ring-[#0B2C5F]"
                  }`}
                />
                <p id="abha-hint" className="text-[11px] text-slate-500">
                  Format: XX-XXXX-XXXX-XXXX · Consent-verified via ABDM Gateway
                </p>
                {errorMsg && (
                  <p
                    id="abha-error"
                    role="alert"
                    className="flex items-center gap-1.5 text-xs font-medium text-rose-700"
                  >
                    <AlertTriangle className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                    <span>{errorMsg}</span>
                  </p>
                )}
              </div>

              <button
                type="submit"
                className="w-full rounded-lg bg-[#0B2C5F] px-4 py-2.5 text-sm font-semibold text-white hover:bg-[#08224A] transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0B2C5F]"
              >
                {copy.verifyAbhaBtn}
              </button>
            </form>

            <div className="relative flex items-center py-0.5">
              <div className="flex-grow border-t border-slate-200" />
              <span className="mx-3 shrink text-[11px] font-medium text-slate-500">
                {language === "hi"
                  ? "त्वरित डेमो नागरिक लॉगिन (3 प्रोफाइल)"
                  : "Quick Demo Patient Logins (3 Profiles)"}
              </span>
              <div className="flex-grow border-t border-slate-200" />
            </div>

            <div
              aria-label="Demo patient login options"
              className="space-y-2"
            >
              {DEMO_PATIENT_PROFILES.map((demo) => {
                const allergyShort =
                  demo.allergies[0]?.split(" (")[0] ?? "None";
                const initials = demo.name
                  .split(" ")
                  .map((n) => n[0])
                  .join("")
                  .slice(0, 2)
                  .toUpperCase();
                return (
                  <div
                    key={demo.abhaId}
                    className="flex items-center justify-between gap-3 rounded-lg border border-teal-200/80 bg-teal-50/55 px-3.5 py-2.5 transition-colors hover:bg-teal-50"
                  >
                    <div className="flex items-center gap-2.5 min-w-0">
                      <img
                        src={demo.avatarUrl}
                        alt={demo.name}
                        referrerPolicy="no-referrer"
                        onError={(e) => {
                          e.currentTarget.style.display = "none";
                        }}
                        className="h-9 w-9 rounded-lg object-cover border border-teal-200 shrink-0"
                      />
                      <div className="min-w-0">
                        <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5">
                          <span className="text-xs font-bold text-[#0B2C5F] truncate">
                            {demo.name}
                          </span>
                          <span className="font-mono text-[11px] font-medium text-[#0D9488] tabular-nums">
                            {demo.abhaId}
                          </span>
                        </div>
                        <p className="text-[11px] text-slate-600 truncate">
                          {demo.age} yrs ({demo.gender[0]}) · {demo.bloodGroup} ·{" "}
                          <span className="font-semibold text-rose-800">
                            {allergyShort}
                          </span>
                        </p>
                      </div>
                    </div>

                    <button
                      type="button"
                      aria-label={`1-Click Demo Login as ${demo.name} (${initials})`}
                      onClick={() => onDemoQuickLogin(demo.abhaId)}
                      className="rounded-md bg-[#0D9488] px-3 py-1.5 text-xs font-semibold text-white hover:bg-teal-700 transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0D9488]"
                    >
                      {language === "hi" ? "लॉगिन" : "1-Click Login"}
                    </button>
                  </div>
                );
              })}
            </div>
          </div>

          <div className="mt-5 flex items-center gap-2 border-t border-slate-100 pt-3.5 text-[11px] text-slate-500">
            <Lock className="h-3.5 w-3.5 text-slate-400 shrink-0" aria-hidden="true" />
            <span>Replaces separate logins across abdm.gov.in, esanjeevani.mohfw.gov.in &amp; janaushadhi.gov.in</span>
          </div>
        </div>
      </div>

      {/* Portal Navigation Tabs as Separate Rectangular Section Boxes */}
      <div className="space-y-4">
        <div className="flex flex-col gap-1 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="text-xs font-semibold text-[#F97316]">
              {language === "hi"
                ? "एकीकृत राष्ट्रीय स्वास्थ्य सेवाएं · सीधा प्रवेश"
                : "Eliminating Fragmented Citizen Journeys"}
            </p>
            <h2 className="font-display text-lg font-bold text-[#0B2C5F] sm:text-xl">
              {language === "hi"
                ? "सभी NHA पोर्टल अनुभाग (Portal Sections)"
                : "Explore NHA Portal Sections"}
            </h2>
          </div>
          <span className="text-xs text-slate-500">
            {language === "hi"
              ? "सीधे खोलने के लिए किसी भी बॉक्स को चुनें"
              : "Single ABHA SSO · Select any section box to launch"}
          </span>
        </div>

        <div
          aria-label="NHA portal section boxes"
          className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3"
        >
          {(
            [
              {
                id: "unified" as PortalSection,
                title: copy.navUnified,
                tag: language === "hi" ? "5-चरणीय यात्रा" : "5-Step Citizen Flow",
                desc:
                  language === "hi"
                    ? "ABHA लॉगिन, AI लक्षण जांच, ई-संजीवनी OPD और जनऔषधि ऑर्डर एक साथ पूरा करें।"
                    : "Complete ABHA login, AI symptom triage, eSanjeevani OPD, and Janaushadhi ordering in one flow.",
                cta: language === "hi" ? "पोर्टल शुरू करें" : "Open Unified Portal",
                accentBorder: "border-t-[#0D9488]",
                iconBg: "bg-teal-50 text-[#0D9488]",
                icon: <Stethoscope className="h-5 w-5" aria-hidden="true" />,
              },
              {
                id: "pmjay" as PortalSection,
                title: copy.navPmjay,
                tag: language === "hi" ? "₹5 लाख कैशलेस सुरक्षा" : "₹5 Lakh Cashless Cover",
                desc:
                  language === "hi"
                    ? "आयुष्मान भारत परिवार पात्रता, अस्पताल सूची और उपचार पैकेज जांचें।"
                    : "Verify Ayushman Bharat family eligibility, empaneled hospitals, and cashless cover packages.",
                cta: language === "hi" ? "PM-JAY देखें" : "Open PM-JAY",
                accentBorder: "border-t-[#0B2C5F]",
                iconBg: "bg-slate-100 text-[#0B2C5F]",
                icon: <ShieldCheck className="h-5 w-5" aria-hidden="true" />,
              },
              {
                id: "locker" as PortalSection,
                title: copy.navLocker,
                tag: language === "hi" ? "लैब रिपोर्ट व एलर्जी" : "Records & Allergy Guard",
                desc:
                  language === "hi"
                    ? "सत्यापित लैब रिपोर्ट, पुराने प्रिस्क्रिप्शन और सल्फा दवा एलर्जी अलर्ट तुरंत देखें।"
                    : "Access synced diagnostic reports, past prescriptions, and Sulfa drug allergy alerts.",
                cta: language === "hi" ? "लॉकर खोलें" : "Open Health Locker",
                accentBorder: "border-t-[#0B2C5F]",
                iconBg: "bg-slate-100 text-[#0B2C5F]",
                icon: <FileHeart className="h-5 w-5" aria-hidden="true" />,
              },
              {
                id: "esanjeevani" as PortalSection,
                title: copy.navEsanjeevani,
                tag: language === "hi" ? "सरकारी टेली-OPD" : "Govt. Live Tele-OPD",
                desc:
                  language === "hi"
                    ? "सरकारी सिविल अस्पताल के डॉक्टरों से लाइव वीडियो परामर्श और ई-प्रिस्क्रिप्शन प्राप्त करें।"
                    : "Join live teleconsultations with government Civil Hospital doctors and get NHA e-Prescriptions.",
                cta: language === "hi" ? "OPD में जाएं" : "Enter eSanjeevani OPD",
                accentBorder: "border-t-[#0D9488]",
                iconBg: "bg-teal-50 text-[#0D9488]",
                icon: <Video className="h-5 w-5" aria-hidden="true" />,
              },
              {
                id: "janaushadhi" as PortalSection,
                title: copy.navJanaushadhi,
                tag: language === "hi" ? "75% तक बचत" : "PMBJP · Up to 75% Off",
                desc:
                  language === "hi"
                    ? "प्रिस्क्रिप्शन से किफायती जेनेरिक दवाओं का मिलान करें और नजदीकी केंद्र खोजें।"
                    : "Match prescribed medicines to affordable generic equivalents and locate nearby Kendras.",
                cta: language === "hi" ? "दवाएं खोजें" : "Open Janaushadhi Kendra",
                accentBorder: "border-t-[#F97316]",
                iconBg: "bg-orange-50 text-[#F97316]",
                icon: <Store className="h-5 w-5" aria-hidden="true" />,
              },
              {
                id: "alerts" as PortalSection,
                title: copy.navAlerts,
                tag:
                  unreadAlertsCount > 0
                    ? `${unreadAlertsCount} ${language === "hi" ? "सक्रिय अलर्ट" : "Active Alerts"}`
                    : language === "hi"
                      ? "अपडेटेड"
                      : "All Caught Up",
                badge: unreadAlertsCount > 0 ? unreadAlertsCount : undefined,
                desc:
                  language === "hi"
                    ? "दैनिक दवा समय-सारणी, 2-दिन रिफिल अलर्ट और OPD फॉलो-अप अनुस्मारक ट्रैक करें।"
                    : "Track daily medicine dosage schedules, 2-day refill alerts, and OPD follow-up reminders.",
                cta: language === "hi" ? "अलर्ट देखें" : "View AI Care Alerts",
                accentBorder: "border-t-[#F97316]",
                iconBg: "bg-orange-50 text-[#F97316]",
                icon: <BellRing className="h-5 w-5" aria-hidden="true" />,
              },
            ] as const
          ).map((sectionBox) => (
            <button
              key={sectionBox.id}
              type="button"
              onClick={() => onSelectSection?.(sectionBox.id)}
              className={`group flex flex-col justify-between rounded-md border border-slate-200 border-t-4 ${sectionBox.accentBorder} bg-white p-5 text-left shadow-2xs transition-all hover:-translate-y-0.5 hover:border-slate-300 hover:shadow-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0B2C5F]`}
            >
              <div className="space-y-3">
                <div className="flex items-center justify-between gap-2">
                  <span
                    className={`flex h-10 w-10 items-center justify-center rounded-md ${sectionBox.iconBg}`}
                  >
                    {sectionBox.icon}
                  </span>
                  {"badge" in sectionBox && sectionBox.badge ? (
                    <span className="inline-flex items-center gap-1.5 rounded-md bg-[#F97316] px-2.5 py-1 font-mono text-[11px] font-bold text-white tabular-nums">
                      {sectionBox.tag}
                    </span>
                  ) : (
                    <span className="rounded-md bg-[#F4F7FA] px-2.5 py-1 text-[11px] font-semibold text-slate-700">
                      {sectionBox.tag}
                    </span>
                  )}
                </div>

                <div className="space-y-1.5">
                  <h3 className="font-display text-base font-bold text-[#0B2C5F] group-hover:text-[#0D9488] transition-colors">
                    {sectionBox.title}
                  </h3>
                  <p className="text-xs leading-relaxed text-slate-600">
                    {sectionBox.desc}
                  </p>
                </div>
              </div>

              <div className="mt-4 flex items-center justify-between border-t border-slate-100 pt-3 text-xs font-semibold text-[#0B2C5F] group-hover:text-[#0D9488] transition-colors">
                <span>{sectionBox.cta}</span>
                <ArrowRight
                  className="h-4 w-4 transition-transform group-hover:translate-x-0.5"
                  aria-hidden="true"
                />
              </div>
            </button>
          ))}
        </div>
      </div>
    </section>
  );
};
