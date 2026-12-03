import test from "node:test";
import assert from "node:assert/strict";
import {
  formatAbhaId,
  validateAbhaId,
  analyzeSymptomsProtocol,
  generatePrescriptionFromConsultation,
  createHealthLockerRecordFromRx,
  calculatePharmacySavings,
  buildDosageRemindersFromRx,
  answerPrescriptionQuestionOffline,
} from "./healthEngine";
import { DEMO_PATIENT_PROFILE, DOCTORS_CATALOG } from "../data/mockAbdmData";

test("formatAbhaId formats 14 digits into 2-4-4-4 pattern", () => {
  assert.equal(formatAbhaId("91384729108842"), "91-3847-2910-8842");
  assert.equal(formatAbhaId("91-3847-2910"), "91-3847-2910");
});

test("validateAbhaId enforces exact 14-digit length", () => {
  const validResult = validateAbhaId("91-3847-2910-8842");
  assert.equal(validResult.valid, true);
  assert.equal(validResult.formatted, "91-3847-2910-8842");

  const shortResult = validateAbhaId("91-3847");
  assert.equal(shortResult.valid, false);
  assert.ok(shortResult.error?.includes("14 digits"));

  const emptyResult = validateAbhaId("");
  assert.equal(emptyResult.valid, false);
});

test("analyzeSymptomsProtocol routes fever and cough to General Medicine / ENT OPD with Sulfa Drugs flag", () => {
  const result = analyzeSymptomsProtocol(
    {
      symptoms: ["Fever", "Cough", "Headache"],
      duration: "3 days",
      severity: "Moderate",
      notes: "",
      allergies: ["Sulfa Drugs (Sulfamethoxazole)"],
      sharedRecordIds: ["rec-cbc-2026"],
    },
    DOCTORS_CATALOG
  );

  assert.equal(result.recommendedOpd, "General Medicine / ENT OPD");
  assert.equal(result.urgency, "Priority");
  assert.ok(result.allergyAlert.includes("Sulfa Drugs"));
  assert.ok(result.recommendedDoctors.length >= 1);
  assert.equal(result.recommendedDoctors[0].name, "Dr. Ananya Deshmukh");
});

test("analyzeSymptomsProtocol escalates shortness of breath to Urgent Pulmonology OPD", () => {
  const result = analyzeSymptomsProtocol(
    {
      symptoms: ["Shortness of Breath", "Cough"],
      duration: "2 days",
      severity: "Moderate",
      notes: "",
      allergies: [],
      sharedRecordIds: [],
    },
    DOCTORS_CATALOG
  );

  assert.equal(result.recommendedOpd, "Pulmonology OPD");
  assert.equal(result.urgency, "Urgent");
});

test("generatePrescriptionFromConsultation excludes Sulfa drugs, creates locker record, and computes ~75% Janaushadhi savings", () => {
  const triage = analyzeSymptomsProtocol(
    {
      symptoms: ["Fever", "Cough", "Headache"],
      duration: "3 days",
      severity: "Moderate",
      notes: "",
      allergies: DEMO_PATIENT_PROFILE.allergies,
      sharedRecordIds: ["rec-cbc-2026"],
    },
    DOCTORS_CATALOG
  );

  const rx = generatePrescriptionFromConsultation({
    patient: DEMO_PATIENT_PROFILE,
    triage,
    doctor: triage.recommendedDoctors[0],
    symptoms: ["Fever", "Cough", "Headache"],
    duration: "3 days",
  });

  assert.ok(rx.allergyCheckNote.includes("Sulfa Drugs"));
  const hasSulfaDrug = rx.medicines.some((m) =>
    /sulfamethoxazole|cotrimoxazole|co-trimoxazole|sulfasalazine/i.test(
      m.genericName
    )
  );
  assert.equal(hasSulfaDrug, false);

  const lockerRecord = createHealthLockerRecordFromRx(rx);
  assert.equal(lockerRecord.category, "Prescription");
  assert.ok(lockerRecord.summary.includes("Azithromycin"));

  const savings = calculatePharmacySavings(rx.medicines);
  assert.ok(savings.totalJanaushadhiPrice < savings.totalMarketPrice);
  assert.ok(savings.savingsPercent >= 70 && savings.savingsPercent <= 90);

  const reminders = buildDosageRemindersFromRx(rx);
  assert.equal(reminders.length, rx.medicines.length);
});

test("answerPrescriptionQuestionOffline responds accurately in English and Hindi", () => {
  const triage = analyzeSymptomsProtocol(
    {
      symptoms: ["Fever", "Cough"],
      duration: "3 days",
      severity: "Moderate",
      notes: "",
      allergies: ["Sulfa Drugs"],
      sharedRecordIds: [],
    },
    DOCTORS_CATALOG
  );
  const rx = generatePrescriptionFromConsultation({
    patient: DEMO_PATIENT_PROFILE,
    triage,
    doctor: triage.recommendedDoctors[0],
    symptoms: ["Fever", "Cough"],
    duration: "3 days",
  });

  const enAnswer = answerPrescriptionQuestionOffline(
    "Is this safe with my Sulfa allergy?",
    "en",
    rx,
    DEMO_PATIENT_PROFILE
  );
  assert.ok(enAnswer.includes("Sulfa"));

  const hiAnswer = answerPrescriptionQuestionOffline(
    "दवा कब लेनी है?",
    "hi",
    rx,
    DEMO_PATIENT_PROFILE
  );
  assert.ok(hiAnswer.includes("ई-प्रिस्क्रिप्शन"));
});

