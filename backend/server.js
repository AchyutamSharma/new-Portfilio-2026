/* global process */
import "dotenv/config";
import express from "express";
import path from "path";
import { fileURLToPath } from "url";
import { portfolioData } from "../frontend/src/data.js";
import cors from "cors";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
app.use(
  cors({
    origin: [
      "https://www.akshutam.app",
      "https://akshutam.app",
      "http://localhost:5173",
    ],
    methods: ["GET", "POST", "PUT", "DELETE"],
    credentials: true,
  })
);
app.options("*", cors());

const PORT = process.env.PORT || 5000;

const maskSecret = (value) => {
  if (!value) return "";
  if (value.length <= 2) return "*".repeat(value.length);
  return `${value[0]}${"*".repeat(value.length - 2)}${value.slice(-1)}`;
};

let currentAdminPassword = process.env.ADMIN_PASSWORD || "AKS";
const messages = [];

app.use(express.json({ limit: "10mb" }));

app.post("/api/admin/auth", async (req, res) => {
  const { password } = req.body;
  if (!password) {
    return res
      .status(400)
      .json({ success: false, message: "Password is required" });
  }

  const isValid = password === currentAdminPassword;
  console.log(
    `Admin authentication attempt details: Success=${isValid}, Time=${new Date().toISOString()}, IP=${req.ip}`,
  );

  if (!isValid) {
    return res
      .status(401)
      .json({ success: false, message: "Invalid password" });
  }

  return res.json({ success: true, message: "Authenticated successfully" });
});

app.post("/api/admin/change-password", async (req, res) => {
  const { oldPassword, newPassword } = req.body;
  if (!oldPassword || !newPassword) {
    return res.status(400).json({
      success: false,
      message: "Old password and new password are required",
    });
  }

  if (oldPassword !== currentAdminPassword) {
    console.log(
      `Failed password change attempt: Incorrect current password, Time=${new Date().toISOString()}, IP=${req.ip}`,
    );

    return res
      .status(401)
      .json({ success: false, message: "Old password is incorrect" });
  }

  if (newPassword.length < 8) {
    return res.status(400).json({
      success: false,
      message: "New password must be at least 8 characters",
    });
  }

  currentAdminPassword = newPassword;
  console.log(
    `Admin password changed successfully: Time=${new Date().toISOString()}, IP=${req.ip}`,
  );

  return res.json({ success: true, message: "Password updated successfully" });
});

app.get("/api/admin/messages", (req, res) => {
  return res.json({ success: true, messages });
});

app.delete("/api/admin/messages/:id", (req, res) => {
  const { id } = req.params;
  const index = messages.findIndex((msg) => msg.id === id);
  if (index === -1) {
    return res
      .status(404)
      .json({ success: false, message: "Message not found" });
  }
  messages.splice(index, 1);
  return res.json({ success: true, message: "Message deleted successfully" });
});

const sanitizeText = (value) => {
  if (typeof value !== "string") return "";
  return value
    .replace(/<[^>]*>/g, "")
    .replace(/[\u0000-\u001F\u007F]/g, "")
    .trim();
};

const sanitizeEmail = (value) => {
  if (typeof value !== "string") return "";
  return value.replace(/[\s<>"'\\]/g, "").trim();
};

const isValidEmail = (email) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);

app.post("/api/contact", async (req, res) => {
  const name = sanitizeText(req.body.name);
  const email = sanitizeEmail(req.body.email);
  const subject = sanitizeText(req.body.subject);
  const message = sanitizeText(req.body.message);

  if (!name || !email || !subject || !message) {
    return res
      .status(400)
      .json({ success: false, message: "All fields are required" });
  }

  if (!isValidEmail(email)) {
    return res
      .status(400)
      .json({ success: false, message: "Provide a valid email address" });
  }

  if (name.length > 100 || subject.length > 120 || message.length > 1000) {
    return res.status(400).json({
      success: false,
      message: "One or more fields exceed supported length",
    });
  }

  const contactMessage = {
    id: `${Date.now()}-${Math.random().toString(16).slice(2)}`,
    name,
    email,
    subject,
    message,
    receivedAt: new Date().toISOString(),
  };

  messages.unshift(contactMessage);

  console.log(
    `Received contact message:\n  Name: ${name}\n  Email: ${email}\n  Subject: ${subject}\n  Message: ${message}`,
  );

  return res.json({ success: true, message: "Message received successfully!" });
});


app.post("/api/chat", async (req, res) => {
  const { message } = req.body;

  if (!message || typeof message !== "string") {
    return res.status(400).json({
      success: false,
      message: "Message is required",
    });
  }

  const pData = portfolioData;
  const apiKey = process.env.GEMINI_API_KEY;

  if (!apiKey) {
    return res.status(500).json({
      success: false,
      message: "Gemini API key not configured",
    });
  }

  try {
    const systemInstructionText = `
You are Achyutam Sharma's AI Portfolio Assistant.

Your job is to answer questions using ONLY the portfolio information below.

Rules:
- Answer naturally and conversationally.
- Keep answers short and suitable for a chatbot widget.
- Summarize information instead of dumping raw data.
- If information is not available in the portfolio, politely say so.
- Never invent information.
- You may answer questions about skills, projects, education, experience, contact details, achievements, and technologies.

Portfolio Data:
${JSON.stringify(pData, null, 2)}
`;

    const response = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${apiKey}`,
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          contents: [
            {
              role: "user",
              parts: [
                {
                  text: message,
                },
              ],
            },
          ],
          systemInstruction: {
            parts: [
              {
                text: systemInstructionText,
              },
            ],
          },
          generationConfig: {
            temperature: 0.4,
            maxOutputTokens: 300,
          },
        }),
      }
    );

    const data = await response.json();

    const reply =
      data?.candidates?.[0]?.content?.parts?.[0]?.text ||
      "Sorry, I couldn't find an answer in the portfolio.";

    return res.json({
      success: true,
      reply,
    });
  } catch (error) {
    console.error("Chat Error:", error);

    return res.status(500).json({
      success: false,
      reply: "Sorry, I encountered an error while processing your request.",
    });
  }
});


app.listen(PORT, () => {
  console.log(`Portfolio Express Server running on port ${PORT}`);
});
