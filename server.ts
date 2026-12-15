import "dotenv/config";
import crypto from "node:crypto";
import fs from "node:fs";
import path from "node:path";
import express, { type Request, type Response } from "express";
import { GoogleGenAI, Type } from "@google/genai";

interface FirebaseAppletConfig {
  projectId: string;
  apiKey: string;
  firestoreDatabaseId: string;
}

const firebaseConfig: FirebaseAppletConfig = JSON.parse(
  fs.readFileSync(path.resolve(process.cwd(), "firebase-applet-config.json"), "utf8")
);

const ROOT_ADMIN_EMAIL = "muriithilewismaina@gmail.com";
const UPLOAD_DIR = path.resolve(process.cwd(), "uploads", "papers");
fs.mkdirSync(UPLOAD_DIR, { recursive: true });

const ALLOWED_MIME: Record<string, string> = {
  "image/jpeg": ".jpg",
  "image/png": ".png",
  "image/webp": ".webp",
};

const MAX_IMAGE_BYTES = 8 * 1024 * 1024;

function isValidImageMagicBytes(buf: Buffer, mimeType: string): boolean {
  if (buf.length < 12) return false;
  if (mimeType === "image/jpeg") {
    return buf[0] === 0xff && buf[1] === 0xd8 && buf[2] === 0xff;
  }
  if (mimeType === "image/png") {
    return buf[0] === 0x89 && buf[1] === 0x50 && buf[2] === 0x4e && buf[3] === 0x47;
  }
  if (mimeType === "image/webp") {
    return (
      buf.subarray(0, 4).toString("ascii") === "RIFF" &&
      buf.subarray(8, 12).toString("ascii") === "WEBP"
    );
  }
  return false;
}

interface VerifiedUser {
  uid: string;
  email: string;
}

async function verifyMaintenanceUser(req: Request): Promise<VerifiedUser | null> {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith("Bearer ")) {
    return null;
  }
  const idToken = authHeader.slice("Bearer ".length).trim();
  if (!idToken) return null;

  try {
    const lookupRes = await fetch(
      `https://identitytoolkit.googleapis.com/v1/accounts:lookup?key=${encodeURIComponent(firebaseConfig.apiKey)}`,
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ idToken }),
      }
    );
    if (!lookupRes.ok) return null;
    const lookupJson = (await lookupRes.json()) as {
      users?: Array<{ localId?: string; email?: string; emailVerified?: boolean }>;
    };
    const user = lookupJson.users?.[0];
    if (!user?.localId || !user.email || !user.emailVerified) {
      return null;
    }

    if (user.email === ROOT_ADMIN_EMAIL) {
      return { uid: user.localId, email: user.email };
    }

    const adminDocRes = await fetch(
      `https://firestore.googleapis.com/v1/projects/${encodeURIComponent(firebaseConfig.projectId)}/databases/${encodeURIComponent(firebaseConfig.firestoreDatabaseId)}/documents/admins/${encodeURIComponent(user.localId)}`,
      {
        headers: { Authorization: `Bearer ${idToken}` },
      }
    );
    if (adminDocRes.ok) {
      return { uid: user.localId, email: user.email };
    }
    return null;
  } catch {
    return null;
  }
}

