export type AppStep = 1 | 2 | 3 | 4 | 5;

export type PortalSection =
  | "home"
  | "unified"
  | "pmjay"
  | "locker"
  | "esanjeevani"
  | "janaushadhi"
  | "alerts";

export type PortalLanguage = "en" | "hi";
export type FontScale = "sm" | "base" | "lg";

export interface AbdmRecord {
  id: string;
  title: string;
  category: "Lab Report" | "Prescription" | "Immunization" | "Uploaded Document";
  facility: string;
  date: string;
  summary: string;
  highlights: string[];
  sharedByDefault: boolean;
}

export interface PatientProfile {
  name: string;
  abhaId: string;
  abhaAddress: string;
  age: number;
  gender: string;
  bloodGroup: string;
  phone: string;
  location: string;
  avatarUrl: string;
  allergies: string[];
  chronicBaseline?: string;
  vitals: {
    bp: string;
    spo2: string;
    temp: string;
  };
  vitalHistory?: {
    bp: HealthTrendPoint[];
    spo2: HealthTrendPoint[];
    temp: HealthTrendPoint[];
  };
  records: AbdmRecord[];
}

export type UrgencyLevel = "Routine" | "Priority" | "Urgent";

export interface DoctorProfile {
  id: string;
  name: string;
  qualification: string;
  department: string;
  hospital: string;
  registrationNo: string;
  languages: string[];
  waitTimeMins: number;
  slotsAvailable: number;
  avatarUrl?: string;
  initials: string;
}

export interface TriageInput {
  symptoms: string[];
  duration: string;
  severity: "Mild" | "Moderate" | "Severe";
  notes: string;
  allergies: string[];
  sharedRecordIds: string[];
  uploadedFileName?: string;
}

export interface TriageResult {
  recommendedOpd: string;
  urgency: UrgencyLevel;
  probableFocus: string;
  clinicalSummary: string;
  redFlagAdvice: string;
  allergyAlert: string;
  recommendedDoctors: DoctorProfile[];
  engineSource: "gemini" | "clinical-protocol";
}

export interface PrescriptionMedicine {
  id: string;
  genericName: string;
  brandEquivalent: string;
  bppiCode: string;
  strength: string;
  dosage: string;
  timing: string;
  durationDays: number;
  quantity: string;
  marketPrice: number;
  janaushadhiPrice: number;
  instructions: string;
}

export interface Prescription {
  id: string;
  issuedAt: string;
  patientName: string;
  patientAbhaId: string;
  patientAge: number;
  patientBloodGroup: string;
  doctorName: string;
  doctorQualification: string;
  doctorRegNo: string;
  hospital: string;
  opdDepartment: string;
  symptomsSummary: string;
  diagnosis: string;
  allergyCheckNote: string;
  medicines: PrescriptionMedicine[];
  advice: string[];
  followUpDate: string;
  savedToLocker: boolean;
}

export interface JanaushadhiStore {
  id: string;
  kendraCode: string;
  name: string;
  address: string;
  distanceKm: number;
  openUntil: string;
  phone: string;
  stockStatus: "In Stock" | "Limited Stock";
  deliveryEtaMins: number;
  mapX: number;
  mapY: number;
}

export interface PharmacyOrder {
  orderId: string;
  storeName: string;
  mode: "pickup" | "delivery";
  totalPaid: number;
  totalSaved: number;
  etaText: string;
  placedAt: string;
  itemsCount: number;
}

export interface DosageReminder {
  id: string;
  medicineName: string;
  dosage: string;
  slot: "Morning (8:30 AM)" | "Afternoon (1:30 PM)" | "Night (9:00 PM)";
  instruction: string;
  taken: boolean;
}

export interface ChatMessage {
  id: string;
  role: "user" | "assistant";
  text: string;
  timestamp: string;
  source?: "gemini" | "offline-guide";
}

export type HealthTrendMetricId = "bp" | "spo2" | "temp" | "adherence";

export interface HealthTrendPoint {
  dateLabel: string;
  value: number;
  secondaryValue?: number;
  displayValue: string;
  note: string;
}

export interface HealthTrendSeries {
  id: HealthTrendMetricId;
  label: string;
  labelHi: string;
  unit: string;
  currentDisplay: string;
  deltaLabel: string;
  statusLabel: string;
  statusTone: "nominal" | "watch";
  baselineLabel: string;
  minVal: number;
  maxVal: number;
  points: HealthTrendPoint[];
}

export type DashboardActivityCategory =
  | "all"
  | "consultation"
  | "locker"
  | "pharmacy";

export interface DashboardActivityItem {
  id: string;
  category: Exclude<DashboardActivityCategory, "all">;
  title: string;
  detail: string;
  timestamp: string;
  sourceLabel: string;
  actionLabel: string;
  targetSection: PortalSection;
}

export interface PatientDashboardSummary {
  adherencePercent: number;
  takenCount: number;
  totalReminders: number;
  syncedRecordsCount: number;
  potentialSavingsInr: number;
  activeFollowUpSlot: string;
  recentActivity: DashboardActivityItem[];
  trendSeries: HealthTrendSeries[];
}

