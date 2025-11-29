import { GoogleGenAI } from "@google/genai";
import { Lead, EmailSequence, EmailDraft } from "../types";

const getAI = () => {
  const apiKey = process.env.API_KEY;
  if (!apiKey) {
    throw new Error("API Key not found");
  }
  return new GoogleGenAI({ apiKey });
};

const extractJSON = (text: string) => {
  try {
    const jsonMatch = text.match(/```json\n([\s\S]*?)\n```/) || text.match(/```([\s\S]*?)```/);
    if (jsonMatch && jsonMatch[1]) {
      return JSON.parse(jsonMatch[1]);
    }
    return JSON.parse(text);
  } catch (e) {
    console.error("Failed to parse JSON from AI response:", text);
    throw new Error("Failed to parse AI response");
  }
};

export const generateLeadEmails = async (lead: Lead, context: string = "Cold Outreach"): Promise<EmailSequence> => {
  const ai = getAI();

  const prompt = `
    You are an expert copywriter. Write a 4-email sequence for this lead.
    
    Lead Name: ${lead.name}
    Lead Industry: ${lead.industry}
    Key Issues: ${lead.audit?.uxIssues.join(', ') || "Online Presence"}
    Suggested Service: ${lead.audit?.serviceNeeded || "Digital Marketing"}
    Context: ${context}
    
    Rules:
    - Tone: Professional, persuasive, yet conversational.
    - Email 1: The Hook (Use the specific issues identified).
    - Email 2: The Value (24h follow up).
    - Email 3: The Case Study/Social Proof (48h follow up).
    - Email 4: The Breakup (Polite close).
    
    Return STRICT JSON structure:
    {
      "coldEmail": { "subject": "...", "body": "..." },
      "followUp1": { "subject": "...", "body": "..." },
      "followUp2": { "subject": "...", "body": "..." },
      "breakupEmail": { "subject": "...", "body": "..." }
    }
  `;

  try {
    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash",
      contents: prompt,
    });
    return extractJSON(response.text || "{}");
  } catch (error) {
    console.error("Error generating emails:", error);
    const errorDraft: EmailDraft = { subject: "Error", body: "Failed to generate email content." };
    return {
      coldEmail: errorDraft,
      followUp1: errorDraft,
      followUp2: errorDraft,
      breakupEmail: errorDraft
    };
  }
};