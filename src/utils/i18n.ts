import { PortalLanguage } from "../types/health";

export interface PortalCopy {
  govtIndia: string;
  ministry: string;
  skipToMain: string;
  screenReader: string;
  nhaTitle: string;
  nhaSubtitle: string;
  abhaUnifiedLogin: string;
  navHome: string;
  navUnified: string;
  navPmjay: string;
  navLocker: string;
  navEsanjeevani: string;
  navJanaushadhi: string;
  navAlerts: string;
  heroEyebrow: string;
  heroTitle: string;
  heroSubtitle: string;
  loginCardTitle: string;
  demoLoginBtn: string;
  verifyAbhaBtn: string;
  resetDemoBtn: string;
  stepLabels: [string, string, string, string, string];
}

export const PORTAL_COPY: Record<PortalLanguage, PortalCopy> = {
  en: {
    govtIndia: "Government of India",
    ministry: "Ministry of Health & Family Welfare",
    skipToMain: "Skip to main content",
    screenReader: "Screen Reader Access",
    nhaTitle: "National Health Authority (NHA)",
    nhaSubtitle: "Ayushman Bharat · Unified Citizen Healthcare Super-Portal",
    abhaUnifiedLogin: "ABHA Unified Login",
    navHome: "Home",
    navUnified: "Unified Care Portal (New)",
    navPmjay: "PM-JAY",
    navLocker: "ABDM Health Locker",
    navEsanjeevani: "eSanjeevani OPD",
    navJanaushadhi: "Janaushadhi Kendra",
    navAlerts: "AI Care Alerts",
    heroEyebrow: "National Health Authority · Single-Login Digital Health Infrastructure",
    heroTitle: "One ABHA Login for Records, eSanjeevani OPD & Janaushadhi.",
    heroSubtitle:
      "Access your ABDM Health Locker, consult government doctors via eSanjeevani tele-OPD, and order generic medicines from PMBJP Janaushadhi Kendras without switching fragmented websites.",
    loginCardTitle: "Login with 14-Digit ABHA ID",
    demoLoginBtn: "1-Click Demo Login (Rohan Kulkarni)",
    verifyAbhaBtn: "Verify ABHA & Enter Unified Portal",
    resetDemoBtn: "Reset Hackathon Demo",
    stepLabels: [
      "1. ABHA Login",
      "2. Symptoms & History",
      "3. eSanjeevani Consult",
      "4. Janaushadhi Meds",
      "5. AI Reminders",
    ],
  },
  hi: {
    govtIndia: "भारत सरकार",
    ministry: "स्वास्थ्य और परिवार कल्याण मंत्रालय",
    skipToMain: "मुख्य सामग्री पर जाएं",
    screenReader: "स्क्रीन रीडर एक्सेस",
    nhaTitle: "राष्ट्रीय स्वास्थ्य प्राधिकरण (NHA)",
    nhaSubtitle: "आयुष्मान भारत · एकीकृत नागरिक स्वास्थ्य सुपर-पोर्टल",
    abhaUnifiedLogin: "ABHA एकीकृत लॉगिन",
    navHome: "होम",
    navUnified: "यूनिफाइड केयर पोर्टल (नया)",
    navPmjay: "पीएम-जेएवाई (PM-JAY)",
    navLocker: "ABDM हेल्थ लॉकर",
    navEsanjeevani: "ई-संजीवनी OPD",
    navJanaushadhi: "जनऔषधि केंद्र",
    navAlerts: "AI केयर अलर्ट",
    heroEyebrow: "राष्ट्रीय स्वास्थ्य प्राधिकरण · सिंगल-लॉगिन डिजिटल स्वास्थ्य सेवा",
    heroTitle: "स्वास्थ्य रिकॉर्ड, ई-संजीवनी OPD और जनऔषधि के लिए एक ABHA लॉगिन।",
    heroSubtitle:
      "अब अलग-अलग सरकारी वेबसाइटों पर जाने की आवश्यकता नहीं। एक ही पोर्टल से अपना ABDM हेल्थ लॉकर देखें, ई-संजीवनी डॉक्टर से परामर्श लें और जनऔषधि केंद्र से 75% तक सस्ती दवाएं मंगवाएं।",
    loginCardTitle: "14-अंकीय ABHA आईडी से लॉगिन करें",
    demoLoginBtn: "1-क्लिक डेमो लॉगिन (रोहन कुलकर्णी)",
    verifyAbhaBtn: "ABHA सत्यापित करें और लॉगिन करें",
    resetDemoBtn: "हैकाथॉन डेमो रीसेट करें",
    stepLabels: [
      "1. ABHA लॉगिन",
      "2. लक्षण व इतिहास",
      "3. ई-संजीवनी परामर्श",
      "4. जनऔषधि दवाएं",
      "5. AI रिमाइंडर",
    ],
  },
};
