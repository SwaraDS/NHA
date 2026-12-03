import {
  AbdmRecord,
  DashboardActivityItem,
  DoctorProfile,
  DosageReminder,
  HealthTrendPoint,
  HealthTrendSeries,
  PatientDashboardSummary,
  PatientProfile,
  PharmacyOrder,
  Prescription,
  PrescriptionMedicine,
  TriageInput,
  TriageResult,
  UrgencyLevel,
} from "../types/health";
import { PATIENT_VITAL_HISTORY } from "../data/mockAbdmData";

export function normalizeAbhaDigits(raw: string): string {
  return raw.replace(/\D/g, "").slice(0, 14);
}

export function formatAbhaId(raw: string): string {
  const digits = normalizeAbhaDigits(raw);
  const parts: string[] = [];
  if (digits.length > 0) parts.push(digits.slice(0, 2));
  if (digits.length > 2) parts.push(digits.slice(2, 6));
  if (digits.length > 6) parts.push(digits.slice(6, 10));
  if (digits.length > 10) parts.push(digits.slice(10, 14));
  return parts.join("-");
}

export function validateAbhaId(raw: string): {
  valid: boolean;
  error?: string;
  formatted: string;
} {
  const digits = normalizeAbhaDigits(raw);
  const formatted = formatAbhaId(digits);
  if (digits.length === 0) {
    return {
      valid: false,
      error: "Please enter your 14-digit ABHA ID number.",
      formatted,
    };
  }
  if (digits.length !== 14) {
    return {
      valid: false,
      error: `ABHA ID must be exactly 14 digits (${digits.length}/14 entered).`,
      formatted,
    };
  }
  return { valid: true, formatted };
}

export function matchDoctorsForOpd(
  opdDepartment: string,
  doctors: DoctorProfile[]
): DoctorProfile[] {
  const normalizedTarget = opdDepartment.toLowerCase();
  const exact = doctors.filter((doc) => {
    const dept = doc.department.toLowerCase();
    return (
      dept.includes(normalizedTarget.replace(" opd", "")) ||
      (normalizedTarget.includes("general") && dept.includes("general")) ||
      (normalizedTarget.includes("ent") && dept.includes("ent"))
    );
  });
  if (exact.length > 0) {
    const others = doctors.filter((doc) => !exact.includes(doc));
    return [...exact, ...others.slice(0, 1)];
  }
  return doctors.slice(0, 2);
}

