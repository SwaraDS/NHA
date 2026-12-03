import React, { useMemo, useState } from "react";
import {
  Activity,
  ArrowRight,
  BellRing,
  CalendarClock,
  FileHeart,
  Pill,
  ShieldAlert,
  ShieldCheck,
  Stethoscope,
  Store,
  Video,
} from "lucide-react";
import {
  DashboardActivityCategory,
  DoctorProfile,
  DosageReminder,
  HealthTrendMetricId,
  PatientProfile,
  PharmacyOrder,
  PortalLanguage,
  PortalSection,
  Prescription,
  TriageResult,
} from "../types/health";
import { buildPatientDashboardSummary } from "../utils/healthEngine";

interface PatientDashboardProps {
  language: PortalLanguage;
  patient: PatientProfile;
  triageResult: TriageResult | null;
  selectedDoctor: DoctorProfile;
  prescription: Prescription | null;
  orders: PharmacyOrder[];
  reminders: DosageReminder[];
  followUpSlot: string;
  autoReorderPlaced: boolean;
  onNavigateSection: (section: PortalSection) => void;
  onStartTriage: () => void;
}

export const PatientDashboard: React.FC<PatientDashboardProps> = ({
  language,
  patient,
  triageResult,
  selectedDoctor,
  prescription,
  orders,
  reminders,
  followUpSlot,
  autoReorderPlaced,
  onNavigateSection,
  onStartTriage,
}) => {
  const [selectedMetric, setSelectedMetric] =
    useState<HealthTrendMetricId>("bp");
  const [selectedPointIdx, setSelectedPointIdx] = useState<number>(5);
  const [activityFilter, setActivityFilter] =
    useState<DashboardActivityCategory>("all");
  const [avatarFailed, setAvatarFailed] = useState(false);

  const isHi = language === "hi";

  const summary = useMemo(
    () =>
      buildPatientDashboardSummary({
        patient,
        triageResult,
        prescription,
        orders,
        reminders,
        followUpSlot,
        autoReorderPlaced,
      }),
    [
      patient,
      triageResult,
      prescription,
      orders,
      reminders,
      followUpSlot,
      autoReorderPlaced,
    ]
  );

  const activeSeries =
    summary.trendSeries.find((s) => s.id === selectedMetric) ??
    summary.trendSeries[0];

  const clampedPointIdx = Math.min(
    selectedPointIdx,
    Math.max(0, activeSeries.points.length - 1)
  );
  const inspectedPoint = activeSeries.points[clampedPointIdx];

  const filteredActivity = useMemo(() => {
    if (activityFilter === "all") return summary.recentActivity;
    return summary.recentActivity.filter(
      (item) => item.category === activityFilter
    );
  }, [activityFilter, summary.recentActivity]);

  // SVG chart geometry (viewBox 560 x 196)
  const chartWidth = 560;
  const chartHeight = 196;
  const padLeft = 38;
  const padRight = 22;
  const padTop = 18;
  const padBottom = 30;
  const plotWidth = chartWidth - padLeft - padRight;
  const plotHeight = chartHeight - padTop - padBottom;

  const valueRange = Math.max(1, activeSeries.maxVal - activeSeries.minVal);
  const chartCoords = activeSeries.points.map((pt, idx) => {
    const x =
      activeSeries.points.length > 1
        ? padLeft + (idx / (activeSeries.points.length - 1)) * plotWidth
        : padLeft + plotWidth / 2;
    const normY = Math.min(
      1,
      Math.max(0, (pt.value - activeSeries.minVal) / valueRange)
    );
    const y = padTop + plotHeight - normY * plotHeight;
    return { x, y, pt, idx };
  });

  const polylinePoints = chartCoords
    .map((c) => `${c.x.toFixed(1)},${c.y.toFixed(1)}`)
    .join(" ");

  const areaPath =
    chartCoords.length > 0
      ? `M ${chartCoords[0].x.toFixed(1)},${(padTop + plotHeight).toFixed(1)} ` +
        chartCoords
          .map((c) => `L ${c.x.toFixed(1)},${c.y.toFixed(1)}`)
          .join(" ") +
        ` L ${chartCoords[chartCoords.length - 1].x.toFixed(1)},${(
          padTop + plotHeight
        ).toFixed(1)} Z`
      : "";

  const quickLinks: {
    id: string;
    title: string;
    subtitle: string;
    meta: string;
    target: PortalSection;
    action: () => void;
    icon: React.ReactNode;
  }[] = [
    {
      id: "ql-triage",
      title: isHi ? "लक्षण जांच एवं OPD ट्राइएज" : "Symptom Intake & OPD Triage",
      subtitle: triageResult
        ? `${triageResult.recommendedOpd} · ${triageResult.urgency}`
        : isHi
          ? "AI या क्लिनिकल प्रोटोकॉल से विशेषज्ञ चुनें"
          : "Match symptoms to eSanjeevani OPD queue",
      meta: triageResult ? "Triage Ready" : "Step 2",
      target: "unified",
      action: onStartTriage,
      icon: <Stethoscope className="h-4 w-4 text-[#0D9488]" aria-hidden="true" />,
    },
    {
      id: "ql-locker",
      title: isHi ? "ABDM हेल्थ लॉकर" : "ABDM Health Locker",
      subtitle: isHi
        ? `${summary.syncedRecordsCount} सिंक रिकॉर्ड · एलर्जी सुरक्षा सक्रिय`
        : `${summary.syncedRecordsCount} synced records · ${
            patient.allergies[0]?.split(" (")[0] ?? "Allergy"
          } guard`,
      meta: `${summary.syncedRecordsCount} Records`,
      target: "locker",
      action: () => onNavigateSection("locker"),
      icon: <FileHeart className="h-4 w-4 text-[#0B2C5F]" aria-hidden="true" />,
    },
    {
      id: "ql-esanjeevani",
      title: isHi ? "ई-संजीवनी टेली-OPD" : "eSanjeevani Tele-OPD",
      subtitle: prescription
        ? `Rx ${prescription.id} issued`
        : `${selectedDoctor.name} · ~${selectedDoctor.waitTimeMins} min wait`,
      meta: prescription ? "Rx Issued" : "Live OPD",
      target: "esanjeevani",
      action: () => onNavigateSection("esanjeevani"),
      icon: <Video className="h-4 w-4 text-[#0D9488]" aria-hidden="true" />,
    },
    {
      id: "ql-janaushadhi",
      title: isHi ? "जनऔषधि जेनेरिक फ़ार्मेसी" : "Janaushadhi Generic Finder",
      subtitle:
        orders.length > 0
          ? `Order ${orders[0].orderId} · ₹${orders[0].totalSaved} saved`
          : isHi
            ? `निकटतम केंद्र पर ₹${summary.potentialSavingsInr} तक की बचत`
            : `Est. ₹${summary.potentialSavingsInr} generic savings nearby`,
      meta: orders.length > 0 ? "Ordered" : "75%+ Off",
      target: "janaushadhi",
      action: () => onNavigateSection("janaushadhi"),
      icon: <Store className="h-4 w-4 text-[#F97316]" aria-hidden="true" />,
    },
    {
      id: "ql-pmjay",
      title: isHi ? "आयुष्मान भारत PM-JAY" : "Ayushman Bharat PM-JAY",
      subtitle: isHi
        ? "₹5 लाख वार्षिक कैशलेस अस्पताल कवरेज जांचें"
        : "Verify ₹5 Lakh annual cashless family cover",
      meta: "₹5L Cover",
      target: "pmjay",
      action: () => onNavigateSection("pmjay"),
      icon: <ShieldCheck className="h-4 w-4 text-[#0B2C5F]" aria-hidden="true" />,
    },
    {
      id: "ql-alerts",
      title: isHi ? "AI केयर अलर्ट व दवा रिमाइंडर" : "AI Care Alerts & Reminders",
      subtitle: isHi
        ? `आज ${summary.takenCount}/${summary.totalReminders} खुराक ली गई · 2-दिन रिफ़िल अलर्ट`
        : `${summary.takenCount}/${summary.totalReminders} doses logged · 2-day refill watch`,
      meta: `${summary.adherencePercent}% Adherence`,
      target: "alerts",
      action: () => onNavigateSection("alerts"),
      icon: <BellRing className="h-4 w-4 text-[#F97316]" aria-hidden="true" />,
    },
  ];

  const primaryCtaLabel = prescription
    ? isHi
      ? "जनऔषधि जेनेरिक ऑर्डर देखें"
      : "Order Prescribed Generics"
    : triageResult
      ? isHi
        ? "ई-संजीवनी परामर्श शुरू करें"
        : "Enter eSanjeevani Consult"
      : isHi
        ? "लक्षण जांच एवं OPD ट्राइएज शुरू करें"
        : "Start Symptom Check & OPD Triage";

  const handlePrimaryCta = () => {
    if (prescription) {
      onNavigateSection("janaushadhi");
    } else if (triageResult) {
      onNavigateSection("esanjeevani");
    } else {
      onStartTriage();
    }
  };

  return (
    <section
      aria-label="Personalized Patient Health Dashboard"
      data-testid="patient-dashboard"
      className="space-y-6"
    >
      {/* 1. Personalized Citizen Overview Banner + Live KPI Strip */}
      <div className="rounded-xl border border-slate-200 bg-white p-6 sm:p-8">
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

            <div className="space-y-1">
              <p className="text-xs font-semibold text-[#0D9488]">
                {isHi
                  ? "व्यक्तिगत नागरिक स्वास्थ्य डैशबोर्ड · ABHA सिंगल साइन-ऑन"
                  : "Personalized Citizen Health Dashboard · ABHA Single Sign-On"}
              </p>
              <h1 className="font-display text-2xl font-bold tracking-tight text-[#0B2C5F]">
                {isHi ? `नमस्ते, ${patient.name}` : `Welcome back, ${patient.name}`}
              </h1>
              <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-slate-600 sm:text-sm">
                <span className="font-mono font-semibold text-slate-900 tabular-nums">
                  ABHA: {patient.abhaId}
                </span>
                <span className="hidden sm:inline text-slate-300" aria-hidden="true">·</span>
                <span>{patient.location}</span>
                <span className="hidden sm:inline text-slate-300" aria-hidden="true">·</span>
                <span className="font-semibold text-[#0B2C5F]">
                  {isHi ? `रक्त समूह: ${patient.bloodGroup}` : `Blood Group: ${patient.bloodGroup}`}
                </span>
              </div>
              <p className="inline-flex items-center gap-1.5 text-xs font-semibold text-rose-700 pt-0.5">
                <ShieldAlert className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                <span>
                  {isHi ? "एलर्जी सुरक्षा: " : "Allergy Alert: "}
                  {patient.allergies[0]}
                </span>
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-3 shrink-0">
            <button
              type="button"
              onClick={handlePrimaryCta}
              className="inline-flex min-h-[44px] items-center gap-2 rounded-lg bg-[#0B2C5F] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#08224A] transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F97316]"
            >
              <span>{primaryCtaLabel}</span>
              <ArrowRight className="h-4 w-4 text-[#F97316]" aria-hidden="true" />
            </button>
          </div>
        </div>

        {/* 4-Column Hairline KPI Summary Row */}
        <div className="mt-6 grid grid-cols-1 gap-5 border-t border-slate-200 pt-6 sm:grid-cols-2 lg:grid-cols-4">
          <div className="space-y-1">
            <p className="text-xs font-medium text-slate-500">
              {isHi ? "आगामी ई-संजीवनी OPD" : "Next eSanjeevani Follow-up"}
            </p>
            <p className="font-mono text-base font-bold text-[#0B2C5F] tabular-nums">
              {summary.activeFollowUpSlot}
            </p>
            <p className="text-xs text-slate-600">{selectedDoctor.name}</p>
          </div>

          <div className="space-y-1">
            <p className="text-xs font-medium text-slate-500">
              {isHi ? "आज की दवा अनुपालन दर" : "Daily Dose Adherence"}
            </p>
            <p className="font-mono text-base font-bold text-[#0D9488] tabular-nums">
              {summary.takenCount}/{summary.totalReminders}{" "}
              <span className="text-xs font-semibold text-slate-600">
                ({summary.adherencePercent}%)
              </span>
            </p>
            <p className="text-xs text-slate-600">
              {prescription
                ? `Active Rx ${prescription.id}`
                : patient.chronicBaseline ?? "Baseline schedule"}
            </p>
          </div>

          <div className="space-y-1">
            <p className="text-xs font-medium text-slate-500">
              {isHi ? "ABDM हेल्थ लॉकर रिकॉर्ड" : "Synced ABDM Records"}
            </p>
            <p className="font-mono text-base font-bold text-slate-900 tabular-nums">
              {summary.syncedRecordsCount}{" "}
              <span className="text-xs font-normal text-slate-600">
                {isHi ? "सत्यापित दस्तावेज़" : "verified records"}
              </span>
            </p>
            <p className="text-xs text-slate-600">
              Latest: {patient.records[0]?.date ?? "Today"}
            </p>
          </div>

          <div className="space-y-1">
            <p className="text-xs font-medium text-slate-500">
              {isHi ? "जनऔषधि जेनेरिक बचत" : "Janaushadhi Savings"}
            </p>
            <p className="font-mono text-base font-bold text-[#F97316] tabular-nums">
              ₹{summary.potentialSavingsInr}
            </p>
            <p className="text-xs text-slate-600">
              {orders.length > 0
                ? `${orders.length} active Kendra order`
                : "Up to 78% off branded MRP"}
            </p>
          </div>
        </div>
      </div>

      {/* 2. Health Trends (7 Cols) + Quick Links Hub (5 Cols) */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Left: Interactive Health Trends & Vitals */}
        <div className="rounded-xl border border-slate-200 bg-white p-6 flex flex-col justify-between lg:col-span-7">
          <div className="space-y-4">
            <div className="space-y-3">
              <div>
                <h2 className="font-display text-lg font-bold text-[#0B2C5F] flex items-center gap-2">
                  <Activity className="h-4 w-4 text-[#0D9488]" aria-hidden="true" />
                  <span>
                    {isHi
                      ? "स्वास्थ्य रुझान और वाइटल मॉनिटर"
                      : "Health Trends & ABDM Vitals"}
                  </span>
                </h2>
                <p className="text-xs text-slate-600">
                  {isHi
                    ? "ABDM डायग्नोस्टिक लैब और दैनिक दवा ट्रैकिंग से सिंक डेटा"
                    : "Longitudinal readings synced from ABDM labs & daily adherence logs"}
                </p>
              </div>

              {/* Single-row Segmented Metric Selector */}
              <div
                role="group"
                aria-label="Select health trend metric"
                className="flex items-center gap-1 overflow-x-auto rounded-lg bg-slate-100 p-1 w-full sm:w-fit"
              >
                {summary.trendSeries.map((series) => {
                  const isActive = series.id === activeSeries.id;
                  return (
                    <button
                      key={series.id}
                      type="button"
                      aria-pressed={isActive}
                      onClick={() => {
                        setSelectedMetric(series.id);
                        setSelectedPointIdx(series.points.length - 1);
                      }}
                      className={`rounded-md px-3 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
                        isActive
                          ? "bg-white text-[#0B2C5F] shadow-xs"
                          : "text-slate-600 hover:text-slate-900"
                      }`}
                    >
                      {isHi ? series.labelHi : series.label}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Active Metric Header Strip */}
            <div className="flex flex-wrap items-baseline justify-between gap-3 border-y border-slate-100 py-3">
              <div className="flex items-baseline gap-3">
                <span className="font-mono text-2xl font-bold text-[#0B2C5F] tabular-nums">
                  {activeSeries.currentDisplay}
                </span>
                <span className="text-xs font-medium text-slate-600">
                  {activeSeries.deltaLabel}
                </span>
              </div>
              <div className="flex items-center gap-2 text-xs">
                <span
                  className={`font-semibold ${
                    activeSeries.statusTone === "watch"
                      ? "text-[#F97316]"
                      : "text-[#0D9488]"
                  }`}
                >
                  {activeSeries.statusLabel}
                </span>
                <span className="text-slate-300" aria-hidden="true">·</span>
                <span className="font-mono text-slate-500 tabular-nums">
                  {activeSeries.baselineLabel}
                </span>
              </div>
            </div>

            {/* Interactive SVG Trend Chart */}
            <div className="w-full">
              <svg
                viewBox={`0 0 ${chartWidth} ${chartHeight}`}
                role="img"
                aria-label={`${activeSeries.label} trend chart from ${activeSeries.points[0]?.dateLabel} to ${activeSeries.points[activeSeries.points.length - 1]?.dateLabel}`}
                data-testid="health-trend-svg"
                className="w-full h-44 sm:h-48 select-none"
              >
                <defs>
                  <linearGradient id="nhaTrendFill" x1="0" y1="0" x2="0" y2="1">
                    <stop
                      offset="0%"
                      stopColor={
                        activeSeries.statusTone === "watch" ? "#F97316" : "#0D9488"
                      }
                      stopOpacity="0.22"
                    />
                    <stop
                      offset="100%"
                      stopColor={
                        activeSeries.statusTone === "watch" ? "#F97316" : "#0D9488"
                      }
                      stopOpacity="0.02"
                    />
                  </linearGradient>
                </defs>

                {/* Horizontal Gridlines */}
                {[0, 0.5, 1].map((ratio) => {
                  const y = padTop + plotHeight * ratio;
                  const val =
                    activeSeries.maxVal -
                    ratio * (activeSeries.maxVal - activeSeries.minVal);
                  const formattedTick =
                    activeSeries.id === "temp"
                      ? val.toFixed(1)
                      : Math.round(val).toString();
                  return (
                    <g key={ratio}>
                      <line
                        x1={padLeft}
                        y1={y}
                        x2={chartWidth - padRight}
                        y2={y}
                        stroke="#E2E8F0"
                        strokeDasharray="3 3"
                        strokeWidth="1"
                      />
                      <text
                        x={padLeft - 8}
                        y={y + 4}
                        textAnchor="end"
                        className="fill-slate-400 font-mono text-[10px]"
                      >
                        {formattedTick}
                      </text>
                    </g>
                  );
                })}

                {/* Area & Line */}
                <path d={areaPath} fill="url(#nhaTrendFill)" />
                <polyline
                  fill="none"
                  stroke={
                    activeSeries.statusTone === "watch" ? "#F97316" : "#0D9488"
                  }
                  strokeWidth="2.5"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  points={polylinePoints}
                />

                {/* Interactive Data Points */}
                {chartCoords.map(({ x, y, pt, idx }) => {
                  const isSelected = idx === clampedPointIdx;
                  const strokeColor =
                    activeSeries.statusTone === "watch" ? "#F97316" : "#0D9488";
                  return (
                    <g key={pt.dateLabel}>
                      <circle
                        cx={x}
                        cy={y}
                        r={isSelected ? 6.5 : 4.5}
                        fill={isSelected ? "#0B2C5F" : "#FFFFFF"}
                        stroke={strokeColor}
                        strokeWidth={isSelected ? 2.5 : 2}
                        className="cursor-pointer transition-all"
                        onClick={() => setSelectedPointIdx(idx)}
                      />
                      {/* Invisible larger hit target for click/tap */}
                      <circle
                        cx={x}
                        cy={y}
                        r={16}
                        fill="transparent"
                        role="button"
                        tabIndex={0}
                        aria-label={`${pt.dateLabel}: ${pt.displayValue} (${pt.note})`}
                        className="cursor-pointer focus:outline-none"
                        onClick={() => setSelectedPointIdx(idx)}
                        onKeyDown={(e) => {
                          if (e.key === "Enter" || e.key === " ") {
                            e.preventDefault();
                            setSelectedPointIdx(idx);
                          }
                        }}
                      />
                      <text
                        x={x}
                        y={chartHeight - 8}
                        textAnchor="middle"
                        className={`font-mono text-[10px] ${
                          isSelected
                            ? "fill-[#0B2C5F] font-bold"
                            : "fill-slate-500"
                        }`}
                      >
                        {pt.dateLabel}
                      </text>
                    </g>
                  );
                })}
              </svg>
            </div>
          </div>

          {/* Inspected Reading Readout Bar */}
          <div className="mt-4 flex flex-wrap items-center justify-between gap-2 rounded-lg bg-[#F4F7FA] px-4 py-2.5 text-xs">
            <div className="flex flex-wrap items-center gap-2">
              <span className="font-mono font-bold text-[#0B2C5F] tabular-nums">
                {inspectedPoint.dateLabel}
              </span>
              <span className="text-slate-300" aria-hidden="true">·</span>
              <span className="font-mono font-bold text-[#0D9488] tabular-nums">
                {inspectedPoint.displayValue}
              </span>
              <span className="text-slate-300" aria-hidden="true">·</span>
              <span className="text-slate-700">{inspectedPoint.note}</span>
            </div>
            <span className="text-[11px] text-slate-500">
              {isHi
                ? "बिंदु पर क्लिक करके विवरण देखें"
                : "Select any chart point to inspect reading"}
            </span>
          </div>
        </div>

        {/* Right: Quick Links Hub */}
        <div className="rounded-xl border border-slate-200 bg-white lg:col-span-5 flex flex-col">
          <div className="border-b border-slate-200 px-6 py-4">
            <h2 className="font-display text-lg font-bold text-[#0B2C5F]">
              {isHi ? "त्वरित सेवा लिंक (Quick Links)" : "Quick Links Across NHA Services"}
            </h2>
            <p className="text-xs text-slate-600">
              {isHi
                ? "बिना अलग लॉगिन के किसी भी पोर्टल मॉड्यूल पर सीधे जाएं"
                : "Jump directly to any integrated health service with one ABHA session"}
            </p>
          </div>

          <nav
            aria-label="Patient Dashboard quick links"
            className="divide-y divide-slate-200 flex-1"
          >
            {quickLinks.map((link) => (
              <button
                key={link.id}
                type="button"
                onClick={link.action}
                className="flex w-full min-h-[56px] items-center justify-between gap-3 px-6 py-3.5 text-left hover:bg-[#F4F7FA] transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[#0B2C5F]"
              >
                <div className="flex items-start gap-3 min-w-0">
                  <span className="mt-0.5 flex h-8 w-8 items-center justify-center rounded-lg bg-[#F4F7FA] shrink-0">
                    {link.icon}
                  </span>
                  <div className="min-w-0">
                    <p className="text-sm font-semibold text-[#0B2C5F] truncate">
                      {link.title}
                    </p>
                    <p className="text-xs text-slate-600 truncate">
                      {link.subtitle}
                    </p>
                  </div>
                </div>
                <div className="flex items-center gap-2 shrink-0">
                  <span className="font-mono text-[11px] font-semibold text-[#0D9488] tabular-nums whitespace-nowrap">
                    {link.meta}
                  </span>
                  <ArrowRight className="h-3.5 w-3.5 text-slate-400" aria-hidden="true" />
                </div>
              </button>
            ))}
          </nav>
        </div>
      </div>

      {/* 3. Recent Citizen Health Activity Timeline */}
      <div className="rounded-xl border border-slate-200 bg-white">
        <div className="flex flex-col gap-3 border-b border-slate-200 px-6 py-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2 className="font-display text-lg font-bold text-[#0B2C5F]">
              {isHi ? "हाल की स्वास्थ्य गतिविधि" : "Recent Health Activity & Synced Events"}
            </h2>
            <p className="text-xs text-slate-600">
              {isHi
                ? "ई-संजीवनी परामर्श, जनऔषधि ऑर्डर और ABDM लैब रिपोर्ट का एकीकृत सारांश"
                : "Unified timeline of eSanjeevani visits, Janaushadhi orders, and ABDM Health Locker updates"}
            </p>
          </div>

          <div
            role="group"
            aria-label="Filter recent health activity"
            className="flex flex-wrap items-center gap-1 rounded-lg bg-slate-100 p-1"
          >
            {(
              [
                { id: "all", label: isHi ? "सभी" : "All" },
                { id: "consultation", label: isHi ? "परामर्श" : "Consultations" },
                { id: "locker", label: isHi ? "लॉकर" : "Lab & Locker" },
                { id: "pharmacy", label: isHi ? "जनऔषधि" : "Pharmacy" },
              ] as const
            ).map((tab) => {
              const active = activityFilter === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  aria-pressed={active}
                  onClick={() => setActivityFilter(tab.id)}
                  className={`rounded-md px-3 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
                    active
                      ? "bg-white text-[#0B2C5F] shadow-xs"
                      : "text-slate-600 hover:text-slate-900"
                  }`}
                >
                  {tab.label}
                </button>
              );
            })}
          </div>
        </div>

        {filteredActivity.length === 0 ? (
          <div className="px-6 py-10 text-center space-y-3">
            <p className="text-sm font-medium text-slate-700">
              {activityFilter === "consultation"
                ? "No teleconsultation or triage activity recorded in this session yet."
                : activityFilter === "pharmacy"
                  ? "No Janaushadhi pharmacy orders placed in this session yet."
                  : "No matching health activity found for this filter."}
            </p>
            <div className="flex flex-wrap items-center justify-center gap-3">
              <button
                type="button"
                onClick={() => setActivityFilter("all")}
                className="rounded-lg border border-slate-300 bg-white px-4 py-2 text-xs font-semibold text-[#0B2C5F] hover:bg-slate-50"
              >
                Show All Activity
              </button>
              {activityFilter === "consultation" && (
                <button
                  type="button"
                  onClick={onStartTriage}
                  className="rounded-lg bg-[#0D9488] px-4 py-2 text-xs font-semibold text-white hover:bg-teal-700"
                >
                  Start Symptom Intake
                </button>
              )}
              {activityFilter === "pharmacy" && (
                <button
                  type="button"
                  onClick={() => onNavigateSection("janaushadhi")}
                  className="rounded-lg bg-[#0D9488] px-4 py-2 text-xs font-semibold text-white hover:bg-teal-700"
                >
                  Open Janaushadhi Finder
                </button>
              )}
            </div>
          </div>
        ) : (
          <div className="divide-y divide-slate-200">
            {filteredActivity.map((item) => (
              <div
                key={item.id}
                className="flex flex-col gap-3 px-6 py-4 sm:flex-row sm:items-center sm:justify-between"
              >
                <div className="flex items-start gap-3 min-w-0">
                  <span className="mt-0.5 flex h-8 w-8 items-center justify-center rounded-lg bg-[#F4F7FA] text-[#0B2C5F] shrink-0">
                    {item.category === "pharmacy" ? (
                      <Pill className="h-4 w-4 text-[#F97316]" aria-hidden="true" />
                    ) : item.category === "consultation" ? (
                      <CalendarClock
                        className="h-4 w-4 text-[#0D9488]"
                        aria-hidden="true"
                      />
                    ) : (
                      <FileHeart
                        className="h-4 w-4 text-[#0B2C5F]"
                        aria-hidden="true"
                      />
                    )}
                  </span>

                  <div className="space-y-1 min-w-0">
                    <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500">
                      <span className="font-semibold text-[#0D9488]">
                        {item.category === "pharmacy"
                          ? "Janaushadhi PMBJP"
                          : item.category === "consultation"
                            ? "eSanjeevani OPD"
                            : "ABDM Health Locker"}
                      </span>
                      <span aria-hidden="true">·</span>
                      <span>{item.sourceLabel}</span>
                      <span aria-hidden="true">·</span>
                      <span className="font-mono tabular-nums">
                        {item.timestamp}
                      </span>
                    </div>
                    <h3 className="text-sm font-semibold text-slate-900">
                      {item.title}
                    </h3>
                    <p className="text-xs text-slate-600 leading-relaxed">
                      {item.detail}
                    </p>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => onNavigateSection(item.targetSection)}
                  className="self-start inline-flex min-h-[36px] items-center gap-1.5 rounded-md border border-slate-300 bg-white px-3.5 py-1.5 text-xs font-semibold text-[#0B2C5F] hover:bg-slate-50 transition-colors whitespace-nowrap shrink-0 sm:self-center"
                >
                  <span>{item.actionLabel}</span>
                  <ArrowRight className="h-3.5 w-3.5 text-[#0D9488]" aria-hidden="true" />
                </button>
              </div>
            ))}
          </div>
        )}
      </div>
    </section>
  );
};
