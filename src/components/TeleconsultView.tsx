import React, { useEffect, useState } from "react";
import {
  ArrowRight,
  CheckCircle2,
  Download,
  FileCheck2,
  Mic,
  MicOff,
  PhoneOff,
  Printer,
  ShieldAlert,
  Video,
  VideoOff,
} from "lucide-react";
import {
  DoctorProfile,
  PatientProfile,
  Prescription,
  TriageInput,
  TriageResult,
} from "../types/health";

interface TeleconsultViewProps {
  patient: PatientProfile;
  doctor: DoctorProfile;
  triageInput: TriageInput;
  triageResult: TriageResult | null;
  prescription: Prescription | null;
  onGeneratePrescription: (clinicalNotes: string) => void;
  onProceedToPharmacy: () => void;
  onViewHealthLocker: () => void;
}

export const TeleconsultView: React.FC<TeleconsultViewProps> = ({
  patient,
  doctor,
  triageInput,
  triageResult,
  prescription,
  onGeneratePrescription,
  onProceedToPharmacy,
  onViewHealthLocker,
}) => {
  const [micMuted, setMicMuted] = useState(false);
  const [videoOff, setVideoOff] = useState(false);
  const [elapsedSeconds, setElapsedSeconds] = useState(142);
  const allergyLabel = patient.allergies[0]?.split(" (")[0] ?? "documented allergies";
  const [doctorNotes, setDoctorNotes] = useState(
    `Clinical review completed; vitals stable. Contraindicated drug classes (${allergyLabel}) excluded and symptomatic support prescribed.`
  );

  useEffect(() => {
    if (prescription) return;
    const timer = window.setInterval(() => {
      setElapsedSeconds((prev) => prev + 1);
    }, 1000);
    return () => window.clearInterval(timer);
  }, [prescription]);

  const formatTimer = (sec: number) => {
    const mins = Math.floor(sec / 60)
      .toString()
      .padStart(2, "0");
    const rem = (sec % 60).toString().padStart(2, "0");
    return `${mins}:${rem}`;
  };

  const handleDownloadRx = () => {
    if (!prescription) return;
    const lines = [
      "GOVERNMENT OF INDIA · NATIONAL HEALTH AUTHORITY (NHA)",
      "eSANJEEVANI OFFICIAL DIGITAL e-PRESCRIPTION",
      "================================================================",
      `Prescription ID : ${prescription.id}`,
      `Issued At       : ${prescription.issuedAt}`,
      `Patient         : ${prescription.patientName} (${prescription.patientAge} yrs, Blood Group ${prescription.patientBloodGroup})`,
      `ABHA ID         : ${prescription.patientAbhaId}`,
      `Doctor          : ${prescription.doctorName} (${prescription.doctorQualification})`,
      `Reg. No.        : ${prescription.doctorRegNo} · ${prescription.hospital}`,
      `Department      : ${prescription.opdDepartment}`,
      "----------------------------------------------------------------",
      `Chief Complaints: ${prescription.symptomsSummary}`,
      `Diagnosis       : ${prescription.diagnosis}`,
      `Allergy Guard   : ${prescription.allergyCheckNote}`,
      "----------------------------------------------------------------",
      "PRESCRIBED MEDICINES (PMBJP JANAUSHADHI GENERICS):",
      ...prescription.medicines.map(
        (m, idx) =>
          `${idx + 1}. ${m.genericName} ${m.strength} [${m.bppiCode}]\n   Dosage: ${m.dosage} · ${m.timing} · ${m.durationDays} days (${m.quantity})\n   Note: ${m.instructions}`
      ),
      "----------------------------------------------------------------",
      "CLINICAL ADVICE:",
      ...prescription.advice.map((a) => `- ${a}`),
      `Follow-up Scheduled: ${prescription.followUpDate}`,
    ];

    const blob = new Blob([lines.join("\n")], { type: "text/plain;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `${prescription.id}.txt`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  const sharedRecords = patient.records.filter((r) =>
    triageInput.sharedRecordIds.includes(r.id)
  );

  return (
    <section aria-label="eSanjeevani Teleconsultation and e-Prescription" className="space-y-6">
      <div className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between no-print">
        <div>
          <p className="text-xs font-semibold text-[#0D9488]">
            Module C · eSanjeevani National Teleconsultation Service
          </p>
          <h1 className="font-display text-2xl font-bold tracking-tight text-[#0B2C5F] sm:text-3xl">
            {prescription
              ? "Official NHA-Stamped e-Prescription"
              : "Live eSanjeevani Teleconsultation Room"}
          </h1>
        </div>
        <div className="text-xs text-slate-600 font-mono tabular-nums">
          OPD: {doctor.department} · Reg: {doctor.registrationNo}
        </div>
      </div>

      {!prescription ? (
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
          {/* Left: Video Window */}
          <div className="rounded-xl border border-slate-200 bg-[#0B2C5F] text-white overflow-hidden lg:col-span-7 flex flex-col">
            <div className="flex items-center justify-between border-b border-white/15 px-5 py-3.5">
              <div className="min-w-0">
                <p className="font-display text-sm font-semibold text-white truncate">
                  {doctor.name} · {doctor.qualification}
                </p>
                <p className="text-xs text-slate-300 truncate">{doctor.hospital}</p>
              </div>
              <span className="rounded-md bg-white/15 px-2.5 py-1 font-mono text-xs font-semibold text-orange-300 tabular-nums shrink-0">
                Call {formatTimer(elapsedSeconds)}
              </span>
            </div>

            <div className="relative flex flex-1 min-h-[320px] items-center justify-center bg-slate-950 p-6">
              {doctor.avatarUrl ? (
                <div className="relative h-56 w-56 overflow-hidden rounded-2xl border border-slate-700 sm:h-64 sm:w-64">
                  <img
                    src={doctor.avatarUrl}
                    alt={doctor.name}
                    referrerPolicy="no-referrer"
                    className="h-full w-full object-cover"
                  />
                  <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-slate-950/90 via-slate-950/40 to-transparent px-3 py-2.5">
                    <p className="text-xs font-semibold text-white">{doctor.name}</p>
                    <p className="text-[11px] text-teal-300">Connected · Audio &amp; HD Video</p>
                  </div>
                </div>
              ) : (
                <div className="flex flex-col items-center gap-3 text-center">
                  <div className="flex h-24 w-24 items-center justify-center rounded-full bg-slate-800 font-display text-2xl font-bold text-teal-300">
                    {doctor.initials}
                  </div>
                  <p className="font-display text-base font-semibold">{doctor.name}</p>
                  <p className="text-xs text-slate-400">{doctor.hospital}</p>
                </div>
              )}

              {/* Citizen Self-View */}
              <div className="absolute bottom-4 right-4 w-28 overflow-hidden rounded-lg border border-slate-700 bg-slate-900 shadow-lg sm:w-36">
                {videoOff ? (
                  <div className="flex h-20 items-center justify-center bg-slate-800 text-xs text-slate-400">
                    Camera Off
                  </div>
                ) : (
                  <img
                    src={patient.avatarUrl}
                    alt={patient.name}
                    referrerPolicy="no-referrer"
                    className="h-20 w-full object-cover sm:h-24"
                  />
                )}
                <div className="bg-slate-900/90 px-2 py-1 text-[11px] font-medium text-slate-200 truncate">
                  {patient.name}
                </div>
              </div>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3 border-t border-white/15 bg-[#0B2C5F] px-5 py-4">
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setMicMuted((m) => !m)}
                  aria-label={micMuted ? "Unmute microphone" : "Mute microphone"}
                  aria-pressed={micMuted}
                  className={`inline-flex items-center gap-1.5 rounded-lg px-3.5 py-2 text-xs font-medium transition-colors ${
                    micMuted
                      ? "bg-rose-600 text-white"
                      : "bg-white/15 text-white hover:bg-white/25"
                  }`}
                >
                  {micMuted ? (
                    <MicOff className="h-4 w-4" aria-hidden="true" />
                  ) : (
                    <Mic className="h-4 w-4" aria-hidden="true" />
                  )}
                  <span>{micMuted ? "Muted" : "Mic On"}</span>
                </button>

                <button
                  type="button"
                  onClick={() => setVideoOff((v) => !v)}
                  aria-label={videoOff ? "Turn camera on" : "Turn camera off"}
                  aria-pressed={videoOff}
                  className={`inline-flex items-center gap-1.5 rounded-lg px-3.5 py-2 text-xs font-medium transition-colors ${
                    videoOff
                      ? "bg-rose-600 text-white"
                      : "bg-white/15 text-white hover:bg-white/25"
                  }`}
                >
                  {videoOff ? (
                    <VideoOff className="h-4 w-4" aria-hidden="true" />
                  ) : (
                    <Video className="h-4 w-4" aria-hidden="true" />
                  )}
                  <span>{videoOff ? "Video Off" : "Camera On"}</span>
                </button>
              </div>

              <button
                type="button"
                onClick={() => onGeneratePrescription(doctorNotes)}
                className="inline-flex items-center gap-2 rounded-lg bg-[#0D9488] px-4 py-2.5 text-xs font-semibold text-white hover:bg-teal-600 transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F97316]"
              >
                <PhoneOff className="h-4 w-4" aria-hidden="true" />
                <span>Complete Consultation &amp; Issue e-Prescription</span>
              </button>
            </div>
          </div>

          {/* Right: Doctor's Reference Panel */}
          <div className="rounded-xl border border-slate-200 bg-white p-6 space-y-5 lg:col-span-5">
            <div className="border-b border-slate-100 pb-4">
              <p className="text-xs font-semibold text-[#0D9488]">
                Doctor&apos;s Reference Panel · Auto-Synced ABHA History
              </p>
              <h2 className="mt-1 font-display text-lg font-bold text-[#0B2C5F]">
                Citizen: {patient.name}
              </h2>
              <p className="mt-0.5 text-xs text-slate-600 font-mono tabular-nums">
                ABHA {patient.abhaId} · {patient.age} yrs · Blood Group {patient.bloodGroup}
              </p>
            </div>

            <div data-testid="doctor-shared-symptoms" className="space-y-1.5">
              <h3 className="text-xs font-semibold text-slate-500">
                Synced Symptoms &amp; Triage Intake
              </h3>
              <p className="text-sm font-semibold text-slate-900">
                {triageInput.symptoms.length > 0
                  ? triageInput.symptoms.join(", ")
                  : "Fever, Cough, Headache"}
              </p>
              <p className="text-xs text-slate-600">
                Duration: {triageInput.duration} · Severity: {triageInput.severity}
                {triageResult ? ` · Urgency: ${triageResult.urgency}` : ""}
              </p>
              {triageInput.notes && (
                <p className="rounded-lg bg-[#F4F7FA] p-2.5 text-xs text-slate-700">
                  Citizen note: &ldquo;{triageInput.notes}&rdquo;
                </p>
              )}
              {triageInput.uploadedFileName && (
                <p className="text-xs font-semibold text-[#0D9488]">
                  Uploaded document: {triageInput.uploadedFileName}
                </p>
              )}
            </div>

            <div className="rounded-lg border border-rose-200 bg-rose-50/80 p-3.5 text-xs text-rose-900 space-y-1">
              <p className="font-bold flex items-center gap-1.5">
                <ShieldAlert className="h-4 w-4 shrink-0" aria-hidden="true" />
                <span>Synced ABDM Allergy Alert</span>
              </p>
              <p>
                Flagged allergies: <span className="font-bold">{patient.allergies.join(", ")}</span>. Prescribing system excludes contraindicated drug classes automatically.
              </p>
            </div>

            <div className="space-y-2">
              <h3 className="text-xs font-semibold text-slate-500">
                Synced Health Locker Records ({sharedRecords.length})
              </h3>
              <ul className="space-y-2">
                {sharedRecords.map((rec) => (
                  <li
                    key={rec.id}
                    className="rounded-lg border border-slate-200 bg-[#F4F7FA] p-3 text-xs space-y-1"
                  >
                    <p className="font-semibold text-slate-900">{rec.title}</p>
                    <p className="text-slate-600">{rec.summary}</p>
                  </li>
                ))}
              </ul>
            </div>

            <div className="space-y-1.5 border-t border-slate-100 pt-4">
              <label
                htmlFor="clinician-notes"
                className="block text-xs font-semibold text-slate-700"
              >
                Doctor Consultation Observation
              </label>
              <textarea
                id="clinician-notes"
                rows={3}
                value={doctorNotes}
                onChange={(e) => setDoctorNotes(e.target.value)}
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-xs text-slate-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0B2C5F]"
              />
            </div>
          </div>
        </div>
      ) : (
        <div className="space-y-6">
          {/* Auto-Save Confirmation Banner */}
          <div className="flex flex-col gap-3 rounded-xl border border-teal-200 bg-teal-50 p-4 sm:flex-row sm:items-center sm:justify-between no-print">
            <div className="flex items-start gap-3">
              <FileCheck2 className="h-5 w-5 text-[#0D9488] shrink-0 mt-0.5" aria-hidden="true" />
              <div className="text-sm">
                <p className="font-bold text-slate-900">
                  Official NHA e-Prescription Saved Back to ABDM Health Locker
                </p>
                <p className="text-xs text-slate-700">
                  Rx {prescription.id} is stored in {patient.name}&apos;s Health Locker and synced to PMBJP Janaushadhi Kendra Finder.
                </p>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2 shrink-0">
              <button
                type="button"
                onClick={onViewHealthLocker}
                className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs font-semibold text-[#0B2C5F] hover:bg-slate-50 whitespace-nowrap shrink-0"
              >
                View in Health Locker
              </button>
              <button
                type="button"
                onClick={() => window.print()}
                className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs font-semibold text-slate-800 hover:bg-slate-50 whitespace-nowrap shrink-0"
              >
                <Printer className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Print</span>
              </button>
              <button
                type="button"
                onClick={handleDownloadRx}
                className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs font-semibold text-slate-800 hover:bg-slate-50 whitespace-nowrap shrink-0"
              >
                <Download className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Download Rx</span>
              </button>
              <button
                type="button"
                onClick={onProceedToPharmacy}
                className="inline-flex items-center gap-2 rounded-lg bg-[#0B2C5F] px-4 py-2 text-xs font-semibold text-white hover:bg-[#08224A] whitespace-nowrap shrink-0"
              >
                <span>Find Janaushadhi Generics</span>
                <ArrowRight className="h-3.5 w-3.5 text-[#F97316]" aria-hidden="true" />
              </button>
            </div>
          </div>

          {/* Official NHA-Stamped e-Prescription Card */}
          <article
            data-testid="official-eprescription"
            className="print-only-card rounded-xl border border-slate-200 bg-white p-6 sm:p-8 space-y-6"
          >
            <div className="flex flex-col gap-4 border-b border-slate-200 pb-6 sm:flex-row sm:items-start sm:justify-between">
              <div className="space-y-1">
                <p className="text-xs font-bold text-[#0B2C5F]">
                  GOVERNMENT OF INDIA · NATIONAL HEALTH AUTHORITY (NHA) · eSANJEEVANI
                </p>
                <h2 className="font-display text-xl font-bold text-slate-900">
                  {prescription.hospital}
                </h2>
                <p className="text-sm text-slate-700">
                  {prescription.doctorName} · {prescription.doctorQualification} · Reg:{" "}
                  <span className="font-mono">{prescription.doctorRegNo}</span>
                </p>
              </div>
              <div className="flex flex-col items-start sm:items-end gap-1">
                <span className="rounded border-2 border-[#0B2C5F] px-2.5 py-0.5 font-mono text-xs font-bold tracking-wider text-[#0B2C5F]">
                  NHA VERIFIED DIGITAL Rx
                </span>
                <p className="font-mono text-sm font-bold text-slate-900 tabular-nums">
                  {prescription.id}
                </p>
                <p className="text-xs text-slate-500 font-mono tabular-nums">
                  {prescription.issuedAt}
                </p>
              </div>
            </div>

            <div className="grid grid-cols-1 gap-4 rounded-lg bg-[#F4F7FA] p-4 text-sm sm:grid-cols-3">
              <div>
                <p className="text-xs text-slate-500">Citizen Profile</p>
                <p className="font-semibold text-slate-900">
                  {prescription.patientName} ({prescription.patientAge} yrs · {prescription.patientBloodGroup})
                </p>
                <p className="font-mono text-xs text-slate-600 tabular-nums">
                  ABHA: {prescription.patientAbhaId}
                </p>
              </div>
              <div>
                <p className="text-xs text-slate-500">Chief Complaints</p>
                <p className="font-medium text-slate-900">
                  {prescription.symptomsSummary}
                </p>
              </div>
              <div>
                <p className="text-xs text-slate-500">Provisional Diagnosis</p>
                <p className="font-semibold text-slate-900">
                  {prescription.diagnosis}
                </p>
              </div>
            </div>

            <div className="flex items-center gap-2 text-xs font-semibold text-[#0D9488]">
              <CheckCircle2 className="h-4 w-4 shrink-0" aria-hidden="true" />
              <span>{prescription.allergyCheckNote}</span>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full border-collapse text-left text-sm">
                <thead>
                  <tr className="border-b border-slate-200 text-xs font-semibold text-slate-500">
                    <th className="py-2.5 pr-4">Generic Molecule (Janaushadhi)</th>
                    <th className="py-2.5 pr-4">Dosage &amp; Timing</th>
                    <th className="py-2.5 pr-4">Duration</th>
                    <th className="py-2.5 text-right">BPPI Code</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {prescription.medicines.map((med) => (
                    <tr key={med.id}>
                      <td className="py-3.5 pr-4 align-top">
                        <p className="font-semibold text-slate-900">
                          {med.genericName} · {med.strength}
                        </p>
                        <p className="text-xs text-slate-500">
                          Branded ref: {med.brandEquivalent} · {med.instructions}
                        </p>
                      </td>
                      <td className="py-3.5 pr-4 align-top text-slate-800">
                        <p className="font-medium">{med.dosage}</p>
                        <p className="text-xs text-slate-500">{med.timing}</p>
                      </td>
                      <td className="py-3.5 pr-4 align-top font-mono text-xs text-slate-800 tabular-nums">
                        {med.durationDays} days ({med.quantity})
                      </td>
                      <td className="py-3.5 align-top text-right font-mono text-xs font-semibold text-[#0D9488] tabular-nums">
                        {med.bppiCode}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <div className="grid grid-cols-1 gap-6 border-t border-slate-200 pt-5 sm:grid-cols-2">
              <div className="space-y-1.5">
                <h3 className="text-xs font-semibold text-slate-500">
                  Clinical Advice &amp; Home Care
                </h3>
                <ul className="list-disc pl-4 space-y-1 text-xs text-slate-700">
                  {prescription.advice.map((item) => (
                    <li key={item}>{item}</li>
                  ))}
                </ul>
              </div>
              <div className="space-y-1 sm:text-right">
                <h3 className="text-xs font-semibold text-slate-500">
                  Next OPD Follow-Up
                </h3>
                <p className="font-mono text-sm font-semibold text-[#0B2C5F] tabular-nums">
                  {prescription.followUpDate}
                </p>
                <p className="text-xs text-slate-500">
                  Digitally signed by {prescription.doctorName} · NHA eSanjeevani
                </p>
              </div>
            </div>
          </article>
        </div>
      )}
    </section>
  );
};