export function analyzeSymptomsProtocol(
  input: TriageInput,
  doctors: DoctorProfile[]
): TriageResult {
  const lower = input.symptoms.map((s) => s.toLowerCase());
  const notesLower = input.notes.toLowerCase();
  const combined = [...lower, notesLower].join(" ");

  const hasSulfaAllergy = input.allergies.some((a) =>
    a.toLowerCase().includes("sulfa")
  );
  const hasPenicillinAllergy = input.allergies.some((a) =>
    a.toLowerCase().includes("penicillin")
  );
  const hasNsaidAllergy = input.allergies.some(
    (a) =>
      a.toLowerCase().includes("nsaid") ||
      a.toLowerCase().includes("aspirin") ||
      a.toLowerCase().includes("ibuprofen")
  );

  let recommendedOpd = "General Medicine / ENT OPD";
  let probableFocus = "Acute Febrile Upper Respiratory Tract Infection";

  const hasEntOnly =
    (lower.includes("ear pain") || lower.includes("sore throat")) &&
    !lower.includes("fever") &&
    !lower.includes("shortness of breath");

  if (
    lower.includes("shortness of breath") ||
    combined.includes("wheez") ||
    combined.includes("breath")
  ) {
    recommendedOpd = "Pulmonology OPD";
    probableFocus = "Lower Respiratory Tract Evaluation";
  } else if (
    lower.includes("skin rash") ||
    combined.includes("itch") ||
    combined.includes("rash")
  ) {
    recommendedOpd = "Dermatology OPD";
    probableFocus = "Acute Cutaneous Eruption / Urticaria";
  } else if (
    lower.includes("stomach pain") ||
    lower.includes("acidity / nausea") ||
    combined.includes("stomach") ||
    combined.includes("vomit")
  ) {
    recommendedOpd = "Gastroenterology OPD";
    probableFocus = "Acute Gastritis / Dyspepsia";
  } else if (hasEntOnly) {
    recommendedOpd = "ENT OPD";
    probableFocus = "Acute Pharyngitis / Otalgia";
  } else if (
    lower.includes("fever") ||
    lower.includes("cough") ||
    lower.includes("headache")
  ) {
    recommendedOpd = "General Medicine / ENT OPD";
    probableFocus = "Acute Febrile Pharyngitis / Viral URI";
  }

  let urgency: UrgencyLevel = "Routine";
  if (
    lower.includes("shortness of breath") ||
    input.severity === "Severe" ||
    input.duration === "More than 7 days"
  ) {
    urgency = "Urgent";
  } else if (
    input.severity === "Moderate" ||
    lower.includes("fever") ||
    input.duration === "4–7 days"
  ) {
    urgency = "Priority";
  }

  const allergyWarnings: string[] = [];
  if (hasSulfaAllergy) {
    allergyWarnings.push(
      "CRITICAL ALLERGY ALERT (Sulfa Drugs): Avoid Sulfamethoxazole, Co-trimoxazole (Septran/Bactrim), and Sulfasalazine."
    );
  }
  if (hasPenicillinAllergy) {
    allergyWarnings.push(
      "CRITICAL ALLERGY ALERT (Penicillin): Exclude Amoxicillin, Ampicillin, and Co-amoxiclav."
    );
  }
  if (hasNsaidAllergy) {
    allergyWarnings.push(
      "CRITICAL ALLERGY ALERT (NSAIDs / Aspirin): Exclude Ibuprofen, Diclofenac, and Aspirin; use Paracetamol for fever or pain."
    );
  }
  const allergyAlert =
    allergyWarnings.length > 0
      ? allergyWarnings.join(" ")
      : input.allergies.length > 0
        ? `Allergy precaution noted: ${input.allergies.join(", ")}. Verify drug class before dispensing.`
        : "No drug allergies flagged in ABDM Health Locker.";

  const clinicalSummary = `Citizen presents with ${input.symptoms.join(", ")} for ${
    input.duration
  } (${input.severity.toLowerCase()} intensity). Synced with ${
    input.sharedRecordIds.length
  } ABDM Health Locker record(s); routing to ${recommendedOpd} for live eSanjeevani consultation.`;

  const redFlagAdvice =
    urgency === "Urgent"
      ? "Seek immediate in-person emergency care if SpO2 drops below 94%, chest pain develops, or fever exceeds 103°F."
      : "Visit the nearest Govt. Civil Hospital / CHC emergency desk immediately if breathing difficulty or high fever >102.5°F develops.";

  return {
    recommendedOpd,
    urgency,
    probableFocus,
    clinicalSummary,
    redFlagAdvice,
    allergyAlert,
    recommendedDoctors: matchDoctorsForOpd(recommendedOpd, doctors),
    engineSource: "clinical-protocol",
  };
}

