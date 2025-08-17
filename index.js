// index.js
import { GoogleGenerativeAI } from "@google/generative-ai";
import "dotenv/config";
import express from "express";
import cors from "cors";

const { PORT } = process.env;
const app = express();

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.static("public"));

// Init AI
const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);
const model = genAI.getGenerativeModel({
  model: "gemini-2.0-flash-lite",
  systemInstruction: {
    parts: [
      {
        text: "Anda adalah asisten AI yang menjawab dengan singkat, jelas, formal, dan tidak menggunakan gaya puitis kecuali diminta oleh pengguna.",
      },
    ],
  },
});

// Route handler /chat
app.post("/chat", async (req, res) => {
  const { messages } = req.body;

  if (!messages || !Array.isArray(messages)) {
    return res.status(400).send("Request body harus berisi array messages!");
  }

  // Ubah format sesuai Gemini API
  const contents = messages.map((m) => ({
    role: m.role,
    parts: [{ text: m.content }],
  }));

  try {
    const result = await model.generateContent({
      contents,
    });

    // Ambil teks dari respons
    const botReply =
      result.response?.candidates?.[0]?.content?.parts?.[0]?.text ||
      "⚠️ Maaf, tidak ada respons dari Gemini.";

    res.status(200).json({ response: botReply });
  } catch (e) {
    console.error("Error from Gemini API:", e);
    res.status(500).json({ error: e.message });
  }
});

// Start server
app.listen(PORT, () => {
  console.log(`🚀 Server berjalan di http://localhost:${PORT}`);
});