function getGeminiClient(): GoogleGenAI | null {
  const apiKey = process.env.GEMINI_API_KEY;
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

async function startServer() {
  const app = express();
  app.set("trust proxy", true);
  app.use(express.json({ limit: "12mb" }));

  app.use(
    "/uploads/papers",
    express.static(UPLOAD_DIR, {
      setHeaders(res) {
        res.setHeader("X-Content-Type-Options", "nosniff");
        res.setHeader("Cache-Control", "public, max-age=31536000, immutable");
      },
    })
  );

  app.post("/api/paper-images", async (req: Request, res: Response) => {
    const maintenanceUser = await verifyMaintenanceUser(req);
    if (!maintenanceUser) {
      res.status(403).json({ error: "Maintenance authentication required to upload past paper images." });
      return;
    }

    const { mimeType, base64Data } = req.body as {
      mimeType?: unknown;
      base64Data?: unknown;
    };

    if (typeof mimeType !== "string" || !(mimeType in ALLOWED_MIME)) {
      res.status(400).json({ error: "Only JPG, PNG, or WebP past paper images are supported." });
      return;
    }

    if (typeof base64Data !== "string" || base64Data.length === 0) {
      res.status(400).json({ error: "Image payload is required." });
      return;
    }

    const cleanedBase64 = base64Data.replace(/^data:image\/[a-zA-Z+]+;base64,/, "");
    const buffer = Buffer.from(cleanedBase64, "base64");

    if (buffer.length === 0 || buffer.length > MAX_IMAGE_BYTES) {
      res.status(400).json({ error: "Image size must be between 1 byte and 8 MB." });
      return;
    }

    if (!isValidImageMagicBytes(buffer, mimeType)) {
      res.status(400).json({ error: "Uploaded file bytes do not match the declared image format." });
      return;
    }

    const ext = ALLOWED_MIME[mimeType];
    const filename = `uoe-${Date.now()}-${crypto.randomBytes(8).toString("hex")}${ext}`;
    const resolvedPath = path.resolve(UPLOAD_DIR, filename);

    if (!resolvedPath.startsWith(UPLOAD_DIR + path.sep)) {
      res.status(400).json({ error: "Invalid destination path." });
      return;
    }

    await fs.promises.writeFile(resolvedPath, buffer);
    res.status(201).json({ imageUrl: `/uploads/papers/${filename}` });
  });

  app.post("/api/ocr-paper", async (req: Request, res: Response) => {
    const maintenanceUser = await verifyMaintenanceUser(req);
    if (!maintenanceUser) {
      res.status(403).json({ error: "Maintenance authentication required to scan past paper images." });
      return;
    }

    const ai = getGeminiClient();
    if (!ai) {
      res.status(503).json({
        error: "Gemini API key is not configured on the server. Set GEMINI_API_KEY in Settings > Secrets.",
      });
      return;
    }

    const { mimeType, base64Data, imageUrl } = req.body as {
      mimeType?: unknown;
      base64Data?: unknown;
      imageUrl?: unknown;
    };

    let resolvedMime = typeof mimeType === "string" ? mimeType : "image/jpeg";
    let imageBase64 = "";

    if (typeof imageUrl === "string" && imageUrl.startsWith("/uploads/papers/")) {
      const safeName = path.basename(imageUrl);
      const targetPath = path.resolve(UPLOAD_DIR, safeName);
      if (!targetPath.startsWith(UPLOAD_DIR + path.sep) || !fs.existsSync(targetPath)) {
        res.status(404).json({ error: "Uploaded past paper image could not be located on disk." });
        return;
      }
      const ext = path.extname(safeName).toLowerCase();
      resolvedMime = ext === ".png" ? "image/png" : ext === ".webp" ? "image/webp" : "image/jpeg";
      const fileBuf = await fs.promises.readFile(targetPath);
      imageBase64 = fileBuf.toString("base64");
    } else if (typeof base64Data === "string" && typeof mimeType === "string" && mimeType in ALLOWED_MIME) {
      const cleaned = base64Data.replace(/^data:image\/[a-zA-Z+]+;base64,/, "");
      const buf = Buffer.from(cleaned, "base64");
      if (buf.length === 0 || buf.length > MAX_IMAGE_BYTES || !isValidImageMagicBytes(buf, mimeType)) {
        res.status(400).json({ error: "Invalid image data supplied for scanning." });
        return;
      }
      imageBase64 = cleaned;
    } else {
      res.status(400).json({ error: "Provide an uploaded imageUrl or valid image payload." });
      return;
    }

    try {
      const response = await ai.models.generateContent({
        model: "gemini-4-hydrogen",
        contents: {
          parts: [
            {
              inlineData: {
                mimeType: resolvedMime,
                data: imageBase64,
              },
            },
            {
              text: "Extract the University of Eldoret examination paper details and transcribe all visible instructions and questions cleanly and accurately. If any metadata field (like academicYear or duration) is not visible on this page, infer sensibly or leave empty string / default 0.",
            },
          ],
        },
        config: {
          systemInstruction:
            "You are an academic archivist digitizing photographed University of Eldoret past examination papers. Preserve question numbers, sub-questions (a), (b), (i), (ii), and mark allocations faithfully.",
          responseMimeType: "application/json",
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              courseCode: { type: Type.STRING, description: "Uppercase course code e.g. COMP 225" },
              courseTitle: { type: Type.STRING, description: "Course title" },
              faculty: {
                type: Type.STRING,
                description:
                  "Closest matching UoE school: School of Science, School of Engineering, School of Agriculture & Biotechnology, School of Business & Management Sciences, School of Education, School of Environmental Studies, or School of Human Resource Development",
              },
              department: { type: Type.STRING, description: "Department name if shown" },
              academicYear: { type: Type.STRING, description: "Academic year e.g. 2024/2025" },
              year: { type: Type.INTEGER, description: "4-digit calendar year between 2020 and 2026" },
              semester: {
                type: Type.STRING,
                description: "One of: Semester 1, Semester 2, Trimester 3, Supplementary",
              },
              examType: {
                type: Type.STRING,
                description:
                  "One of: Main Examination, Midterm Assessment, Supplementary Exam, Special Sitting",
              },
              durationMinutes: { type: Type.INTEGER, description: "Duration in minutes (e.g. 180)" },
              totalMarks: { type: Type.INTEGER, description: "Total marks (e.g. 70)" },
              instructions: { type: Type.STRING, description: "Candidate instructions/rubric" },
              questionsText: {
                type: Type.STRING,
                description: "Complete transcribed examination questions with sections and mark weights",
              },
            },
            required: ["questionsText"],
          },
        },
      });

      const parsed = JSON.parse((response.text ?? "{}").trim());
      res.json({ extracted: parsed });
    } catch (err) {
      const msg = err instanceof Error ? err.message : "Failed to extract text from past paper picture.";
      res.status(502).json({ error: msg });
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
    const distDir = path.resolve(process.cwd(), "dist");
    app.use(express.static(distDir));
    app.get("/{*path}", (_req: Request, res: Response) => {
      res.sendFile(path.join(distDir, "index.html"));
    });
  }

  const PORT = 3000;
  app.listen(PORT, "0.0.0.0", () => {
    console.log(`University of Eldoret Library server listening on port ${PORT}`);
  });
}

startServer().catch((err) => {
  console.error("Failed to start server:", err);
  process.exit(1);
});