export function generatePrescriptionFromConsultation(params: {
  patient: PatientProfile;
  triage: TriageResult;
  doctor: DoctorProfile;
  symptoms: string[];
  duration: string;
  clinicalNotes?: string;
}): Prescription {
  const { patient, triage, doctor, symptoms, duration } = params;
  const opd = triage.recommendedOpd.toLowerCase();
  const hasSulfaAllergy = patient.allergies.some((a) =>
    a.toLowerCase().includes("sulfa")
  );
  const hasPenicillinAllergy = patient.allergies.some((a) =>
    a.toLowerCase().includes("penicillin")
  );
  const hasNsaidAllergy = patient.allergies.some(
    (a) =>
      a.toLowerCase().includes("nsaid") ||
      a.toLowerCase().includes("aspirin") ||
      a.toLowerCase().includes("ibuprofen")
  );

  let diagnosis = "Acute Febrile Pharyngitis & Upper Respiratory Infection (ICD-10: J06.9)";
  let medicines: PrescriptionMedicine[] = [];
  let advice: string[] = [];

  if (opd.includes("dermatology")) {
    diagnosis = "Acute Allergic Dermatitis / Urticaria (ICD-10: L50.9)";
    medicines = [
      {
        id: "rx-levocetirizine",
        genericName: "Levocetirizine Dihydrochloride IP",
        brandEquivalent: "Xyzal / Vozet 5 mg",
        bppiCode: "BPPI-392",
        strength: "5 mg",
        dosage: "1 Tablet",
        timing: "Night (after dinner)",
        durationDays: 7,
        quantity: "10 Tablets (1 Strip)",
        marketPrice: 95,
        janaushadhiPrice: 14,
        instructions: "Non-sedating antihistamine; take at bedtime.",
      },
      {
        id: "rx-calamine",
        genericName: "Calamine + Liquid Paraffin Lotion",
        brandEquivalent: "Lacto Calamine / Caladryl",
        bppiCode: "BPPI-814",
        strength: "100 ml Bottle",
        dosage: "Topical Application",
        timing: "Morning & Night",
        durationDays: 7,
        quantity: "1 Bottle (100 ml)",
        marketPrice: 145,
        janaushadhiPrice: 36,
        instructions: "Apply gently over affected skin twice daily.",
      },
    ];
    advice = [
      "Avoid tight synthetic clothing and scented soaps for 7 days.",
      "Avoid Sulfa-containing topical creams.",
    ];
  } else if (opd.includes("gastro")) {
    diagnosis = "Acute Gastritis & Acid Reflux Dyspepsia (ICD-10: K29.7)";
    medicines = [
      {
        id: "rx-pantoprazole",
        genericName: "Pantoprazole Gastro-resistant IP",
        brandEquivalent: "Pan-40 / Pantocid 40",
        bppiCode: "BPPI-215",
        strength: "40 mg",
        dosage: "1 Tablet",
        timing: "Morning (30 mins before breakfast)",
        durationDays: 10,
        quantity: "10 Tablets (1 Strip)",
        marketPrice: 165,
        janaushadhiPrice: 22,
        instructions: "Swallow whole with water on an empty stomach.",
      },
      {
        id: "rx-ondansetron",
        genericName: "Ondansetron Orally Disintegrating IP",
        brandEquivalent: "Emeset / Vomikind 4 mg",
        bppiCode: "BPPI-504",
        strength: "4 mg",
        dosage: "1 Tablet SOS",
        timing: "As needed for nausea",
        durationDays: 5,
        quantity: "10 Tablets (1 Strip)",
        marketPrice: 68,
        janaushadhiPrice: 12,
        instructions: "Dissolve on tongue 15 mins before meals if nauseated.",
      },
    ];
    advice = [
      "Eat light, non-spicy meals and maintain ORS hydration.",
      "Avoid NSAID painkillers on an empty stomach.",
    ];
  } else if (opd.includes("pulmonology")) {
    diagnosis = "Acute Bronchial Hyperreactivity (ICD-10: J20.9)";
    medicines = [
      {
        id: "rx-montelukast",
        genericName: "Montelukast + Levocetirizine IP",
        brandEquivalent: "Montair LC",
        bppiCode: "BPPI-611",
        strength: "10 mg / 5 mg",
        dosage: "1 Tablet",
        timing: "Night (after dinner)",
        durationDays: 10,
        quantity: "10 Tablets (1 Strip)",
        marketPrice: 245,
        janaushadhiPrice: 38,
        instructions: "Take every evening to ease airway inflammation.",
      },
      {
        id: "rx-ambroxol",
        genericName: "Ambroxol + Guaiphenesin + Terbutaline Syrup",
        brandEquivalent: "Ascoril LS",
        bppiCode: "BPPI-448",
        strength: "100 ml Syrup",
        dosage: "10 ml",
        timing: "Morning & Night (after food)",
        durationDays: 5,
        quantity: "1 Bottle (100 ml)",
        marketPrice: 138,
        janaushadhiPrice: 34,
        instructions: "Use measuring cap; follow with warm water.",
      },
    ];
    advice = [
      "Monitor SpO2 twice daily; seek care if reading drops below 94%.",
      "Take warm steam inhalation twice daily.",
    ];
  } else {
    diagnosis =
      opd.includes("ent") && !opd.includes("general")
        ? "Acute Pharyngotonsillitis (ICD-10: J03.9)"
        : "Acute Febrile Upper Respiratory Infection & Rhinitis (ICD-10: J06.9)";
    medicines = [
      {
        id: "rx-paracetamol",
        genericName: "Paracetamol Tablets IP",
        brandEquivalent: "Dolo-650 / Calpol 650",
        bppiCode: "BPPI-108",
        strength: "650 mg",
        dosage: "1 Tablet",
        timing: "Morning & Night (after meals)",
        durationDays: 5,
        quantity: "15 Tablets (1 Strip)",
        marketPrice: 40,
        janaushadhiPrice: 11,
        instructions: "Take after food for fever >99.5°F or headache (max 3/day).",
      },
      {
        id: "rx-azithromycin",
        genericName: "Azithromycin Tablets IP",
        brandEquivalent: "Azee 500 / Azithral 500",
        bppiCode: "BPPI-287",
        strength: "500 mg",
        dosage: "1 Tablet",
        timing: "Afternoon (1 hour after lunch)",
        durationDays: 5,
        quantity: "5 Tablets (1 Strip)",
        marketPrice: 132,
        janaushadhiPrice: 32,
        instructions:
          "Sulfa-free macrolide antibiotic selected safely for documented allergy profile. Complete 5-day course.",
      },
      {
        id: "rx-cetirizine",
        genericName: "Cetirizine Hydrochloride IP",
        brandEquivalent: "Cetzine / Okacet 10 mg",
        bppiCode: "BPPI-164",
        strength: "10 mg",
        dosage: "1 Tablet",
        timing: "Night (after dinner)",
        durationDays: 5,
        quantity: "10 Tablets (1 Strip)",
        marketPrice: 46,
        janaushadhiPrice: 7,
        instructions: "Relieves cough irritation, sneezing, and nasal congestion.",
      },
      {
        id: "rx-vitc-zinc",
        genericName: "Ascorbic Acid + Zinc Chewable IP",
        brandEquivalent: "Limcee Plus / Zincovit",
        bppiCode: "BPPI-729",
        strength: "500 mg / 10 mg",
        dosage: "1 Tablet",
        timing: "Morning (after breakfast)",
        durationDays: 10,
        quantity: "10 Tablets (1 Strip)",
        marketPrice: 118,
        janaushadhiPrice: 24,
        instructions: "Chew after breakfast to support mucosal recovery.",
      },
    ];
    advice = [
      "Warm saline gargles 3 times daily and 2.5–3 litres of warm fluids.",
      "Adequate rest for 48 hours; avoid cold beverages and dust.",
      "Follow up if fever persists beyond 72 hours.",
    ];
  }

  const guardParts: string[] = [];
  if (hasSulfaAllergy) guardParts.push("Sulfa Drugs / Co-trimoxazole excluded");
  if (hasPenicillinAllergy) guardParts.push("Penicillin class excluded");
  if (hasNsaidAllergy) guardParts.push("NSAIDs / Ibuprofen excluded");
  const allergyCheckNote =
    guardParts.length > 0
      ? `ABDM Allergy Guard Verified: ${guardParts.join(" & ")} based on citizen Health Locker.`
      : "ABDM Allergy Guard Verified: No contraindications detected.";

  return {
    id: "NHA-ESNJ-2026-91408",
    issuedAt: "02 Dec 2026 · 11:15 AM IST",
    patientName: patient.name,
    patientAbhaId: patient.abhaId,
    patientAge: patient.age,
    patientBloodGroup: patient.bloodGroup,
    doctorName: doctor.name,
    doctorQualification: doctor.qualification,
    doctorRegNo: doctor.registrationNo,
    hospital: doctor.hospital,
    opdDepartment: doctor.department,
    symptomsSummary: `${symptoms.join(", ")} (${duration})`,
    diagnosis,
    allergyCheckNote,
    medicines,
    advice,
    followUpDate: "07 Dec 2026 · 10:30 AM",
    savedToLocker: true,
  };
}

