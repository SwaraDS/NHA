import { DoctorProfile, JanaushadhiStore, PatientProfile } from "../types/health";

export const DEMO_PATIENT_PROFILE: PatientProfile = {
  name: "Rohan Kulkarni",
  abhaId: "91-3847-2910-8842",
  abhaAddress: "rohan.kulkarni@abdm",
  age: 32,
  gender: "Male",
  bloodGroup: "O+",
  phone: "+91 98204 55192",
  location: "Shivajinagar, Pune",
  avatarUrl: "/src/assets/images/patient_aarav_sharma_1796279967148.jpg",
  allergies: ["Sulfa Drugs (Sulfamethoxazole)"],
  chronicBaseline: "Mild Seasonal Allergic Rhinitis",
  vitals: {
    bp: "120/78 mmHg",
    spo2: "98%",
    temp: "100.6°F",
  },
  records: [
    {
      id: "rec-cbc-2026",
      title: "Complete Blood Count (CBC) & ESR Lab Report",
      category: "Lab Report",
      facility: "Sassoon Civil Diagnostic Lab · ABDM Linked",
      date: "18 Nov 2026",
      summary:
        "Hemoglobin 14.2 g/dL, Total WBC 9,100/cumm, Platelets 2.5 Lakh/cumm, ESR 18 mm/hr. Chronic baseline: Mild seasonal allergic rhinitis.",
      highlights: [
        "Hb: 14.2 g/dL (Normal)",
        "WBC: 9,100/cumm",
        "Chronic: Seasonal Allergic Rhinitis",
      ],
      sharedByDefault: true,
    },
    {
      id: "rec-rx-aug2026",
      title: "Outpatient e-Prescription — Acute Sinusitis",
      category: "Prescription",
      facility: "PHC Shivajinagar · ABDM Health Locker",
      date: "12 Aug 2026",
      summary:
        "Treated with Sulfa-free antibiotic & saline nasal spray; documented Sulfa Drugs hypersensitivity.",
      highlights: [
        "Sulfa Drugs Excluded",
        "Allergy Alert Verified",
        "Resolved in 5 days",
      ],
      sharedByDefault: true,
    },
    {
      id: "rec-imm-2024",
      title: "CoWIN & Adult Immunization Record",
      category: "Immunization",
      facility: "Ministry of Health & Family Welfare",
      date: "14 Feb 2024",
      summary:
        "Full primary vaccination & precaution dose verified; Tetanus booster active.",
      highlights: ["Verified Certificate", "TT Booster Active"],
      sharedByDefault: false,
    },
  ],
};

