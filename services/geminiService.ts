import { GoogleGenAI, Type } from "@google/genai";
import { SensorData, AiReport, LocationAnalysis } from "../types";

// Initialize Gemini Client
const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

/**
 * Uses Gemini Flash (Text) to analyze bio-sensor data and predict regeneration trends.
 */
export const analyzeRegeneration = async (data: SensorData): Promise<AiReport> => {
  try {
    const prompt = `
      Act as an advanced ecological AI. Analyze the following bio-sensor data from a restoration site at location "${data.location}":
      Temperature: ${data.temperature}°C
      Humidity: ${data.humidity}%
      Soil pH: ${data.soilPh}
      CO2 Level: ${data.co2Level} ppm
      Biodiversity Index: ${data.biodiversityIndex}/100

      Provide a structured JSON response containing:
      1. A short prediction text about the ecosystem's immediate future health.
      2. A list of 3 specific, high-tech restoration actions to take.
      3. A regeneration probability score (0-100) based on these parameters.
    `;

    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: prompt,
      config: {
        responseMimeType: 'application/json',
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            predictionText: { type: Type.STRING },
            suggestedActions: { 
              type: Type.ARRAY,
              items: { type: Type.STRING }
            },
            regenerationScore: { type: Type.NUMBER }
          }
        }
      }
    });

    const result = JSON.parse(response.text || '{}');
    return result as AiReport;

  } catch (error) {
    console.error("Error analyzing regeneration:", error);
    return {
      predictionText: "Unable to connect to Nexus AI for prediction.",
      suggestedActions: ["Check sensor calibration", "Manual site inspection required"],
      regenerationScore: 0
    };
  }
};

/**
 * Analyzes a specific city or region to provide restoration context.
 */
export const analyzeLocationContext = async (locationName: string): Promise<LocationAnalysis> => {
  try {
    const prompt = `
      Analyze the ecological profile of: ${locationName}.
      Provide a JSON response with:
      1. 'region': The name of the region.
      2. 'challenges': 3 major environmental challenges specific to this area (e.g. pollution, drought, invasive species).
      3. 'nativeSpecies': 3 key native species to reintroduce.
      4. 'strategy': A 1-sentence high-tech restoration strategy for this location.
    `;

    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: prompt,
      config: {
        responseMimeType: 'application/json',
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            region: { type: Type.STRING },
            challenges: { type: Type.ARRAY, items: { type: Type.STRING } },
            nativeSpecies: { type: Type.ARRAY, items: { type: Type.STRING } },
            strategy: { type: Type.STRING }
          }
        }
      }
    });

    return JSON.parse(response.text || '{}') as LocationAnalysis;
  } catch (error) {
    console.error("Error analyzing location:", error);
    return {
      region: locationName,
      challenges: ["Data Unavailable"],
      nativeSpecies: ["Unknown"],
      strategy: "Manual assessment required."
    };
  }
};

/**
 * Uses "Nano Banana" (gemini-2.5-flash-image) to generate a visual representation 
 * of the ecosystem's future state based on current data.
 */
export const generateFutureVision = async (data: SensorData): Promise<string | null> => {
  try {
    const prompt = `
      Photorealistic, futuristic nature photography. 
      Visualizing a micro-restoration site at ${data.location}.
      Based on these parameters:
      The soil is ${data.soilPh < 6 ? 'acidic and mossy' : data.soilPh > 7.5 ? 'dry and alkaline' : 'rich and dark'}.
      The air is ${data.humidity > 60 ? 'misty and humid' : 'clear and crisp'}.
      Biodiversity is ${data.biodiversityIndex > 70 ? 'blooming with diverse flowers and insects' : 'struggling, with sparse vegetation'}.
      Include small autonomous robotic units tending to the plants. 
      Cinematic lighting, high detail, 8k resolution.
    `;

    // Using the specific model alias requested for image generation
    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash-image', // "Nano Banana" equivalent for image generation tasks
      contents: prompt,
    });

    // Iterate through parts to find the image
    for (const part of response.candidates?.[0]?.content?.parts || []) {
      if (part.inlineData) {
        return `data:image/png;base64,${part.inlineData.data}`;
      }
    }
    return null;

  } catch (error) {
    console.error("Error generating vision:", error);
    return null;
  }
};

/**
 * Uses Gemini Flash to suggest personalized eco-habits.
 */
export const getAiHabitSuggestions = async (currentScore: number): Promise<string[]> => {
  try {
    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: `
        The user has an EcoScore of ${currentScore}/100.
        Suggest 3 unique, innovative, and daily actionable habits to improve this score. 
        Keep them short and punchy. Return as a JSON array of strings.
      `,
      config: {
        responseMimeType: 'application/json',
         responseSchema: {
          type: Type.ARRAY,
          items: { type: Type.STRING }
        }
      }
    });
    return JSON.parse(response.text || '[]');
  } catch (error) {
    return ["Reduce single-use plastics", "Walk or cycle for short trips", "Plant a native species in your garden"];
  }
};