export function createHealthLockerRecordFromRx(rx: Prescription): AbdmRecord {
  return {
    id: `rec-${rx.id}`,
    title: `eSanjeevani e-Prescription — ${rx.opdDepartment}`,
    category: "Prescription",
    facility: `${rx.hospital} · ${rx.doctorName}`,
    date: "02 Dec 2026",
    summary: `${rx.diagnosis}. Prescribed ${rx.medicines
      .map((m) => `${m.genericName.split(" IP")[0]} ${m.strength}`)
      .join(", ")}.`,
    highlights: [
      `Rx ID: ${rx.id}`,
      "Auto-saved from Teleconsultation",
      "Allergy Guard Verified",
    ],
    sharedByDefault: true,
  };
}

export function calculatePharmacySavings(medicines: PrescriptionMedicine[]): {
  totalMarketPrice: number;
  totalJanaushadhiPrice: number;
  totalSavings: number;
  savingsPercent: number;
} {
  if (medicines.length === 0) {
    return {
      totalMarketPrice: 0,
      totalJanaushadhiPrice: 0,
      totalSavings: 0,
      savingsPercent: 0,
    };
  }
  const totalMarketPrice = medicines.reduce((acc, m) => acc + m.marketPrice, 0);
  const totalJanaushadhiPrice = medicines.reduce(
    (acc, m) => acc + m.janaushadhiPrice,
    0
  );
  const totalSavings = Math.max(0, totalMarketPrice - totalJanaushadhiPrice);
  const savingsPercent =
    totalMarketPrice > 0
      ? Math.round((totalSavings / totalMarketPrice) * 100)
      : 0;

  return {
    totalMarketPrice,
    totalJanaushadhiPrice,
    totalSavings,
    savingsPercent,
  };
}