export const DEMO_PATIENT_PRIYA: PatientProfile = {
  name: "Priya Sharma",
  abhaId: "91-6204-5183-7719",
  abhaAddress: "priya.sharma@abdm",
  age: 28,
  gender: "Female",
  bloodGroup: "A+",
  phone: "+91 98230 14820",
  location: "Kothrud, Pune",
  avatarUrl: "/src/assets/images/priya_sharma_avatar_1796294146094.jpg",
  allergies: ["Penicillin (Amoxicillin / Ampicillin)"],
  chronicBaseline: "Mild Iron-Deficiency Anemia · Migraine",
  vitals: {
    bp: "112/74 mmHg",
    spo2: "99%",
    temp: "99.1°F",
  },
  vitalHistory: {
    bp: [
      { dateLabel: "15 Aug", value: 110, secondaryValue: 72, displayValue: "110/72 mmHg", note: "Kothrud UPHC wellness check" },
      { dateLabel: "08 Sep", value: 114, secondaryValue: 74, displayValue: "114/74 mmHg", note: "Routine morning check" },
      { dateLabel: "30 Sep", value: 112, secondaryValue: 70, displayValue: "112/70 mmHg", note: "Follow-up vitals" },
      { dateLabel: "21 Oct", value: 116, secondaryValue: 76, displayValue: "116/76 mmHg", note: "Migraine OPD intake" },
      { dateLabel: "16 Nov", value: 111, secondaryValue: 72, displayValue: "111/72 mmHg", note: "Pre-lab resting reading" },
      { dateLabel: "02 Dec", value: 112, secondaryValue: 74, displayValue: "112/74 mmHg", note: "Current ABDM sync" },
    ],
    spo2: [
      { dateLabel: "15 Aug", value: 99, displayValue: "99%", note: "UPHC pulse oximeter" },
      { dateLabel: "08 Sep", value: 98, displayValue: "98%", note: "Resting baseline" },
      { dateLabel: "30 Sep", value: 99, displayValue: "99%", note: "Normal reading" },
      { dateLabel: "21 Oct", value: 98, displayValue: "98%", note: "OPD check" },
      { dateLabel: "16 Nov", value: 99, displayValue: "99%", note: "Lab intake" },
      { dateLabel: "02 Dec", value: 99, displayValue: "99%", note: "Current ABDM sync" },
    ],
    temp: [
      { dateLabel: "15 Aug", value: 98.4, displayValue: "98.4°F", note: "Afebrile baseline" },
      { dateLabel: "08 Sep", value: 98.6, displayValue: "98.6°F", note: "Normal reading" },
      { dateLabel: "30 Sep", value: 98.5, displayValue: "98.5°F", note: "Resting baseline" },
      { dateLabel: "21 Oct", value: 98.8, displayValue: "98.8°F", note: "Migraine episode check" },
      { dateLabel: "16 Nov", value: 98.4, displayValue: "98.4°F", note: "Lab checkup" },
      { dateLabel: "02 Dec", value: 99.1, displayValue: "99.1°F", note: "Mild evening warmth" },
    ],
  },
  records: [
    {
      id: "rec-priya-hb-2026",
      title: "Hemoglobin, Ferritin & Thyroid (TSH) Panel",
      category: "Lab Report",
      facility: "Kothrud Municipal Diagnostic Hub · ABDM Linked",
      date: "16 Nov 2026",
      summary:
        "Hemoglobin 11.4 g/dL (mild anemia), Serum Ferritin 22 ng/mL, TSH 2.8 mIU/L (euthyroid). Oral iron supplementation continued.",
      highlights: [
        "Hb: 11.4 g/dL (Mild Anemia)",
        "TSH: 2.8 mIU/L (Normal)",
        "Iron + Folate Active",
      ],
      sharedByDefault: true,
    },
    {
      id: "rec-priya-rx-oct2026",
      title: "eSanjeevani OPD e-Prescription — Episodic Migraine",
      category: "Prescription",
      facility: "District Civil Hospital Tele-OPD · ABDM Locker",
      date: "21 Oct 2026",
      summary:
        "Prescribed Sumatriptan SOS and Riboflavin prophylaxis; Penicillin allergy documented after prior Amoxicillin urticaria.",
      highlights: [
        "Penicillin Class Excluded",
        "Allergy Alert Verified",
        "Triggered by screen glare",
      ],
      sharedByDefault: true,
    },
    {
      id: "rec-priya-imm-2024",
      title: "CoWIN & Adult Rubella/TT Immunization Record",
      category: "Immunization",
      facility: "Ministry of Health & Family Welfare",
      date: "09 Mar 2024",
      summary:
        "Full primary vaccination & precaution dose verified; Adult Td booster recorded.",
      highlights: ["Verified Certificate", "Td Booster Active"],
      sharedByDefault: false,
    },
  ],
};