test("buildPatientDashboardSummary and getHealthTrendSeries compute initial and post-consult state accurately", async () => {
  const { buildPatientDashboardSummary, getHealthTrendSeries } = await import(
    "./healthEngine"
  );

  const initialReminders = buildDosageRemindersFromRx(null);
  const initialSummary = buildPatientDashboardSummary({
    patient: DEMO_PATIENT_PROFILE,
    triageResult: null,
    prescription: null,
    orders: [],
    reminders: initialReminders,
    followUpSlot: "07 Dec 2026 · 10:30 AM",
    autoReorderPlaced: false,
  });

  assert.equal(initialSummary.syncedRecordsCount, 3);
  assert.equal(initialSummary.takenCount, 1);
  assert.equal(initialSummary.totalReminders, 2);
  assert.equal(initialSummary.adherencePercent, 50);
  assert.equal(initialSummary.recentActivity.length, 3);
  assert.equal(initialSummary.trendSeries.length, 4);

  const triage = analyzeSymptomsProtocol(
    {
      symptoms: ["Fever", "Cough"],
      duration: "3 days",
      severity: "Moderate",
      notes: "",
      allergies: DEMO_PATIENT_PROFILE.allergies,
      sharedRecordIds: ["rec-cbc-2026"],
    },
    DOCTORS_CATALOG
  );
  const rx = generatePrescriptionFromConsultation({
    patient: DEMO_PATIENT_PROFILE,
    triage,
    doctor: triage.recommendedDoctors[0],
    symptoms: ["Fever", "Cough"],
    duration: "3 days",
  });
  const updatedPatient = {
    ...DEMO_PATIENT_PROFILE,
    records: [createHealthLockerRecordFromRx(rx), ...DEMO_PATIENT_PROFILE.records],
  };
  const rxReminders = buildDosageRemindersFromRx(rx);
  const savings = calculatePharmacySavings(rx.medicines);

  const activeSummary = buildPatientDashboardSummary({
    patient: updatedPatient,
    triageResult: triage,
    prescription: rx,
    orders: [
      {
        orderId: "PMBJK-512004",
        storeName: "PMBJK Shivajinagar Civil Gate",
        mode: "pickup",
        totalPaid: savings.totalJanaushadhiPrice,
        totalSaved: savings.totalSavings,
        etaText: "Ready in 15 mins",
        placedAt: "Just now",
        itemsCount: rx.medicines.length,
      },
    ],
    reminders: rxReminders,
    followUpSlot: rx.followUpDate,
    autoReorderPlaced: false,
  });

  assert.equal(activeSummary.syncedRecordsCount, 4);
  assert.equal(activeSummary.potentialSavingsInr, savings.totalSavings);
  assert.equal(activeSummary.recentActivity[0].category, "pharmacy");
  assert.equal(activeSummary.recentActivity[1].category, "consultation");

  const trends = getHealthTrendSeries({
    patient: updatedPatient,
    adherencePercent: 75,
  });
  const adherenceTrend = trends.find((t) => t.id === "adherence");
  assert.equal(adherenceTrend?.currentDisplay, "75%");
});

test("DEMO_PATIENT_PROFILES includes 3 distinct patients with working lookup, allergies, and vital trends", async () => {
  const { DEMO_PATIENT_PROFILES, findDemoPatientByAbhaId } = await import(
    "../data/mockAbdmData"
  );
  const { getHealthTrendSeries } = await import("./healthEngine");

  assert.equal(DEMO_PATIENT_PROFILES.length, 3);

  const priya = findDemoPatientByAbhaId("91-6204-5183-7719");
  assert.equal(priya.name, "Priya Sharma");
  assert.ok(priya.allergies[0].includes("Penicillin"));

  const rajeshwar = findDemoPatientByAbhaId("91-7491-3028-4465");
  assert.equal(rajeshwar.name, "Rajeshwar Deshpande");
  assert.ok(rajeshwar.allergies[0].includes("NSAIDs"));

  const priyaTriage = analyzeSymptomsProtocol(
    {
      symptoms: ["Headache", "Fatigue"],
      duration: "2 days",
      severity: "Mild",
      notes: "",
      allergies: priya.allergies,
      sharedRecordIds: [priya.records[0].id],
    },
    DOCTORS_CATALOG
  );
  assert.ok(priyaTriage.allergyAlert.includes("Penicillin"));

  const rajeshwarTriage = analyzeSymptomsProtocol(
    {
      symptoms: ["Fever", "Body Ache"],
      duration: "3 days",
      severity: "Moderate",
      notes: "",
      allergies: rajeshwar.allergies,
      sharedRecordIds: [rajeshwar.records[0].id],
    },
    DOCTORS_CATALOG
  );
  assert.ok(rajeshwarTriage.allergyAlert.includes("NSAIDs"));

  const rajeshwarTrends = getHealthTrendSeries({
    patient: rajeshwar,
    adherencePercent: 100,
  });
  const bpSeries = rajeshwarTrends.find((s) => s.id === "bp");
  assert.equal(bpSeries?.currentDisplay, "134/84 mmHg");
});

