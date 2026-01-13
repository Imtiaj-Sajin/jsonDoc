import { GoogleGenAI } from "@google/genai";

const getClient = () => {
  const apiKey = process.env.API_KEY;
  if (!apiKey) {
    console.warn("API_KEY not found in environment variables");
    return null;
  }
  return new GoogleGenAI({ apiKey });
};

export const generateTextEnhancement = async (
  currentText: string,
  instruction: string
): Promise<string> => {
  const ai = getClient();
  if (!ai) return "Error: API Key missing.";

  try {
    const response = await ai.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: `Context: The user is writing a structured document.
      Current Text Block: "${currentText}"
      User Instruction: ${instruction}
      
      Return only the rewritten/generated text. Do not add markdown formatting unless requested. Keep it clean.`,
    });
    return response.text || "";
  } catch (error) {
    console.error("Gemini Generation Error:", error);
    return "Error generating content. Please check API configuration.";
  }
};

export const generateStructureSuggestion = async (
  fullTextContext: string
): Promise<string> => {
    const ai = getClient();
    if (!ai) return "";

    try {
        const response = await ai.models.generateContent({
            model: 'gemini-3-flash-preview',
            contents: `Analyze this text and suggest a JSON structure array of strings representing headings that should follow.
            Text: ${fullTextContext.substring(0, 2000)}...
            
            Return JSON array only: ["Heading 1", "Heading 2"]`
        });
        return response.text || "[]";
    } catch (e) {
        return "[]";
    }
}