export const DEMO_PATIENT_RAJESHWAR: PatientProfile = {
  name: "Rajeshwar Deshpande",
  abhaId: "91-7491-3028-4465",
  abhaAddress: "rajeshwar.deshpande@abdm",
  age: 58,
  gender: "Male",
  bloodGroup: "B+",
  phone: "+91 98901 63409",
  location: "Deccan Gymkhana, Pune",
  avatarUrl: "/src/assets/images/rajeshwar_deshpande_avatar_1796294146536.jpg",
  allergies: ["NSAIDs / Aspirin (Ibuprofen)"],
  chronicBaseline: "Type 2 Diabetes · Essential Hypertension",
  vitals: {
    bp: "134/84 mmHg",
    spo2: "97%",
    temp: "98.6°F",
  },
  vitalHistory: {
    bp: [
      { dateLabel: "10 Aug", value: 142, secondaryValue: 88, displayValue: "142/88 mmHg", note: "NCD clinic intake" },
      { dateLabel: "04 Sep", value: 138, secondaryValue: 86, displayValue: "138/86 mmHg", note: "Amlodipine titration" },
      { dateLabel: "25 Sep", value: 136, secondaryValue: 84, displayValue: "136/84 mmHg", note: "Home morning log" },
      { dateLabel: "18 Oct", value: 132, secondaryValue: 82, displayValue: "132/82 mmHg", note: "Post-walk check" },
      { dateLabel: "14 Nov", value: 135, secondaryValue: 84, displayValue: "135/84 mmHg", note: "Sassoon NCD lab visit" },
      { dateLabel: "02 Dec", value: 134, secondaryValue: 84, displayValue: "134/84 mmHg", note: "Current ABDM sync" },
    ],
    spo2: [
      { dateLabel: "10 Aug", value: 97, displayValue: "97%", note: "NCD clinic oximeter" },
      { dateLabel: "04 Sep", value: 97, displayValue: "97%", note: "Resting reading" },
      { dateLabel: "25 Sep", value: 98, displayValue: "98%", note: "Morning check" },
      { dateLabel: "18 Oct", value: 97, displayValue: "97%", note: "Routine log" },
      { dateLabel: "14 Nov", value: 97, displayValue: "97%", note: "Lab intake" },
      { dateLabel: "02 Dec", value: 97, displayValue: "97%", note: "Current ABDM sync" },
    ],
    temp: [
      { dateLabel: "10 Aug", value: 98.4, displayValue: "98.4°F", note: "Afebrile baseline" },
      { dateLabel: "04 Sep", value: 98.5, displayValue: "98.5°F", note: "Normal check" },
      { dateLabel: "25 Sep", value: 98.6, displayValue: "98.6°F", note: "Resting baseline" },
      { dateLabel: "18 Oct", value: 98.4, displayValue: "98.4°F", note: "Normal reading" },
      { dateLabel: "14 Nov", value: 98.5, displayValue: "98.5°F", note: "Lab checkup" },
      { dateLabel: "02 Dec", value: 98.6, displayValue: "98.6°F", note: "Current ABDM sync" },
    ],
  },
  records: [
    {
      id: "rec-rajeshwar-hba1c-2026",
      title: "HbA1c, Fasting Glucose & Lipid Profile",
      category: "Lab Report",
      facility: "Sassoon NCD Reference Lab · ABDM Linked",
      date: "14 Nov 2026",
      summary:
        "HbA1c 6.9% (well-controlled), Fasting Glucose 116 mg/dL, LDL Cholesterol 96 mg/dL, Serum Creatinine 0.9 mg/dL.",
      highlights: [
        "HbA1c: 6.9% (Target <7%)",
        "eGFR > 85 mL/min",
        "LDL: 96 mg/dL",
      ],
      sharedByDefault: true,
    },
    {
      id: "rec-rajeshwar-rx-sep2026",
      title: "Chronic NCD e-Prescription — Hypertension & T2DM",
      category: "Prescription",
      facility: "Govt. Civil Hospital NCD Clinic · ABDM Locker",
      date: "04 Sep 2026",
      summary:
        "Maintained on Metformin 500 mg + Telmisartan 40 mg; documented gastric hypersensitivity to Ibuprofen and Aspirin (NSAIDs).",
      highlights: [
        "NSAIDs / Ibuprofen Blocked",
        "Renal Function Normal",
        "90-Day Janaushadhi Plan",
      ],
      sharedByDefault: true,
    },
    {
      id: "rec-rajeshwar-imm-2025",
      title: "Senior Pneumococcal & Annual Influenza Record",
      category: "Immunization",
      facility: "Ministry of Health & Family Welfare",
      date: "22 Nov 2025",
      summary:
        "PCV13 and seasonal influenza vaccine verified under senior citizen immunization schedule.",
      highlights: ["Influenza 2025-26", "PCV13 Verified"],
      sharedByDefault: false,
    },
  ],
};

export const DEMO_PATIENT_PROFILES: PatientProfile[] = [
  DEMO_PATIENT_PROFILE,
  DEMO_PATIENT_PRIYA,
  DEMO_PATIENT_RAJESHWAR,
];

