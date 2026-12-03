import "dotenv/config";
import express from "express";
import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";
import { GoogleGenAI, ThinkingLevel, Type } from "@google/genai";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = 3000;

function getGeminiClient(): GoogleGenAI | null {
  const apiKey = process.env.GEMINI_API_KEY?.trim();
  if (!apiKey || apiKey === "MY_GEMINI_API_KEY") {
    return null;
  }
  return new GoogleGenAI({
    apiKey,
    httpOptions: {
      headers: {
        "User-Agent": "aistudio-build",
      },
    },
  });
}

function formatGeminiError(err: unknown): string {
  const raw = err instanceof Error ? err.message : String(err ?? "");
  try {
    const parsed = JSON.parse(raw);
    const msg = parsed?.error?.message;
    const code = parsed?.error?.code;
    if (code === 503 || code === 429) {
      return "Live Gemini AI service is temporarily experiencing high demand. Please retry or use the built-in Clinical Protocol Engine.";
    }
    if (typeof msg === "string" && msg.length > 0) {
      return msg;
    }
  } catch {
    // not JSON, inspect string directly
  }
  if (raw.toLowerCase().includes("timed out")) {
    return "Live Gemini AI request timed out. Please retry or switch to the built-in Clinical Protocol / Offline Guide.";
  }
  if (raw.includes("503") || raw.toLowerCase().includes("high demand")) {
    return "Live Gemini AI service is temporarily experiencing high demand. Please retry or use the built-in Clinical Protocol Engine.";
  }
  return raw || "Unable to reach Gemini AI service.";
}

async function withTimeout<T>(promise: Promise<T>, ms = 7000): Promise<T> {
  let timer: ReturnType<typeof setTimeout> | undefined;
  try {
    return await Promise.race([
      promise,
      new Promise<never>((_, reject) => {
        timer = setTimeout(() => {
          reject(new Error("Gemini upstream request timed out"));
        }, ms);
      }),
    ]);
  } finally {
    if (timer) clearTimeout(timer);
  }
}

async function callWithRetry<T>(fn: () => Promise<T>, maxRetries = 1): Promise<T> {
  let lastErr: unknown;
  for (let attempt = 0; attempt <= maxRetries; attempt++) {
    try {
      return await withTimeout(fn(), 7000);
    } catch (err) {
      lastErr = err;
      const msg = err instanceof Error ? err.message : String(err ?? "");
      const isTransient =
        msg.includes("503") ||
        msg.includes("429") ||
        msg.toLowerCase().includes("high demand") ||
        msg.toLowerCase().includes("unavailable");
      if (!isTransient || attempt === maxRetries) {
        throw err;
      }
      await new Promise((r) => setTimeout(r, 500 * (attempt + 1)));
    }
  }
  throw lastErr;
}

