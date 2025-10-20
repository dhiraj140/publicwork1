
import { GoogleGenAI, Type } from "@google/genai";
import { Tender } from '../types';

// IMPORTANT: This API key is managed by the execution environment.
// Do not hardcode or manage it in the UI.
const API_KEY = process.env.API_KEY;

if (!API_KEY) {
  console.warn("API_KEY environment variable not set. AI features will be disabled.");
}

const ai = new GoogleGenAI({ apiKey: API_KEY! });

export const getAISearchResults = async (tenders: Tender[], query: string): Promise<Tender[]> => {
  if (!API_KEY) {
    console.error("Gemini API key is not configured.");
    // Fallback to simple text filtering if AI is not available
    return tenders.filter(t => 
      Object.values(t).some(val => 
        String(val).toLowerCase().includes(query.toLowerCase())
      )
    );
  }

  const prompt = `
    You are a powerful search filter for a list of civil work tenders.
    Analyze the user's natural language query and filter the provided JSON data accordingly.
    Return ONLY the filtered list of tenders as a valid JSON array. Do not include any other text or explanation.

    User Query: "${query}"

    Tender Data:
    ${JSON.stringify(tenders)}
  `;

  try {
    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash",
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.ARRAY,
          items: {
            type: Type.OBJECT,
            properties: {
              id: { type: Type.STRING },
              name: { type: Type.STRING },
              client: { type: Type.STRING },
              location: { type: Type.STRING },
              description: { type: Type.STRING },
              budget: { type: Type.NUMBER },
              startDate: { type: Type.STRING },
              endDate: { type: Type.STRING },
              status: { type: Type.STRING },
            }
          }
        }
      }
    });
    
    const text = response.text.trim();
    return JSON.parse(text);
  } catch (error) {
    console.error("Error with AI search:", error);
    // Fallback to simple filtering on error
    return tenders.filter(t => 
      Object.values(t).some(val => 
        String(val).toLowerCase().includes(query.toLowerCase())
      )
    );
  }
};

export const getAIDocumentSuggestions = async (tenderDescription: string, fileNames: string[]): Promise<string> => {
   if (!API_KEY) {
    return "AI analysis is currently unavailable.";
  }
  const prompt = `
    You are an AI assistant for a contractor submitting a tender bid. 
    Your role is to check if their uploaded documents seem complete based on the tender description.
    
    Tender Description: "${tenderDescription}"
    
    Uploaded Files: ${fileNames.join(', ')}

    Analyze the tender description and the list of uploaded files. 
    Provide a concise, friendly, and helpful checklist of potential missing documents or suggestions for improvement.
    Format your response as a simple markdown list. For example:
    * **Technical Proposal:** Looks like you've uploaded this. Great!
    * **Financial Bid:** I don't see a file with this name. Make sure it's included.
    * **Company Experience:** A document detailing past projects is usually required.
  `;

  try {
    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: prompt,
    });
    return response.text;
  } catch (error) {
    console.error("Error getting AI suggestions:", error);
    return "Sorry, I couldn't analyze your documents at the moment.";
  }
};