export function findDemoPatientByAbhaId(abhaId: string): PatientProfile {
  const matched = DEMO_PATIENT_PROFILES.find((p) => p.abhaId === abhaId);
  if (matched) {
    return {
      ...matched,
      allergies: [...matched.allergies],
      records: [...matched.records],
    };
  }
  return {
    ...DEMO_PATIENT_PROFILE,
    abhaId,
    allergies: [...DEMO_PATIENT_PROFILE.allergies],
    records: [...DEMO_PATIENT_PROFILE.records],
  };
}

export const COMMON_SYMPTOMS: string[] = [
  "Fever",
  "Cough",
  "Headache",
  "Sore Throat",
  "Fatigue",
  "Body Ache",
  "Nasal Congestion",
  "Shortness of Breath",
  "Skin Rash",
  "Stomach Pain",
  "Acidity / Nausea",
  "Ear Pain",
];

export const DOCTORS_CATALOG: DoctorProfile[] = [
  {
    id: "doc-ananya-deshmukh",
    name: "Dr. Ananya Deshmukh",
    qualification: "MBBS, MD — General Medicine",
    department: "General Medicine / ENT OPD",
    hospital: "Govt. Civil Hospital, Pune",
    registrationNo: "MMC-48219",
    languages: ["English", "Hindi", "Marathi"],
    waitTimeMins: 4,
    slotsAvailable: 6,
    avatarUrl: "/src/assets/images/doctor_meera_nair_1796279964625.jpg",
    initials: "AD",
  },
  {
    id: "doc-rajesh-verma",
    name: "Dr. Rajesh Verma",
    qualification: "MBBS, MD — General & Respiratory Medicine",
    department: "General Medicine / ENT OPD",
    hospital: "District Civil Hospital eSanjeevani Hub",
    registrationNo: "DMC-31904",
    languages: ["Hindi", "English"],
    waitTimeMins: 8,
    slotsAvailable: 4,
    avatarUrl: "/src/assets/images/doctor_rajesh_verma_1796279966648.jpg",
    initials: "RV",
  },
  {
    id: "doc-meera-kulkarni",
    name: "Dr. Meera Kulkarni",
    qualification: "MBBS, MS — Otorhinolaryngology (ENT)",
    department: "ENT OPD",
    hospital: "B.J. Government Medical College",
    registrationNo: "MMC-55102",
    languages: ["English", "Hindi", "Marathi"],
    waitTimeMins: 6,
    slotsAvailable: 5,
    initials: "MK",
  },
  {
    id: "doc-suresh-menon",
    name: "Dr. Suresh Menon",
    qualification: "MBBS, MD — Pulmonology",
    department: "Pulmonology OPD",
    hospital: "State Chest & Respiratory Hospital Hub",
    registrationNo: "KMC-29441",
    languages: ["English", "Hindi"],
    waitTimeMins: 11,
    slotsAvailable: 3,
    initials: "SM",
  },
  {
    id: "doc-vikram-rao",
    name: "Dr. Vikramaditya Rao",
    qualification: "MBBS, MD — Dermatology",
    department: "Dermatology OPD",
    hospital: "Government Medical College Tele-OPD",
    registrationNo: "MMC-60382",
    languages: ["English", "Hindi", "Marathi"],
    waitTimeMins: 7,
    slotsAvailable: 5,
    initials: "VR",
  },
  {
    id: "doc-kavita-nair",
    name: "Dr. Kavita Nair",
    qualification: "MBBS, DM — Gastroenterology",
    department: "Gastroenterology OPD",
    hospital: "PMSSY Super Speciality eSanjeevani Hub",
    registrationNo: "MMC-74811",
    languages: ["English", "Hindi"],
    waitTimeMins: 9,
    slotsAvailable: 4,
    initials: "KN",
  },
];