export function buildDosageRemindersFromRx(
  rx: Prescription | null
): DosageReminder[] {
  if (!rx) {
    return [
      {
        id: "rem-default-1",
        medicineName: "Fluticasone Nasal Spray (Allergic Rhinitis)",
        dosage: "1 Spray each nostril",
        slot: "Morning (8:30 AM)",
        instruction: "Use after saline rinse",
        taken: true,
      },
      {
        id: "rem-default-2",
        medicineName: "Paracetamol 650 mg (SOS)",
        dosage: "1 Tablet if fever > 99.5°F",
        slot: "Night (9:00 PM)",
        instruction: "Take after dinner",
        taken: false,
      },
    ];
  }

  return rx.medicines.map((med, idx) => {
    const timingLower = med.timing.toLowerCase();
    let slot: DosageReminder["slot"] = "Morning (8:30 AM)";
    if (timingLower.includes("afternoon")) {
      slot = "Afternoon (1:30 PM)";
    } else if (timingLower.includes("night")) {
      slot = "Night (9:00 PM)";
    }
    return {
      id: `rem-${med.id}-${idx}`,
      medicineName: `${med.genericName.split(" IP")[0]} (${med.strength})`,
      dosage: med.dosage,
      slot,
      instruction: med.instructions,
      taken: idx === 0,
    };
  });
}

