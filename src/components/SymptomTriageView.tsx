import React, { useState } from "react";
import {
  AlertTriangle,
  ArrowRight,
  CheckCircle2,
  Clock,
  FileUp,
  Loader2,
  ShieldAlert,
  Stethoscope,
  UploadCloud,
  Video,
} from "lucide-react";
import { COMMON_SYMPTOMS, DOCTORS_CATALOG } from "../data/mockAbdmData";
import {
  DoctorProfile,
  PatientProfile,
  TriageInput,
  TriageResult,
} from "../types/health";
import {
  analyzeSymptomsProtocol,
  matchDoctorsForOpd,
} from "../utils/healthEngine";

interface SymptomTriageViewProps {
  patient: PatientProfile;
  triageInput: TriageInput;
  triageResult: TriageResult | null;
  onUpdateInput: (next: TriageInput) => void;
  onTriageComplete: (result: TriageResult) => void;
  onSelectDoctorForConsult: (doctor: DoctorProfile) => void;
}

export const SymptomTriageView: React.FC<SymptomTriageViewProps> = ({
  patient,
  triageInput,
  triageResult,
  onUpdateInput,
  onTriageComplete,
  onSelectDoctorForConsult,
}) => {
  const [customSymptom, setCustomSymptom] = useState("");
  const [engineMode, setEngineMode] = useState<"gemini" | "protocol">("gemini");
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [isDragging, setIsDragging] = useState(false);
  const [apiError, setApiError] = useState<string | null>(null);
  const [formError, setFormError] = useState<string | null>(null);

  const toggleSymptom = (symptom: string) => {
    setFormError(null);
    const exists = triageInput.symptoms.includes(symptom);
    const next = exists
      ? triageInput.symptoms.filter((s) => s !== symptom)
      : [...triageInput.symptoms, symptom];
    onUpdateInput({ ...triageInput, symptoms: next });
  };

  const handleAddCustomSymptom = () => {
    const trimmed = customSymptom.trim();
    if (!trimmed) return;
    if (!triageInput.symptoms.includes(trimmed)) {
      onUpdateInput({
        ...triageInput,
        symptoms: [...triageInput.symptoms, trimmed],
      });
    }
    setCustomSymptom("");
    setFormError(null);
  };

  const toggleRecordShare = (recordId: string) => {
    const exists = triageInput.sharedRecordIds.includes(recordId);
    const next = exists
      ? triageInput.sharedRecordIds.filter((id) => id !== recordId)
      : [...triageInput.sharedRecordIds, recordId];
    onUpdateInput({ ...triageInput, sharedRecordIds: next });
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      onUpdateInput({ ...triageInput, uploadedFileName: file.name });
    }
  };

  const handleDrop = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setIsDragging(false);
    const droppedFile = e.dataTransfer.files?.[0];
    if (droppedFile) {
      onUpdateInput({ ...triageInput, uploadedFileName: droppedFile.name });
    } else {
      onUpdateInput({
        ...triageInput,
        uploadedFileName: "CBC_Report_Nov2026_Scanned.pdf",
      });
    }
  };

  const runClinicalProtocol = () => {
    if (triageInput.symptoms.length === 0) {
      setFormError("Please select or enter at least one symptom before running triage.");
      return;
    }
    setFormError(null);
    setApiError(null);
    const result = analyzeSymptomsProtocol(triageInput, DOCTORS_CATALOG);
    onTriageComplete(result);
  };

  const handleAnalyze = async (e: React.FormEvent) => {
    e.preventDefault();
    if (triageInput.symptoms.length === 0) {
      setFormError("Please select or enter at least one symptom before finding a specialist OPD.");
      return;
    }
    setFormError(null);
    setApiError(null);

    if (engineMode === "protocol") {
      runClinicalProtocol();
      return;
    }

    setIsAnalyzing(true);
    const controller = new AbortController();
    const timeoutId = window.setTimeout(() => controller.abort(), 10000);
    try {
      const sharedSummaries = patient.records
        .filter((r) => triageInput.sharedRecordIds.includes(r.id))
        .map((r) => `${r.title} (${r.date}): ${r.summary}`);

      const res = await fetch("/api/triage", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        signal: controller.signal,
        body: JSON.stringify({
          symptoms: triageInput.symptoms,
          duration: triageInput.duration,
          severity: triageInput.severity,
          allergies: triageInput.allergies,
          sharedRecords: sharedSummaries,
          notes: triageInput.notes,
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        setApiError(
          data?.error ||
            "Unable to reach Gemini AI triage service. Switch to the built-in Clinical Protocol Engine below."
        );
        return;
      }

      const geminiTriage = data.triage;
      const doctors = matchDoctorsForOpd(
        geminiTriage.recommendedOpd || "General Medicine / ENT OPD",
        DOCTORS_CATALOG
      );

      onTriageComplete({
        recommendedOpd: geminiTriage.recommendedOpd,
        urgency:
          geminiTriage.urgency === "Urgent" ||
          geminiTriage.urgency === "Priority" ||
          geminiTriage.urgency === "Routine"
            ? geminiTriage.urgency
            : "Priority",
        probableFocus: geminiTriage.probableFocus,
        clinicalSummary: geminiTriage.clinicalSummary,
        redFlagAdvice: geminiTriage.redFlagAdvice,
        allergyAlert: geminiTriage.allergyAlert,
        recommendedDoctors: doctors,
        engineSource: "gemini",
      });
    } catch {
      setApiError(
        "Gemini AI triage timed out or could not be reached. Use the built-in Clinical Protocol Engine below."
      );
    } finally {
      window.clearTimeout(timeoutId);
      setIsAnalyzing(false);
    }
  };

  return (
    <section aria-label="AI Symptom Intake and eSanjeevani OPD Triage" className="space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-xs font-semibold text-[#0D9488]">
            Module B · AI Symptom Intake &amp; eSanjeevani OPD Triage
          </p>
          <h1 className="font-display text-2xl font-bold tracking-tight text-[#0B2C5F] sm:text-3xl">
            Describe Symptoms &amp; Find Specialist OPD
          </h1>
          <p className="mt-1 text-sm text-slate-600">
            Select symptoms, upload any external report, and confirm your synced ABDM history before entering eSanjeevani OPD.
          </p>
        </div>

        <div
          role="group"
          aria-label="Triage analysis engine"
          className="inline-flex items-center gap-1 rounded-lg bg-slate-200/70 p-1 self-start sm:self-auto"
        >
          <button
            type="button"
            onClick={() => {
              setEngineMode("gemini");
              setApiError(null);
            }}
            className={`px-3 py-1.5 text-xs font-semibold rounded-md transition-colors whitespace-nowrap shrink-0 ${
              engineMode === "gemini"
                ? "bg-white text-[#0B2C5F] shadow-sm"
                : "text-slate-600 hover:text-slate-900"
            }`}
          >
            Gemini AI Triage
          </button>
          <button
            type="button"
            onClick={() => {
              setEngineMode("protocol");
              setApiError(null);
            }}
            className={`px-3 py-1.5 text-xs font-semibold rounded-md transition-colors whitespace-nowrap shrink-0 ${
              engineMode === "protocol"
                ? "bg-white text-[#0B2C5F] shadow-sm"
                : "text-slate-600 hover:text-slate-900"
            }`}
          >
            Clinical Protocol
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Left: Symptom Intake Form */}
        <form
          onSubmit={handleAnalyze}
          className="rounded-xl border border-slate-200 bg-white p-6 space-y-6 lg:col-span-7"
        >
          {/* Symptom Selection */}
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <label className="text-sm font-semibold text-slate-900">
                Select Current Symptoms ({triageInput.symptoms.length} selected)
              </label>
              {triageInput.symptoms.length > 0 && (
                <button
                  type="button"
                  onClick={() => onUpdateInput({ ...triageInput, symptoms: [] })}
                  className="text-xs font-medium text-slate-500 hover:text-slate-900"
                >
                  Clear all
                </button>
              )}
            </div>

            <div className="flex flex-wrap gap-2">
              {COMMON_SYMPTOMS.map((symptom) => {
                const active = triageInput.symptoms.includes(symptom);
                return (
                  <button
                    key={symptom}
                    type="button"
                    aria-pressed={active}
                    onClick={() => toggleSymptom(symptom)}
                    className={`rounded-lg border px-3 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
                      active
                        ? "border-[#0B2C5F] bg-[#0B2C5F] text-white"
                        : "border-slate-200 bg-[#F4F7FA] text-slate-700 hover:bg-slate-200/70"
                    }`}
                  >
                    {symptom}
                  </button>
                );
              })}
            </div>

            <div className="flex gap-2">
              <label htmlFor="custom-symptom" className="sr-only">
                Add another symptom
              </label>
              <input
                id="custom-symptom"
                type="text"
                placeholder="Add another symptom (e.g., chills, sinus pressure)..."
                value={customSymptom}
                onChange={(e) => setCustomSymptom(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter") {
                    e.preventDefault();
                    handleAddCustomSymptom();
                  }
                }}
                className="flex-1 rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0B2C5F]"
              />
              <button
                type="button"
                onClick={handleAddCustomSymptom}
                className="rounded-lg border border-slate-300 px-3.5 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50 whitespace-nowrap shrink-0"
              >
                Add Symptom
              </button>
            </div>
          </div>

          {/* Duration & Severity */}
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div className="space-y-1.5">
              <label
                htmlFor="symptom-duration"
                className="block text-sm font-semibold text-slate-900"
              >
                Symptom Duration
              </label>
              <select
                id="symptom-duration"
                value={triageInput.duration}
                onChange={(e) =>
                  onUpdateInput({ ...triageInput, duration: e.target.value })
                }
                className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2.5 text-sm text-slate-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0B2C5F]"
              >
                <option value="1–2 days">1–2 days</option>
                <option value="3 days">3 days</option>
                <option value="4–7 days">4–7 days</option>
                <option value="More than 7 days">More than 7 days</option>
              </select>
            </div>

            <div className="space-y-1.5">
              <span className="block text-sm font-semibold text-slate-900">
                Symptom Severity
              </span>
              <div className="grid grid-cols-3 gap-1 rounded-lg bg-slate-100 p-1">
                {(["Mild", "Moderate", "Severe"] as const).map((level) => (
                  <button
                    key={level}
                    type="button"
                    aria-pressed={triageInput.severity === level}
                    onClick={() =>
                      onUpdateInput({ ...triageInput, severity: level })
                    }
                    className={`rounded-md py-2 text-xs font-semibold transition-colors ${
                      triageInput.severity === level
                        ? "bg-white text-[#0B2C5F] shadow-sm"
                        : "text-slate-600 hover:text-slate-900"
                    }`}
                  >
                    {level}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Synced ABDM History Confirmation */}
          <div className="space-y-3 border-t border-slate-100 pt-5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="text-sm font-semibold text-slate-900">
                Confirm Synced ABDM Medical History
              </span>
              <span className="text-xs font-bold text-rose-700">
                Allergy Alert: {triageInput.allergies.join(", ")}
              </span>
            </div>

            <div className="space-y-2">
              {patient.records.map((rec) => {
                const checked = triageInput.sharedRecordIds.includes(rec.id);
                return (
                  <label
                    key={rec.id}
                    className="flex cursor-pointer items-start gap-3 rounded-lg border border-slate-200 p-3 hover:bg-slate-50"
                  >
                    <input
                      type="checkbox"
                      checked={checked}
                      onChange={() => toggleRecordShare(rec.id)}
                      className="mt-0.5 h-4 w-4 rounded border-slate-300 text-[#0B2C5F] focus:ring-[#0B2C5F]"
                    />
                    <div className="text-xs space-y-0.5">
                      <p className="font-semibold text-slate-900">{rec.title}</p>
                      <p className="text-slate-500">
                        {rec.category} · {rec.date} · {rec.facility}
                      </p>
                    </div>
                  </label>
                );
              })}
            </div>
          </div>

          {/* Drag-and-Drop Past Medical Document Uploader */}
          <div className="space-y-2 border-t border-slate-100 pt-5">
            <span className="block text-sm font-semibold text-slate-900">
              Upload Past Medical Documents (Drag &amp; Drop or Browse)
            </span>
            <div
              onDragOver={(e) => {
                e.preventDefault();
                setIsDragging(true);
              }}
              onDragLeave={() => setIsDragging(false)}
              onDrop={handleDrop}
              className={`rounded-xl border-2 border-dashed p-4 text-center transition-colors ${
                isDragging
                  ? "border-[#0D9488] bg-teal-50/60"
                  : "border-slate-300 bg-[#F4F7FA]"
              }`}
            >
              <UploadCloud
                className="mx-auto h-6 w-6 text-[#0B2C5F]"
                aria-hidden="true"
              />
              <p className="mt-1.5 text-xs text-slate-700">
                Drag and drop past lab reports or prescriptions here, or choose a file:
              </p>
              <div className="mt-3 flex flex-wrap items-center justify-center gap-2.5">
                <label className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-semibold text-slate-800 hover:bg-slate-50">
                  <FileUp className="h-3.5 w-3.5 text-[#0D9488]" aria-hidden="true" />
                  <span>Browse File (PDF / JPG)</span>
                  <input
                    type="file"
                    accept=".pdf,.jpg,.jpeg,.png"
                    onChange={handleFileChange}
                    className="sr-only"
                  />
                </label>
                <button
                  type="button"
                  onClick={() =>
                    onUpdateInput({
                      ...triageInput,
                      uploadedFileName: "Fever_Vitals_Log_Dec2026.pdf",
                    })
                  }
                  className="rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-semibold text-[#0B2C5F] hover:bg-slate-50"
                >
                  Attach Sample Document
                </button>
              </div>
              {triageInput.uploadedFileName && (
                <p className="mt-2.5 inline-flex items-center gap-1.5 text-xs font-semibold text-[#0D9488]">
                  <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Attached: {triageInput.uploadedFileName}</span>
                </p>
              )}
            </div>
          </div>

          <div className="space-y-1.5">
            <label
              htmlFor="patient-notes"
              className="block text-sm font-semibold text-slate-900"
            >
              Additional Notes for eSanjeevani Doctor
            </label>
            <textarea
              id="patient-notes"
              rows={2}
              value={triageInput.notes}
              onChange={(e) =>
                onUpdateInput({ ...triageInput, notes: e.target.value })
              }
              placeholder="Temperature readings, onset time, or specific concerns..."
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0B2C5F]"
            />
          </div>

          {formError && (
            <p
              role="alert"
              className="flex items-center gap-2 rounded-lg border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-xs font-medium text-rose-800"
            >
              <AlertTriangle className="h-4 w-4 shrink-0" aria-hidden="true" />
              <span>{formError}</span>
            </p>
          )}

          {apiError && (
            <div
              role="alert"
              className="rounded-lg border border-amber-200 bg-amber-50 p-4 space-y-2.5"
            >
              <div className="flex items-start gap-2 text-xs font-medium text-amber-900">
                <AlertTriangle className="h-4 w-4 shrink-0 mt-0.5" aria-hidden="true" />
                <span>{apiError}</span>
              </div>
              <button
                type="button"
                onClick={() => {
                  setEngineMode("protocol");
                  runClinicalProtocol();
                }}
                className="rounded-lg bg-[#0B2C5F] px-3.5 py-2 text-xs font-semibold text-white hover:bg-[#08224A] transition-colors"
              >
                Run Clinical Protocol Triage Instead
              </button>
            </div>
          )}

          <button
            type="submit"
            disabled={isAnalyzing}
            className="w-full inline-flex items-center justify-center gap-2 rounded-lg bg-[#0B2C5F] px-5 py-3 text-sm font-semibold text-white hover:bg-[#08224A] disabled:opacity-60 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F97316]"
          >
            {isAnalyzing ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                <span>Matching Symptoms &amp; OPD Queue...</span>
              </>
            ) : (
              <>
                <Stethoscope className="h-4 w-4 text-[#F97316]" aria-hidden="true" />
                <span>Find Specialist OPD</span>
              </>
            )}
          </button>
        </form>

        {/* Right: AI Triage & Live eSanjeevani Doctor Queue */}
        <div className="lg:col-span-5 space-y-6">
          {!triageResult ? (
            <div className="rounded-xl border border-slate-200 bg-white p-8 text-center space-y-3">
              <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-xl bg-[#F4F7FA] text-[#0B2C5F]">
                <Stethoscope className="h-6 w-6" aria-hidden="true" />
              </div>
              <h2 className="font-display text-lg font-bold text-[#0B2C5F]">
                eSanjeevani Specialist Recommendation
              </h2>
              <p className="text-sm text-slate-600">
                Click <span className="font-semibold">Find Specialist OPD</span> to view your recommended eSanjeevani department, urgency level, and live government doctor queue wait times.
              </p>
            </div>
          ) : (
            <div data-testid="triage-results-panel" className="space-y-5">
              <div className="rounded-xl border border-slate-200 bg-white p-6 space-y-4">
                <div className="flex flex-wrap items-start justify-between gap-2">
                  <div>
                    <p className="text-xs font-semibold text-[#0D9488]">
                      Recommended eSanjeevani Department ·{" "}
                      {triageResult.engineSource === "gemini"
                        ? "Gemini AI Triage"
                        : "Clinical Protocol"}
                    </p>
                    <h2 className="mt-1 font-display text-xl font-bold text-[#0B2C5F]">
                      {triageResult.recommendedOpd}
                    </h2>
                  </div>

                  <span
                    className={`inline-flex items-center gap-1.5 rounded-md border px-2.5 py-1 text-xs font-semibold ${
                      triageResult.urgency === "Urgent"
                        ? "border-rose-200 bg-rose-50 text-rose-800"
                        : triageResult.urgency === "Priority"
                          ? "border-amber-200 bg-amber-50 text-amber-900"
                          : "border-teal-200 bg-teal-50 text-teal-800"
                    }`}
                  >
                    <Clock className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Urgency: {triageResult.urgency}</span>
                  </span>
                </div>

                <div className="space-y-2 text-sm text-slate-700">
                  <p className="font-semibold text-slate-900">
                    {triageResult.probableFocus}
                  </p>
                  <p>{triageResult.clinicalSummary}</p>
                </div>

                <div className="rounded-lg border border-rose-200 bg-rose-50/80 p-3.5 text-xs text-rose-900 space-y-1">
                  <p className="font-bold flex items-center gap-1.5">
                    <ShieldAlert className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                    <span>ABDM Allergy Guardrail</span>
                  </p>
                  <p>{triageResult.allergyAlert}</p>
                </div>

                <p className="text-xs text-slate-600 border-t border-slate-100 pt-3">
                  <span className="font-semibold text-slate-800">Emergency advice: </span>
                  {triageResult.redFlagAdvice}
                </p>
              </div>

              <div className="rounded-xl border border-slate-200 bg-white divide-y divide-slate-200">
                <div className="px-6 py-4">
                  <h3 className="font-display text-base font-bold text-[#0B2C5F]">
                    Available Govt. Doctors (Live Queue)
                  </h3>
                  <p className="text-xs text-slate-500">
                    Select a doctor to enter the eSanjeevani teleconsultation room
                  </p>
                </div>

                {triageResult.recommendedDoctors.map((doc) => (
                  <div key={doc.id} className="p-5 space-y-3">
                    <div className="flex items-start gap-3.5">
                      {doc.avatarUrl ? (
                        <img
                          src={doc.avatarUrl}
                          alt={doc.name}
                          referrerPolicy="no-referrer"
                          className="h-12 w-12 rounded-lg object-cover border border-slate-200 shrink-0"
                        />
                      ) : (
                        <div className="flex h-12 w-12 items-center justify-center rounded-lg bg-[#0B2C5F] font-display text-sm font-bold text-white shrink-0">
                          {doc.initials}
                        </div>
                      )}

                      <div className="min-w-0 flex-1 space-y-1">
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <h4 className="font-display text-sm font-bold text-slate-900">
                            {doc.name}
                          </h4>
                          <span className="font-mono text-xs font-semibold text-[#0D9488] tabular-nums">
                            Live Wait: ~{doc.waitTimeMins} mins
                          </span>
                        </div>
                        <p className="text-xs font-medium text-slate-700">
                          {doc.qualification}
                        </p>
                        <p className="text-xs text-slate-500">
                          {doc.hospital} · {doc.languages.join(", ")}
                        </p>
                      </div>
                    </div>

                    <button
                      type="button"
                      onClick={() => onSelectDoctorForConsult(doc)}
                      className="w-full inline-flex items-center justify-center gap-2 rounded-lg bg-[#0D9488] px-4 py-2.5 text-xs font-semibold text-white hover:bg-teal-700 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0D9488]"
                    >
                      <Video className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>Start eSanjeevani Consultation ({doc.name})</span>
                      <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </section>
  );
};
