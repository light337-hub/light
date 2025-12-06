import { GoogleGenAI, Type } from "@google/genai";
import { AnalysisResult } from "../types";

// Helper to extract mime type and base64 data from Data URI
const getBase64Details = (base64String: string) => {
  // Regex to capture mime type and the base64 data
  const match = base64String.match(/^data:([a-zA-Z0-9]+\/[a-zA-Z0-9-.+]+);base64,(.+)$/);
  
  if (match) {
    return {
      mimeType: match[1],
      data: match[2]
    };
  }
  
  // Fallback for raw base64 (assuming jpeg) or if format doesn't match
  return {
    mimeType: 'image/jpeg', 
    data: base64String.replace(/^data:image\/[a-z]+;base64,/, "") // strip prefix if regex failed but it's there
  };
};

// Initialize GenAI
const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

export const generateTimeTravelImage = async (
  originalImageBase64: string,
  prompt: string
): Promise<string> => {
  try {
    const { mimeType, data } = getBase64Details(originalImageBase64);

    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash-image',
      contents: {
        parts: [
          {
            inlineData: {
              data: data,
              mimeType: mimeType, 
            },
          },
          {
            text: `${prompt} Maintain the identity of the person in the image strictly. High quality, photorealistic.`,
          },
        ],
      },
    });

    // Extract image from response
    for (const part of response.candidates?.[0]?.content?.parts || []) {
        if (part.inlineData) {
            return `data:image/png;base64,${part.inlineData.data}`;
        }
    }
    
    throw new Error("No image generated.");
  } catch (error) {
    console.error("Error generating time travel image:", error);
    throw error;
  }
};

export const editImageWithText = async (
  imageBase64: string,
  editInstruction: string
): Promise<string> => {
  try {
    const { mimeType, data } = getBase64Details(imageBase64);

    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash-image',
      contents: {
        parts: [
            {
                inlineData: {
                  data: data,
                  mimeType: mimeType,
                },
              },
          {
            text: `Edit this image: ${editInstruction}.`,
          },
        ],
      },
    });

     // Extract image from response
     for (const part of response.candidates?.[0]?.content?.parts || []) {
        if (part.inlineData) {
            return `data:image/png;base64,${part.inlineData.data}`;
        }
    }
    throw new Error("No edited image generated.");

  } catch (error) {
    console.error("Error editing image:", error);
    throw error;
  }
};

export const analyzeImage = async (imageBase64: string): Promise<AnalysisResult> => {
    try {
        const { mimeType, data } = getBase64Details(imageBase64);
        
        const response = await ai.models.generateContent({
            model: 'gemini-3-pro-preview',
            contents: {
                parts: [
                    {
                        inlineData: {
                            data: data,
                            mimeType: mimeType
                        }
                    },
                    {
                        text: "Analyze this image in detail. Describe the scene, the clothing, the era it resembles, and any interesting artifacts present."
                    }
                ]
            },
            config: {
                responseMimeType: 'application/json',
                responseSchema: {
                    type: Type.OBJECT,
                    properties: {
                        description: { type: Type.STRING, description: "A detailed visual description of the scene." },
                        historicalContext: { type: Type.STRING, description: "An analysis of the historical era, fashion, or setting depicted." }
                    },
                    required: ["description", "historicalContext"]
                }
            }
        });

        const jsonText = response.text || "{}";
        return JSON.parse(jsonText) as AnalysisResult;

    } catch (error) {
        console.error("Error analyzing image:", error);
        throw error;
    }
}
