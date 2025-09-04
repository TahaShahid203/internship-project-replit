import { GoogleGenAI } from "@google/genai";

const ai = new GoogleGenAI({ 
  apiKey: process.env.GEMINI_API_KEY || process.env.GOOGLE_API_KEY || "AIzaSyDUbV34I6aIa_3LtZ_LbEsmY1ly9iaJA7M" 
});

export interface ProcessingInstruction {
  type: 'replace' | 'highlight' | 'modify_heading';
  target: string;
  replacement?: string;
  location?: string;
}

export interface ProcessingResult {
  instructions: ProcessingInstruction[];
  humanizedText?: Record<string, string>;
}

export async function parseEditingInstructions(prompt: string): Promise<ProcessingResult> {
  try {
    const systemPrompt = `You are an expert PDF editing assistant. Analyze the user's editing instructions and extract specific editing operations.

Return a JSON response with the following structure:
{
  "instructions": [
    {
      "type": "replace" | "highlight" | "modify_heading",
      "target": "exact text to find",
      "replacement": "new text (only for replace/modify_heading)",
      "location": "optional location hint like 'paragraph 2', 'conclusion', etc."
    }
  ]
}

Types:
- "replace": Change specific text to new text
- "highlight": Add yellow highlighting to text
- "modify_heading": Change heading text

Be precise about the target text to find. Extract multiple operations if mentioned.`;

    const response = await ai.models.generateContent({
      model: "gemini-2.5-pro",
      config: {
        systemInstruction: systemPrompt,
        responseMimeType: "application/json",
        responseSchema: {
          type: "object",
          properties: {
            instructions: {
              type: "array",
              items: {
                type: "object",
                properties: {
                  type: { type: "string", enum: ["replace", "highlight", "modify_heading"] },
                  target: { type: "string" },
                  replacement: { type: "string" },
                  location: { type: "string" }
                },
                required: ["type", "target"]
              }
            }
          },
          required: ["instructions"]
        },
      },
      contents: prompt,
    });

    const rawJson = response.text;
    if (!rawJson) {
      throw new Error("Empty response from Gemini API");
    }

    const result: ProcessingResult = JSON.parse(rawJson);
    return result;
  } catch (error) {
    console.error("Error parsing editing instructions:", error);
    throw new Error(`Failed to parse editing instructions: ${error}`);
  }
}

export async function humanizeText(text: string): Promise<string> {
  try {
    const systemPrompt = `You are a text humanization expert. Rewrite the given text to make it sound more natural and human-written while preserving the original meaning and key information. 

Guidelines:
- Vary sentence structure and length
- Use more natural transitions
- Add subtle imperfections that humans naturally include
- Maintain the original tone and formality level
- Keep all factual information intact
- Make it undetectable by AI detection tools

Return only the humanized text, nothing else.`;

    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash",
      config: {
        systemInstruction: systemPrompt,
      },
      contents: text,
    });

    return response.text || text;
  } catch (error) {
    console.error("Error humanizing text:", error);
    return text; // Return original text if humanization fails
  }
}

export async function generateReplacementText(originalText: string, intent: string): Promise<string> {
  try {
    const systemPrompt = `You are a professional editor. Generate replacement text based on the user's intent. 

Guidelines:
- Maintain the same general meaning and context
- Match the formality level of the original
- Keep it concise and clear
- Make it sound natural and human-written
- Preserve any technical terms or specific information

Original text: "${originalText}"
Intent: "${intent}"

Return only the replacement text, nothing else.`;

    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash",
      config: {
        systemInstruction: systemPrompt,
      },
      contents: `Generate replacement text for: "${originalText}" with intent: "${intent}"`,
    });

    return response.text || originalText;
  } catch (error) {
    console.error("Error generating replacement text:", error);
    return originalText; // Return original text if generation fails
  }
}
