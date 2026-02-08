
import { GoogleGenAI, Type } from "@google/genai";
import { ClothingItem, UserProfile } from "../types";

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

export const analyzeWardrobeItem = async (item: ClothingItem, profile: UserProfile) => {
  const isNeglected = item.wearCount < 2;
  const prompt = `
    Context: You are the 'EcoStyle Warden', a cool, slightly blunt AI fashion assistant.
    User Profile: Styles (${profile.preferredStyles.join(', ')}), Colors (${profile.preferredColors.join(', ')}).
    Item: ${item.name} (${item.category}, color: ${item.color}).
    Usage Data: Worn ${item.wearCount} times. ${item.lastWorn ? `Last worn on ${item.lastWorn}` : 'Never worn since added.'}
    
    Task: ${isNeglected ? "The user isn't wearing this. Give a blunt 'bro' style reason why." : "Predict future usage."}
    If neglected, reasoning should be like: "Likely avoided because it's perceived as too formal and hard to pair."
  `;

  const response = await ai.models.generateContent({
    model: 'gemini-3-flash-preview',
    contents: prompt,
    config: {
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          predictedFrequency: { type: Type.STRING },
          reason: { type: Type.STRING, description: "The 'bro' reasoning for why it's ignored or why it's great." }
        },
        required: ["predictedFrequency", "reason"]
      }
    }
  });

  return JSON.parse(response.text);
};

export const getUpcyclingGuide = async (item: ClothingItem, profile: UserProfile) => {
  const prompt = `
    Transform this piece of clothing!
    Item: ${item.name} (${item.category}).
    Goal: Align with ${profile.preferredStyles.join(' and ')} aesthetics.
    Provide a step-by-step DIY guide.
  `;

  const response = await ai.models.generateContent({
    model: 'gemini-3-flash-preview',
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

  return JSON.parse(response.text);
};

export const getShoppingAdvice = async (newItemName: string, wardrobe: ClothingItem[], profile: UserProfile) => {
  const prompt = `
    User wants to buy: "${newItemName}".
    Current closet: ${wardrobe.map(i => i.name).join(', ')}.
    Style: ${profile.preferredStyles.join(', ')}.
    Give a Wearability Score (1-100) based on how likely they are to actually wear it vs it becoming waste.
  `;

  const response = await ai.models.generateContent({
    model: 'gemini-3-flash-preview',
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

  return JSON.parse(response.text);
};
