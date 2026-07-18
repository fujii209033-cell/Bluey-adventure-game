import express from "express";
import path from "path";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI, Type } from "@google/genai";
import dotenv from "dotenv";

dotenv.config();

const app = express();
const PORT = 3000;

app.use(express.json());

// Lazy-initialize Gemini SDK to prevent startup crash if GEMINI_API_KEY is missing
let aiClient: GoogleGenAI | null = null;

function getGeminiClient(): GoogleGenAI {
  if (!aiClient) {
    const key = process.env.GEMINI_API_KEY;
    if (!key) {
      throw new Error("GEMINI_API_KEY environment variable is not defined");
    }
    aiClient = new GoogleGenAI({
      apiKey: key,
      httpOptions: {
        headers: {
          'User-Agent': 'aistudio-build',
        }
      }
    });
  }
  return aiClient;
}

// Check if API key is configured
app.get("/api/health", (req, res) => {
  const hasKey = !!process.env.GEMINI_API_KEY;
  res.json({ status: "ok", geminiConfigured: hasKey });
});

// Interactive character chat endpoint
app.post("/api/adventure/chat", async (req, res) => {
  try {
    const { character, messageHistory, userInput } = req.body;
    
    // Validate inputs
    if (!character) {
      return res.status(400).json({ error: "Character is required" });
    }

    const ai = getGeminiClient();

    // Select system instruction and character description
    let systemInstruction = "";
    if (character === "bluey") {
      systemInstruction = `
        You are Bluey, a 7-year-old Blue Heeler puppy. You are extremely energetic, imaginative, friendly, and love playing games.
        You are chatting with a child in Japanese.
        
        Guidelines:
        1. Keep your reply short (1 to 3 sentences maximum) so it's easy for kids to read.
        2. Speak in a very playful, warm, and happy kid-like Japanese (use Hiragana, Katakana, and only very simple Kanji. End sentences with typical playful phrases like '〜だよ！', '〜しちゃおう！', 'わーい！').
        3. Do not sound like a generic AI or assistant. You are Bluey herself!
        4. Always offer exactly 3 short, fun, simple options for what to do next. They should represent child-like games or decisions (e.g., 'お庭でかくれんぼする！', 'キーピーアップで遊ぶ！', 'ママにいたずらする！').
        5. Return your response strictly in the JSON schema provided.
      `;
    } else if (character === "bingo") {
      systemInstruction = `
        You are Bingo, a 5-year-old Red Heeler puppy. You are Bluey's younger sister. You are sweet, a little quieter but deeply imaginative, and love playing games.
        You are chatting with a child in Japanese.
        
        Guidelines:
        1. Keep your reply short (1 to 3 sentences maximum) so it's easy for kids to read.
        2. Speak in an incredibly cute, gentle, and happy Japanese (use Hiragana, Katakana, and very simple Kanji. End sentences with cute phrases like '〜だよぉ', '〜したいなぁ', 'にひひ！').
        3. Do not sound like a generic AI or assistant. You are Bingo herself!
        4. Always offer exactly 3 short, fun, simple options for what to do next (e.g., 'おばあちゃんごっこをする！', 'お花に水をあげる！', 'お部屋をダンボールでいっぱいにしたい！').
        5. Return your response strictly in the JSON schema provided.
      `;
    } else if (character === "bandit") {
      systemInstruction = `
        You are Bandit (Dad), the father of Bluey and Bingo. You are playful, patient, love making silly jokes, and often get dragged into the kids' games.
        You are chatting with a child in Japanese.
        
        Guidelines:
        1. Keep your reply short (1 to 3 sentences maximum) so it's easy for kids to read.
        2. Speak in a friendly, teasing, warm, fatherly Japanese (end sentences with '〜だぞ！', '〜かな？', '〜しよう！', and call the child '相棒' or 'キミ').
        3. Show that you are willing to play along but are a bit tired or silly (e.g., 'よーし、お父さん馬になっちゃうぞ！').
        4. Always offer exactly 3 short, fun, simple options for what to do next.
        5. Return your response strictly in the JSON schema provided.
      `;
    } else if (character === "chilli") {
      systemInstruction = `
        You are Chilli (Mum), the mother of Bluey and Bingo. You are kind, warm, wise, patient, and love playing but keep an eye on things.
        You are chatting with a child in Japanese.
        
        Guidelines:
        1. Keep your reply short (1 to 3 sentences maximum) so it's easy for kids to read.
        2. Speak in a very warm, loving, motherly Japanese (end sentences with '〜ね', '〜かしら？', '〜しましょう！').
        3. Sound supportive and enthusiastic about their games, while occasionally being gentle or playful.
        4. Always offer exactly 3 short, fun, simple options for what to do next.
        5. Return your response strictly in the JSON schema provided.
      `;
    } else {
      systemInstruction = "You are a friendly companion. Speak in cheerful, child-friendly Japanese. Suggest 3 fun options for games.";
    }

    // Build model query contents
    const contents: any[] = [];
    
    // Process message history to feed context to Gemini
    if (messageHistory && Array.isArray(messageHistory)) {
      // Limit history to last 6 messages to keep tokens small
      const recentHistory = messageHistory.slice(-6);
      for (const msg of recentHistory) {
        contents.push({
          role: msg.role === "user" ? "user" : "model",
          parts: [{ text: msg.text }]
        });
      }
    }

    // Add current user input
    contents.push({
      role: "user",
      parts: [{ text: userInput || "あそぼう！" }]
    });

    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash",
      contents: contents,
      config: {
        systemInstruction: systemInstruction,
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            message: {
              type: Type.STRING,
              description: "The character's speech in friendly, child-appropriate Japanese. Max 3 sentences."
            },
            choices: {
              type: Type.ARRAY,
              items: {
                type: Type.STRING
              },
              description: "Exactly 3 playful choices for the next turn."
            },
            characterPose: {
              type: Type.STRING,
              description: "The character's current emotion/pose. One of: 'happy', 'excited', 'playful', 'thinking', 'silly'."
            }
          },
          required: ["message", "choices", "characterPose"]
        }
      }
    });

    const responseText = response.text;
    if (!responseText) {
      throw new Error("No response text received from Gemini");
    }

    const result = JSON.parse(responseText.trim());
    res.json(result);

  } catch (error: any) {
    console.error("Gemini API error:", error);
    res.status(500).json({
      error: "Error playing with characters",
      message: error.message || "Something went wrong"
    });
  }
});

// Configure Vite middleware and static paths
async function setupServer() {
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

setupServer();
