import { GoogleGenAI } from "@google/genai";

const ai = new GoogleGenAI({
  apiKey: process.env.GOOGLE_GEN_AI_API_KEY!,
});

export const generateVector = async (text: string) => {
  try {
    const response = await ai.models.embedContent({
      model: "gemini-embedding-2",
      contents: text,
      config: { outputDimensionality: 768 },
    });
    const embeddings = response.embeddings?.[0]?.values;
    if (!embeddings) {
      throw new Error("Failed to generate product embedding");
    }
    return embeddings;
  } catch (error) {
    if (error instanceof Error) {
      throw error;
    }
    throw new Error("Something went wrong while generating embedding");
  }
};

export const generateText = async (prompt: string) => {
  try {
    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash-lite",
      contents: prompt,
    });
    return response.text;
  } catch (error) {
    if (error instanceof Error) {
      throw error;
    }
    throw new Error("Something went wrong while generating embedding");
  }
};