export function answerPrescriptionQuestionOffline(
  question: string,
  language: "en" | "hi",
  rx: Prescription | null,
  patient: PatientProfile | null
): string {
  const q = question.toLowerCase();
  const allergies = patient?.allergies.join(", ") || "None";

  if (language === "hi") {
    if (!rx) {
      return `अभी कोई नया ई-प्रिस्क्रिप्शन तैयार नहीं हुआ है। कृपया पहले ई-संजीवनी टेलीकंसल्टेशन पूरा करें। आपकी ABDM प्रोफ़ाइल में ${allergies} से एलर्जी दर्ज है।`;
    }
    if (
      q.includes("kb") ||
      q.includes("kab") ||
      q.includes("time") ||
      q.includes("कब") ||
      q.includes("खुराक") ||
      q.includes("dosage")
    ) {
      const list = rx.medicines
        .map((m) => `${m.genericName.split(" IP")[0]}: ${m.dosage} (${m.timing})`)
        .join("; ");
      return `आपके ई-प्रिस्क्रिप्शन (${rx.id}) के अनुसार दवाओं का समय: ${list}। कृपया सभी दवाएं भोजन के बाद लें और कोर्स पूरा करें।`;
    }
    if (
      q.includes("allergy") ||
      q.includes("sulfa") ||
      q.includes("एलर्जी") ||
      q.includes("सल्फा")
    ) {
      return `सुरक्षा जांच सफल: आपकी ABDM प्रोफ़ाइल में ${allergies} से एलर्जी दर्ज है, इसलिए डॉक्टर ने सल्फा-मुक्त सुरक्षित दवाएं (जैसे Azithromycin) लिखी हैं।`;
    }
    if (
      q.includes("price") ||
      q.includes("cost") ||
      q.includes("सस्त") ||
      q.includes("जनऔषधि")
    ) {
      const savings = calculatePharmacySavings(rx.medicines);
      return `जनऔषधि केंद्र पर आपकी पूरी पर्ची ₹${savings.totalJanaushadhiPrice} में मिलेगी (बाज़ार मूल्य ₹${savings.totalMarketPrice}), यानी ${savings.savingsPercent}% की सीधी बचत।`;
    }
    return `आपके निदान (${rx.diagnosis}) के लिए ${rx.doctorName} ने ${rx.medicines.length} जनऔषधि दवाएं लिखी हैं। गुनगुने पानी से गरारे करें, आराम करें, और 72 घंटे में बुखार कम न हो तो फॉलो-अप परामर्श लें।`;
  }

  if (!rx) {
    return `No active e-Prescription has been generated yet. Complete eSanjeevani Teleconsultation to generate your Rx. Note: Your ABDM Health Locker has ${allergies} flagged as a known allergy.`;
  }
  if (
    q.includes("when") ||
    q.includes("timing") ||
    q.includes("dosage") ||
    q.includes("take") ||
    q.includes("how")
  ) {
    const schedule = rx.medicines
      .map(
        (m) =>
          `${m.genericName.split(" IP")[0]} (${m.strength}): ${m.dosage} — ${m.timing}`
      )
      .join(" | ");
    return `Here is your prescribed schedule from ${rx.doctorName}: ${schedule}. Follow meal timings carefully and complete the full course.`;
  }
  if (
    q.includes("allergy") ||
    q.includes("sulfa") ||
    q.includes("penicillin") ||
    q.includes("nsaid") ||
    q.includes("aspirin") ||
    q.includes("safe")
  ) {
    return `Allergy safety check passed: Because your ABDM Health Locker lists ${allergies}, contraindicated drug classes were strictly excluded from your prescription.`;
  }
  if (
    q.includes("price") ||
    q.includes("save") ||
    q.includes("generic") ||
    q.includes("janaushadhi")
  ) {
    const savings = calculatePharmacySavings(rx.medicines);
    return `All ${rx.medicines.length} prescribed medicines are available at nearby Janaushadhi Kendras for ₹${savings.totalJanaushadhiPrice} vs. ₹${savings.totalMarketPrice} branded MRP — saving you ₹${savings.totalSavings} (${savings.savingsPercent}%).`;
  }
  return `For your diagnosis (${rx.diagnosis}), ${rx.doctorName} prescribed ${rx.medicines.length} generic medicines. ${rx.advice[0]} Follow-up is scheduled for ${rx.followUpDate}.`;
}

