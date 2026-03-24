import { GoogleGenAI, Type } from "@google/genai";
import { SEOResult, Tone, Optimization, ThumbnailAnalysis } from "./types";

const apiKey = process.env.GEMINI_API_KEY;
if (!apiKey) {
  console.warn("GEMINI_API_KEY is not defined. AI features will not work.");
}
const ai = new GoogleGenAI({ apiKey: apiKey || 'dummy-key' });

export async function analyzeThumbnail(imageBase64: string, mimeType: string): Promise<ThumbnailAnalysis> {
  const model = "gemini-3-flash-preview";
  
  const prompt = `Analyze this YouTube thumbnail image. 
  Provide feedback on:
  1. Visual Clarity (Is the subject clear?)
  2. Text Readability (Is the text easy to read on small screens?)
  3. Emotional Hook (Does it evoke curiosity or emotion?)
  4. Color Contrast (Are the colors effective?)
  5. A score from 0 to 100.
  6. 3 actionable suggestions for improvement.
  7. A brief overall feedback.
  
  Return the result in strict JSON format.`;

  const response = await ai.models.generateContent({
    model,
    contents: [{
      parts: [
        { text: prompt },
        { inlineData: { data: imageBase64, mimeType } }
      ]
    }],
    config: {
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          score: { type: Type.INTEGER },
          visualClarity: { type: Type.STRING },
          textReadability: { type: Type.STRING },
          emotionalHook: { type: Type.STRING },
          colorContrast: { type: Type.STRING },
          suggestions: { type: Type.ARRAY, items: { type: Type.STRING } },
          overallFeedback: { type: Type.STRING }
        },
        required: ["score", "visualClarity", "textReadability", "emotionalHook", "colorContrast", "suggestions", "overallFeedback"]
      }
    }
  });

  return JSON.parse(response.text || "{}") as ThumbnailAnalysis;
}

export async function generateSEO(
  topic: string, 
  tone: Tone, 
  optimization: Optimization,
  primaryKeywords?: string,
  targetAudience?: string
): Promise<SEOResult> {
  const model = "gemini-3-flash-preview";
  
  const prompt = `Generate YouTube SEO content for a video about: "${topic}".
  Tone: ${tone}
  Optimization Strategy: ${optimization}
  ${primaryKeywords ? `Target Keywords to prioritize: ${primaryKeywords}` : ''}
  ${targetAudience ? `Target Audience: ${targetAudience}` : ''}
  
  Requirements:
  1. 5 catchy titles (optimized for click-through rate and keywords).
  2. 3 alternative title suggestions (different angles or styles).
  3. A detailed analysis for each of the 8 titles (5 main + 3 alternative).
  4. 15 relevant SEO tags (comma-separated).
  5. 10 trending hashtags.
  6. A detailed video description (approx 200-300 words) including a hook, overview, and call to action.
  
  Return the result in strict JSON format.`;

  const response = await ai.models.generateContent({
    model,
    contents: [{ parts: [{ text: prompt }] }],
    config: {
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          titles: { type: Type.ARRAY, items: { type: Type.STRING } },
          alternativeTitles: { type: Type.ARRAY, items: { type: Type.STRING } },
          titleAnalysis: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                title: { type: Type.STRING },
                score: { type: Type.INTEGER, description: "Score from 0 to 100" },
                ctrPotential: { type: Type.STRING, enum: ["High", "Medium", "Low"] },
                keywordDensity: { type: Type.STRING, enum: ["Optimal", "High", "Low"] },
                lengthFeedback: { type: Type.STRING, description: "Brief feedback on title length" }
              },
              required: ["title", "score", "ctrPotential", "keywordDensity", "lengthFeedback"]
            }
          },
          tags: { type: Type.ARRAY, items: { type: Type.STRING } },
          hashtags: { type: Type.ARRAY, items: { type: Type.STRING } },
          description: { type: Type.STRING }
        },
        required: ["titles", "alternativeTitles", "titleAnalysis", "tags", "hashtags", "description"]
      }
    }
  });

  return JSON.parse(response.text || "{}") as SEOResult;
}

export async function chatWithBot(message: string, history: { role: 'user' | 'model', content: string }[]) {
  const chat = ai.chats.create({
    model: "gemini-3-flash-preview",
    config: {
      systemInstruction: "You are TubeNexora, a YouTube SEO Expert Bot. Help users optimize their video titles, thumbnails, descriptions, and tags. Provide actionable advice on growing a YouTube channel, understanding the algorithm, and improving audience retention. Keep responses concise and helpful.",
    }
  });

  // Reconstruct history for the chat
  // Note: sendMessage only takes the message, but we can initialize with history if needed.
  // For simplicity in this implementation, we'll just send the current message.
  // In a more advanced version, we'd use the history.
  
  const response = await chat.sendMessage({ message });
  return response.text;
}