export const JANAUSHADHI_STORES: JanaushadhiStore[] = [
  {
    id: "kendra-shivajinagar",
    kendraCode: "PMBJK-MH-0418",
    name: "PMBJK Shivajinagar Civil Gate",
    address: "Shop 2, Near Govt. Civil Hospital Gate, Shivajinagar, Pune 411005",
    distanceKm: 0.7,
    openUntil: "10:00 PM",
    phone: "+91 20 2553 4410",
    stockStatus: "In Stock",
    deliveryEtaMins: 30,
    mapX: 36,
    mapY: 44,
  },
  {
    id: "kendra-deccan",
    kendraCode: "PMBJK-MH-0192",
    name: "PMBJK Deccan Gymkhana Kendra",
    address: "J.M. Road, Opposite Municipal Dispensary, Pune 411004",
    distanceKm: 1.8,
    openUntil: "9:30 PM",
    phone: "+91 20 2566 1189",
    stockStatus: "In Stock",
    deliveryEtaMins: 40,
    mapX: 64,
    mapY: 30,
  },
  {
    id: "kendra-kothrud",
    kendraCode: "PMBJK-MH-0724",
    name: "PMBJK Kothrud Stand Kendra",
    address: "Karve Road, Near Metro Station, Kothrud, Pune 411038",
    distanceKm: 3.1,
    openUntil: "11:00 PM",
    phone: "+91 20 2543 9077",
    stockStatus: "Limited Stock",
    deliveryEtaMins: 50,
    mapX: 74,
    mapY: 66,
  },
];

export const PATIENT_VITAL_HISTORY = {
  bp: [
    {
      dateLabel: "12 Aug",
      value: 124,
      secondaryValue: 82,
      displayValue: "124/82 mmHg",
      note: "PHC Shivajinagar checkup",
    },
    {
      dateLabel: "05 Sep",
      value: 122,
      secondaryValue: 80,
      displayValue: "122/80 mmHg",
      note: "Routine wellness reading",
    },
    {
      dateLabel: "28 Sep",
      value: 118,
      secondaryValue: 78,
      displayValue: "118/78 mmHg",
      note: "Home digital cuff log",
    },
    {
      dateLabel: "19 Oct",
      value: 121,
      secondaryValue: 79,
      displayValue: "121/79 mmHg",
      note: "Morning baseline check",
    },
    {
      dateLabel: "18 Nov",
      value: 119,
      secondaryValue: 76,
      displayValue: "119/76 mmHg",
      note: "Sassoon Lab pre-CBC vitals",
    },
    {
      dateLabel: "02 Dec",
      value: 120,
      secondaryValue: 78,
      displayValue: "120/78 mmHg",
      note: "Current ABDM sync",
    },
  ],
  spo2: [
    {
      dateLabel: "12 Aug",
      value: 98,
      displayValue: "98%",
      note: "PHC pulse oximeter",
    },
    {
      dateLabel: "05 Sep",
      value: 99,
      displayValue: "99%",
      note: "Resting baseline",
    },
    {
      dateLabel: "28 Sep",
      value: 98,
      displayValue: "98%",
      note: "Evening check",
    },
    {
      dateLabel: "19 Oct",
      value: 97,
      displayValue: "97%",
      note: "Seasonal rhinitis flare",
    },
    {
      dateLabel: "18 Nov",
      value: 98,
      displayValue: "98%",
      note: "Sassoon Lab intake",
    },
    {
      dateLabel: "02 Dec",
      value: 98,
      displayValue: "98%",
      note: "Current ABDM sync",
    },
  ],
  temp: [
    {
      dateLabel: "12 Aug",
      value: 99.4,
      displayValue: "99.4°F",
      note: "Acute sinusitis visit",
    },
    {
      dateLabel: "05 Sep",
      value: 98.4,
      displayValue: "98.4°F",
      note: "Afebrile baseline",
    },
    {
      dateLabel: "28 Sep",
      value: 98.6,
      displayValue: "98.6°F",
      note: "Normal resting reading",
    },
    {
      dateLabel: "19 Oct",
      value: 98.5,
      displayValue: "98.5°F",
      note: "Normal baseline",
    },
    {
      dateLabel: "18 Nov",
      value: 98.7,
      displayValue: "98.7°F",
      note: "Lab checkup",
    },
    {
      dateLabel: "02 Dec",
      value: 100.6,
      displayValue: "100.6°F",
      note: "Low-grade fever reported",
    },
  ],
};