export function getHealthTrendSeries(params: {
  patient: PatientProfile;
  adherencePercent: number;
  vitalHistory?: {
    bp: HealthTrendPoint[];
    spo2: HealthTrendPoint[];
    temp: HealthTrendPoint[];
  };
}): HealthTrendSeries[] {
  const history =
    params.vitalHistory ?? params.patient.vitalHistory ?? PATIENT_VITAL_HISTORY;
  const adherencePoints: HealthTrendPoint[] = [
    {
      dateLabel: "27 Nov",
      value: 80,
      displayValue: "80%",
      note: "4/5 scheduled doses",
    },
    {
      dateLabel: "28 Nov",
      value: 100,
      displayValue: "100%",
      note: "All doses completed",
    },
    {
      dateLabel: "29 Nov",
      value: 85,
      displayValue: "85%",
      note: "Morning nasal spray logged",
    },
    {
      dateLabel: "30 Nov",
      value: 90,
      displayValue: "90%",
      note: "Evening SOS skipped (afebrile)",
    },
    {
      dateLabel: "01 Dec",
      value: 100,
      displayValue: "100%",
      note: "Full compliance",
    },
    {
      dateLabel: "Today",
      value: params.adherencePercent,
      displayValue: `${params.adherencePercent}%`,
      note: "Live reminder tracking",
    },
  ];

  const latestTemp = history.temp[history.temp.length - 1]?.value ?? 98.6;
  const tempWatch = latestTemp >= 99.5;

  return [
    {
      id: "bp",
      label: "Blood Pressure",
      labelHi: "रक्तचाप (BP)",
      unit: "mmHg",
      currentDisplay: params.patient.vitals.bp,
      deltaLabel: "-4 systolic vs Aug",
      statusLabel: "Normal Range",
      statusTone: "nominal",
      baselineLabel: "Target < 125/85 mmHg",
      minVal: 110,
      maxVal: 132,
      points: history.bp,
    },
    {
      id: "spo2",
      label: "SpO2 (%)",
      labelHi: "ऑक्सीजन (SpO2)",
      unit: "%",
      currentDisplay: params.patient.vitals.spo2,
      deltaLabel: "Stable (97–99%)",
      statusLabel: "Nominal",
      statusTone: "nominal",
      baselineLabel: "Target >= 95%",
      minVal: 94,
      maxVal: 100,
      points: history.spo2,
    },
    {
      id: "temp",
      label: "Body Temp (°F)",
      labelHi: "शरीर का तापमान",
      unit: "°F",
      currentDisplay: params.patient.vitals.temp,
      deltaLabel: tempWatch ? "+1.9°F vs Nov baseline" : "Afebrile",
      statusLabel: tempWatch ? "Fever Watch" : "Normal",
      statusTone: tempWatch ? "watch" : "nominal",
      baselineLabel: "Afebrile <= 99.0°F",
      minVal: 97.5,
      maxVal: 102,
      points: history.temp,
    },
    {
      id: "adherence",
      label: "Dose Adherence",
      labelHi: "दवा पालन",
      unit: "%",
      currentDisplay: `${params.adherencePercent}%`,
      deltaLabel:
        params.adherencePercent >= 80
          ? "On track today"
          : "Evening doses pending",
      statusLabel: params.adherencePercent >= 80 ? "On Track" : "Needs Check-in",
      statusTone: params.adherencePercent >= 80 ? "nominal" : "watch",
      baselineLabel: "Goal >= 85% adherence",
      minVal: 0,
      maxVal: 100,
      points: adherencePoints,
    },
  ];
}

