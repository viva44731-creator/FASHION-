
import { GoogleGenAI, Type } from "@google/genai";
import { ClothingItem } from "../types";

const API_KEY = process.env.API_KEY || ''; 

// Helper to check if API Key is present to avoid crashing immediately (mocking fallback)
const hasKey = !!API_KEY;

const ai = hasKey ? new GoogleGenAI({ apiKey: API_KEY }) : null;

export interface AnalysisResult extends Partial<ClothingItem> {
    boundingBox?: number[]; // [ymin, xmin, ymax, xmax]
    boundary?: number[][]; // Array of [y, x] points
}

/**
 * Analyzes an image of clothing to extract metadata, bounding box, and segmentation polygon.
 */
export const analyzeClothingImage = async (base64Image: string): Promise<AnalysisResult> => {
  if (!ai) {
    // Fallback mock data if no API key is configured
    console.warn("Gemini API Key missing. Returning mock data.");
    return new Promise((resolve) => {
      setTimeout(() => {
        resolve({
          category: "Unidentified Item",
          color: "Mixed",
          tags: ["new-arrival"],
          type: "top",
          season: "All",
          boundingBox: [0.1, 0.1, 0.9, 0.9]
        });
      }, 1500);
    });
  }

  try {
    // Clean base64 string if it has data prefix
    const cleanBase64 = base64Image.replace(/^data:image\/(png|jpeg|jpg|webp);base64,/, "");

    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: {
        parts: [
          {
            inlineData: {
              mimeType: 'image/jpeg',
              data: cleanBase64
            }
          },
          {
            text: "Analyze this clothing item. Identify the 'type' (must be one of: top, bottom, full, shoes, outerwear, accessory), 'category' (e.g. T-Shirt, Skirt), 'color', 'season' (Summer, Winter, etc.), and 3 relevant descriptive 'tags'. Provide the 'boundingBox' [ymin, xmin, ymax, xmax]. IMPORTANT: Also provide a 'boundary' as a list of [y, x] coordinates (approx 20-30 points) outlining the item strictly for background removal."
          }
        ]
      },
      config: {
        responseMimeType: "application/json",
        responseSchema: {
            type: Type.OBJECT,
            properties: {
                type: { type: Type.STRING, enum: ["top", "bottom", "full", "shoes", "outerwear", "accessory"] },
                category: { type: Type.STRING },
                color: { type: Type.STRING },
                season: { type: Type.STRING },
                tags: { type: Type.ARRAY, items: { type: Type.STRING } },
                boundingBox: { 
                    type: Type.ARRAY, 
                    items: { type: Type.NUMBER },
                    description: "The 2D bounding box of the clothing item in [ymin, xmin, ymax, xmax] format, normalized to 0-1." 
                },
                boundary: {
                    type: Type.ARRAY,
                    items: { 
                        type: Type.ARRAY,
                        items: { type: Type.NUMBER }
                    },
                    description: "A list of [y, x] coordinates (normalized 0-1) forming the polygon outline of the item for cutting it out."
                }
            },
            required: ["type", "category", "color", "season", "tags", "boundingBox"]
        }
      }
    });

    if (response.text) {
        return JSON.parse(response.text);
    }
    throw new Error("Empty response from Gemini");
  } catch (error) {
    console.error("Gemini Analysis Failed:", error);
    return {
      category: "Unknown",
      color: "Unknown",
      tags: ["manual-review"],
      type: "accessory",
      boundingBox: [0, 0, 1, 1]
    };
  }
};

/**
 * Generates outfit advice based on selected items.
 */
export const getStylistAdvice = async (items: ClothingItem[], occasion: string = "casual"): Promise<string> => {
    if (!ai) return "Please configure your API Key to get AI stylist advice.";

    const inventoryDescription = items.map(i => `${i.color} ${i.category} (${i.type})`).join(", ");

    try {
        const response = await ai.models.generateContent({
            model: "gemini-2.5-flash",
            contents: `I have these clothes: ${inventoryDescription}. Suggest a cool outfit combination for a ${occasion} occasion. Keep it short and fashion-forward.`
        });
        return response.text || "No advice generated.";
    } catch (e) {
        console.error(e);
        return "Stylist is currently unavailable.";
    }
}
