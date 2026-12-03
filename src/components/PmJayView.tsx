import React, { useState } from "react";
import { ArrowRight, Building2, CheckCircle2, Search, ShieldCheck } from "lucide-react";
import { PatientProfile } from "../types/health";

interface PmJayViewProps {
  patient: PatientProfile | null;
  onStartUnifiedCare: () => void;
  onDemoLogin: () => void;
}

const EMPANELED_HOSPITALS = [
  {
    name: "Govt. Civil Hospital (Sassoon General)",
    city: "Pune, Maharashtra",
    specialties: "General Medicine, ENT, Cardiology, Trauma",
    type: "Public Tertiary Hospital",
    distance: "1.1 km",
  },
  {
    name: "District Women & Children Civil Hospital",
    city: "Shivajinagar, Pune",
    specialties: "Pediatrics, Gynecology, General Surgery",
    type: "Public District Hospital",
    distance: "2.3 km",
  },
  {
    name: "Sahyadri Super Speciality PM-JAY Unit",
    city: "Deccan Gymkhana, Pune",
    specialties: "Cardiothoracic, Oncology, Nephrology",
    type: "Empaneled Private Hospital",
    distance: "2.8 km",
  },
];

export const PmJayView: React.FC<PmJayViewProps> = ({
  patient,
  onStartUnifiedCare,
  onDemoLogin,
}) => {
  const [hospitalQuery, setHospitalQuery] = useState("");

  const filteredHospitals = EMPANELED_HOSPITALS.filter(
    (h) =>
      h.name.toLowerCase().includes(hospitalQuery.toLowerCase()) ||
      h.specialties.toLowerCase().includes(hospitalQuery.toLowerCase()) ||
      h.city.toLowerCase().includes(hospitalQuery.toLowerCase())
  );

  return (
    <section aria-label="Ayushman Bharat PM-JAY Coverage" className="space-y-6">
      <div className="rounded-xl border border-slate-200 bg-white p-6 sm:p-8">
        <div className="flex flex-col gap-5 lg:flex-row lg:items-center lg:justify-between">
          <div className="space-y-2 max-w-2xl">
            <p className="text-xs font-semibold text-[#F97316]">
              Ayushman Bharat · Pradhan Mantri Jan Arogya Yojana (PM-JAY)
            </p>
            <h1 className="font-display text-2xl font-bold tracking-tight text-[#0B2C5F] sm:text-3xl">
              ₹5,00,000 Annual Family Health Coverage Linked with ABHA
            </h1>
            <p className="text-sm text-slate-600 leading-relaxed">
              Cashless secondary and tertiary hospitalization across 29,000+ empaneled public and private hospitals—unified directly with your ABDM Health Locker and eSanjeevani OPD referrals.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3 shrink-0">
            {!patient && (
              <button
                type="button"
                onClick={onDemoLogin}
                className="rounded-lg border border-[#0B2C5F] px-4 py-2.5 text-xs font-semibold text-[#0B2C5F] hover:bg-slate-50 whitespace-nowrap"
              >
                1-Click Demo Login
              </button>
            )}
            <button
              type="button"
              onClick={onStartUnifiedCare}
              className="inline-flex items-center gap-2 rounded-lg bg-[#0B2C5F] px-5 py-2.5 text-xs font-semibold text-white hover:bg-[#08224A] transition-colors whitespace-nowrap"
            >
              <span>Open Unified Care Portal</span>
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>
        </div>

        <div className="mt-6 grid grid-cols-1 gap-4 border-t border-slate-100 pt-6 sm:grid-cols-3">
          <div>
            <p className="text-xs text-slate-500">Beneficiary Verification</p>
            <p className="mt-1 flex items-center gap-1.5 text-sm font-semibold text-slate-900">
              <CheckCircle2 className="h-4 w-4 text-[#0D9488]" aria-hidden="true" />
              <span>
                {patient
                  ? `${patient.name} · ABHA ${patient.abhaId}`
                  : "Sign in with ABHA ID to verify"}
              </span>
            </p>
          </div>
          <div>
            <p className="text-xs text-slate-500">Annual Cashless Cover</p>
            <p className="mt-1 font-mono text-base font-bold text-[#0B2C5F] tabular-nums">
              ₹5,00,000 / family / year
            </p>
          </div>
          <div>
            <p className="text-xs text-slate-500">Pre &amp; Post-Hospitalization</p>
            <p className="mt-1 text-sm font-semibold text-slate-900">
              3 days pre + 15 days post-discharge covered
            </p>
          </div>
        </div>
      </div>

      {/* Empaneled Hospitals Search */}
      <div className="rounded-xl border border-slate-200 bg-white p-6 space-y-4">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-2">
            <Building2 className="h-5 w-5 text-[#0B2C5F]" aria-hidden="true" />
            <h2 className="font-display text-lg font-bold text-slate-900">
              PM-JAY Empaneled Hospitals Near You
            </h2>
          </div>

          <div className="relative w-full sm:w-72">
            <Search
              className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400"
              aria-hidden="true"
            />
            <label htmlFor="pmjay-hospital-search" className="sr-only">
              Filter empaneled hospitals
            </label>
            <input
              id="pmjay-hospital-search"
              type="text"
              value={hospitalQuery}
              onChange={(e) => setHospitalQuery(e.target.value)}
              placeholder="Search hospital or specialty..."
              className="w-full rounded-lg border border-slate-300 py-2 pl-9 pr-3 text-xs text-slate-900 placeholder:text-slate-400 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0B2C5F]"
            />
          </div>
        </div>

        <div className="divide-y divide-slate-100">
          {filteredHospitals.map((hosp) => (
            <div
              key={hosp.name}
              className="py-3.5 flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between"
            >
              <div>
                <p className="font-semibold text-sm text-slate-900">{hosp.name}</p>
                <p className="text-xs text-slate-600">
                  {hosp.city} · {hosp.type} · {hosp.specialties}
                </p>
              </div>
              <div className="flex items-center gap-3 text-xs shrink-0">
                <span className="font-mono font-semibold text-[#0D9488] tabular-nums">
                  {hosp.distance}
                </span>
                <span className="inline-flex items-center gap-1 font-medium text-[#0B2C5F]">
                  <ShieldCheck className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Cashless Active</span>
                </span>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};