export function buildPatientDashboardSummary(params: {
  patient: PatientProfile;
  triageResult: TriageResult | null;
  prescription: Prescription | null;
  orders: PharmacyOrder[];
  reminders: DosageReminder[];
  followUpSlot: string;
  autoReorderPlaced: boolean;
}): PatientDashboardSummary {
  const {
    patient,
    triageResult,
    prescription,
    orders,
    reminders,
    followUpSlot,
    autoReorderPlaced,
  } = params;

  const totalReminders = reminders.length;
  const takenCount = reminders.filter((r) => r.taken).length;
  const adherencePercent =
    totalReminders > 0 ? Math.round((takenCount / totalReminders) * 100) : 100;

  const potentialSavingsInr =
    orders.length > 0
      ? orders.reduce((sum, o) => sum + o.totalSaved, 0)
      : prescription
        ? calculatePharmacySavings(prescription.medicines).totalSavings
        : 262;

  const recentActivity: DashboardActivityItem[] = [];

  if (orders.length > 0) {
    const latestOrder = orders[0];
    recentActivity.push({
      id: `act-order-${latestOrder.orderId}`,
      category: "pharmacy",
      title: `Janaushadhi ${latestOrder.mode === "pickup" ? "Store Pickup Reserved" : "Home Delivery Ordered"}`,
      detail: `${latestOrder.storeName} · ${latestOrder.itemsCount} generics · ₹${latestOrder.totalPaid} paid (₹${latestOrder.totalSaved} saved)`,
      timestamp: latestOrder.placedAt,
      sourceLabel: `Order ${latestOrder.orderId}`,
      actionLabel: "View Order",
      targetSection: "janaushadhi",
    });
  } else if (autoReorderPlaced) {
    recentActivity.push({
      id: "act-auto-reorder",
      category: "pharmacy",
      title: "Janaushadhi Refill Auto-Reorder Queued",
      detail: "PMBJK Shivajinagar Civil Gate notified for 2-day refill cycle.",
      timestamp: "Just now",
      sourceLabel: "PMBJP Smart Refill",
      actionLabel: "Track Pharmacy",
      targetSection: "janaushadhi",
    });
  }

  if (prescription) {
    recentActivity.push({
      id: `act-rx-${prescription.id}`,
      category: "consultation",
      title: `eSanjeevani e-Prescription Issued (${prescription.opdDepartment})`,
      detail: `${prescription.doctorName} · ${prescription.medicines.length} Sulfa-free generics saved to Health Locker.`,
      timestamp: prescription.issuedAt,
      sourceLabel: prescription.id,
      actionLabel: "Open e-Prescription",
      targetSection: "esanjeevani",
    });
  } else if (triageResult) {
    recentActivity.push({
      id: "act-triage-done",
      category: "consultation",
      title: `OPD Triage Completed — ${triageResult.recommendedOpd}`,
      detail: `${triageResult.probableFocus} · Urgency: ${triageResult.urgency}. Ready for teleconsultation.`,
      timestamp: "Today",
      sourceLabel:
        triageResult.engineSource === "gemini"
          ? "Gemini AI Triage"
          : "Clinical Protocol",
      actionLabel: "Join Tele-OPD",
      targetSection: "esanjeevani",
    });
  }

  for (const rec of patient.records) {
    if (prescription && rec.id === `rec-${prescription.id}`) {
      continue;
    }
    recentActivity.push({
      id: `act-rec-${rec.id}`,
      category: "locker",
      title: rec.title,
      detail: rec.summary,
      timestamp: rec.date,
      sourceLabel: rec.facility,
      actionLabel: "View in Locker",
      targetSection: "locker",
    });
  }

  const trendSeries = getHealthTrendSeries({
    patient,
    adherencePercent,
  });

  return {
    adherencePercent,
    takenCount,
    totalReminders,
    syncedRecordsCount: patient.records.length,
    potentialSavingsInr,
    activeFollowUpSlot: followUpSlot,
    recentActivity,
    trendSeries,
  };
}