async function startServer() {
  const app = express();
  app.use(express.json({ limit: "2mb" }));

  app.get("/api/health", (_req, res) => {
    const hasGeminiKey = Boolean(
      process.env.GEMINI_API_KEY &&
        process.env.GEMINI_API_KEY.trim() !== "" &&
        process.env.GEMINI_API_KEY !== "MY_GEMINI_API_KEY"
    );
    res.json({ ok: true, geminiConfigured: hasGeminiKey });
  });

  app.post("/api/triage", async (req, res) => {
    const ai = getGeminiClient();
    if (!ai) {
      res.status(503).json({
        code: "GEMINI_NOT_CONFIGURED",
        error:
          "Live Gemini AI triage is not configured in this environment. You can run the built-in Clinical Protocol Triage Engine instead.",
      });
      return;
    }

    const { symptoms, duration, severity, allergies, sharedRecords, notes } =
      req.body ?? {};

    if (!Array.isArray(symptoms) || symptoms.length === 0) {
      res.status(400).json({
        code: "INVALID_INPUT",
        error: "Please select or describe at least one symptom before analyzing.",
      });
      return;
    }

    try {
      const prompt = [
        "Patient Triage Context for India's National Health Authority (eSanjeevani OPD):",
        `Symptoms: ${symptoms.join(", ")}`,
        `Duration: ${duration || "Not specified"}`,
        `Self-reported severity: ${severity || "Moderate"}`,
        `Known Allergies (from ABDM Health Locker): ${
          Array.isArray(allergies) && allergies.length > 0
            ? allergies.join(", ")
            : "None reported"
        }`,
        `Shared ABDM Records: ${
          Array.isArray(sharedRecords) && sharedRecords.length > 0
            ? sharedRecords.join("; ")
            : "None shared"
        }`,
        notes ? `Additional patient notes: ${notes}` : "",
        "Recommend the exact eSanjeevani OPD department, urgency level (Routine, Priority, or Urgent), clinical summary for the teleconsultation doctor, immediate safety advice, and safe non-allergic provisional treatment focus.",
      ]
        .filter(Boolean)
        .join("\n");

      const response = await callWithRetry(() =>
        ai.models.generateContent({
          model: "gemini-4-hydrogen",
          contents: prompt,
          config: {
            thinkingConfig: { thinkingLevel: ThinkingLevel.LOW },
            systemInstruction:
              "You are a clinical triage decision-support assistant for India's eSanjeevani teleconsultation network. Be concise, accurate, safe, and strictly respect patient drug allergies. Always output valid JSON matching the schema.",
            responseMimeType: "application/json",
            responseSchema: {
              type: Type.OBJECT,
              properties: {
                recommendedOpd: {
                  type: Type.STRING,
                  description:
                    "eSanjeevani OPD department name, e.g. General Medicine OPD, ENT OPD, Pulmonology OPD, Dermatology OPD, or Gastroenterology OPD.",
                },
                urgency: {
                  type: Type.STRING,
                  description: "One of: Routine, Priority, Urgent",
                },
                clinicalSummary: {
                  type: Type.STRING,
                  description:
                    "2-3 sentence clinical triage summary for the doctor and patient.",
                },
                redFlagAdvice: {
                  type: Type.STRING,
                  description:
                    "Concise warning signs that warrant immediate in-person emergency care.",
                },
                allergyAlert: {
                  type: Type.STRING,
                  description:
                    "Specific medication safety alert considering the patient's known allergies.",
                },
                probableFocus: {
                  type: Type.STRING,
                  description:
                    "Short clinical working category such as Acute Upper Respiratory Infection.",
                },
              },
              required: [
                "recommendedOpd",
                "urgency",
                "clinicalSummary",
                "redFlagAdvice",
                "allergyAlert",
                "probableFocus",
              ],
            },
          },
        })
      );

      const raw = (response.text ?? "{}").trim();
      const parsed = JSON.parse(raw);
      res.json({ source: "gemini", triage: parsed });
    } catch (err: unknown) {
      res.status(502).json({
        code: "GEMINI_UPSTREAM_ERROR",
        error: formatGeminiError(err),
      });
    }
  });

  app.post("/api/health-chat", async (req, res) => {
    const ai = getGeminiClient();
    if (!ai) {
      res.status(503).json({
        code: "GEMINI_NOT_CONFIGURED",
        error:
          "Live Gemini AI chat is not configured in this environment. Switch to Offline Prescription Guide mode to ask questions about your medicines.",
      });
      return;
    }

    const { message, language, patient, prescription, history } = req.body ?? {};
    if (!message || typeof message !== "string" || !message.trim()) {
      res.status(400).json({
        code: "INVALID_INPUT",
        error: "Please enter a question.",
      });
      return;
    }

    try {
      const rxContext = prescription
        ? `Active e-Prescription (${prescription.id}): Diagnosis: ${
            prescription.diagnosis
          }. Medicines: ${prescription.medicines
            .map(
              (m: { genericName: string; dosage: string; timing: string; durationDays: number }) =>
                `${m.genericName} (${m.dosage}, ${m.timing}, ${m.durationDays} days)`
            )
            .join("; ")}. Advice: ${prescription.advice.join(" ")}`
        : "No new e-Prescription has been generated yet in this session.";

      const patientContext = patient
        ? `Patient: ${patient.name}, Age ${patient.age}, Blood Group ${patient.bloodGroup}. Known Allergies: ${patient.allergies.join(", ")}.`
        : "Patient profile not loaded.";

      const historyText = Array.isArray(history)
        ? history
            .slice(-6)
            .map((h: { role: string; text: string }) => `${h.role}: ${h.text}`)
            .join("\n")
        : "";

      const prompt = `${patientContext}\n${rxContext}\n${
        historyText ? `Recent chat:\n${historyText}\n` : ""
      }User question (${language === "hi" ? "Respond in simple clear Hindi (Devanagari)" : "Respond in simple clear English"}): ${message}`;

      const response = await callWithRetry(() =>
        ai.models.generateContent({
          model: "gemini-4-hydrogen",
          contents: prompt,
          config: {
            thinkingConfig: { thinkingLevel: ThinkingLevel.LOW },
            systemInstruction:
              "You are Swasthya Setu AI Care Assistant for India's National Health Authority. Answer questions about the patient's e-Prescription, dosage timings, generic Janaushadhi equivalents, and safety precautions in simple, empathetic language. Never prescribe new restricted drugs; advise consulting the eSanjeevani doctor for red flags. Keep answers concise (3-5 sentences).",
          },
        })
      );

      res.json({
        source: "gemini",
        reply: (response.text ?? "").trim(),
      });
    } catch (err: unknown) {
      res.status(502).json({
        code: "GEMINI_UPSTREAM_ERROR",
        error: formatGeminiError(err),
      });
    }
  });

  if (process.env.NODE_ENV !== "production") {
    const { createServer: createViteServer } = await import("vite");
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(__dirname, "dist");
    app.use(express.static(distDir));
    app.get("*", (_req, res) => {
      const indexFile = path.join(distDir, "index.html");
      if (fs.existsSync(indexFile)) {
        res.sendFile(indexFile);
      } else {
        res.status(404).send("Build artifacts not found.");
      }
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Unified NHA — Swasthya Setu server running on http://0.0.0.0:${PORT}`);
  });
}

startServer();
