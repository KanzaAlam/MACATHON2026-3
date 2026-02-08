import { GoogleGenAI, Type } from "@google/genai";
import { ClothingItem, UserProfile } from "../types";

// --- ENV SETUP (Vite-safe) ---
const apiKey = import.meta.env.VITE_GOOGLE_API_KEY;

if (!apiKey) {
  throw new Error("Missing VITE_GOOGLE_API_KEY in environment variables");
}

const ai = new GoogleGenAI({ apiKey });

// --- ANALYZE WARDROBE ITEM ---
export const analyzeWardrobeItem = async (
  item: ClothingItem,
  profile: UserProfile
) => {
  const isNeglected = item.wearCount < 2;

  const prompt = `
Context: You are the "EcoStyle Warden", a cool, slightly blunt AI fashion assistant.

User Profile:
- Styles: ${profile.preferredStyles.join(", ")}
- Colors: ${profile.preferredColors.join(", ")}

Item:
- Name: ${item.name}
- Category: ${item.category}
- Color: ${item.color}

Usage Data:
- Worn ${item.wearCount} times
- ${item.lastWorn ? `Last worn on ${item.lastWorn}` : "Never worn since added"}

Task:
${
  isNeglected
    ? "The user isn't wearing this. Give a blunt 'bro' style reason why."
    : "Predict future usage."
}

If neglected, reasoning example:
"Likely avoided because it feels too formal and is annoying to style."
`;

  const response = await ai.models.generateContent({
    model: "gemini-3-flash-preview",
    contents: prompt,
    config: {
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          predictedFrequency: { type: Type.STRING },
          reason: {
            type: Type.STRING,
            description:
              "Blunt, bro-style reasoning for why it's ignored or why it's solid"
          }
        },
        required: ["predictedFrequency", "reason"]
      }
    }
  });

  return JSON.parse(response.text || "{}");
};

// --- UPCYCLING GUIDE ---
export const getUpcyclingGuide = async (
  item: ClothingItem,
  profile: UserProfile
) => {
  const prompt = `
Transform this piece of clothing into something the user will actually wear.

Item:
- ${item.name} (${item.category})

Target Aesthetic:
- ${profile.preferredStyles.join(" and ")}

Provide a clear, step-by-step DIY guide.
`;

  const response = await ai.models.generateContent({
    model: "gemini-3-flash-preview",
    contents: prompt,
    config: {
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          title: { type: Type.STRING },
          difficulty: { type: Type.STRING },
          steps: {
            type: Type.ARRAY,
            items: { type: Type.STRING }
          }
        },
        required: ["title", "difficulty", "steps"]
      }
    }
  });

  return JSON.parse(response.text || "{}");
};

// --- SHOPPING ADVICE ---
export const getShoppingAdvice = async (
  newItemName: string,
  wardrobe: ClothingItem[],
  profile: UserProfile
) => {
  const prompt = `
User wants to buy: "${newItemName}"

Current Closet:
- ${wardrobe.map((i) => i.name).join(", ")}

Style Preferences:
- ${profile.preferredStyles.join(", ")}

Task:
Give a Wearability Score (1–100) estimating how likely this item is to be worn
vs becoming closet waste.
`;

  const response = await ai.models.generateContent({
    model: "gemini-3-flash-preview",
    contents: prompt,
    config: {
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          score: { type: Type.NUMBER },
          verdict: { type: Type.STRING },
          reasoning: { type: Type.STRING }
        },
        required: ["score", "verdict", "reasoning"]
      }
    }
  });

  return JSON.parse(response.text || "{}");
};
