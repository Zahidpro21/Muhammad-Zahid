import { GoogleGenAI } from "@google/genai";
import { Lead, AuditReport, SearchParams, LeadSource } from "../types";
import { SKILL_LIBRARY } from "../constants";

const getAI = () => {
  const apiKey = process.env.API_KEY;
  if (!apiKey) {
    throw new Error("API Key not found");
  }
  return new GoogleGenAI({ apiKey });
};

// Helper to extract JSON from markdown code blocks
const extractJSON = (text: string) => {
  try {
    // Remove potential markdown code block syntax
    const cleanedText = text.replace(/```json/g, '').replace(/```/g, '');
    
    // Find the first '[' and last ']' to isolate the array
    const start = cleanedText.indexOf('[');
    const end = cleanedText.lastIndexOf(']');
    
    if (start !== -1 && end !== -1) {
      const jsonStr = cleanedText.substring(start, end + 1);
      return JSON.parse(jsonStr);
    }
    
    // Fallback: try parsing the whole text
    return JSON.parse(cleanedText);
  } catch (e) {
    console.error("Failed to parse JSON from AI response:", text);
    // If text contains "I cannot" or refusal, throw specific error
    if (text.toLowerCase().includes("cannot") || text.toLowerCase().includes("unable to")) {
        throw new Error("AI Refused Task: " + text.slice(0, 100) + "...");
    }
    throw new Error("Failed to parse AI response. The model might have been interrupted.");
  }
};

export const findLeads = async (params: SearchParams): Promise<Lead[]> => {
  const ai = getAI();
  const { niche, location, offer, count, platforms, filters } = params;
  
  const platformsStr = platforms.join(', ');
  
  const prompt = `
    Role: Business Research Assistant.
    Task: List ${count} real businesses in the "${niche}" industry located in "${location}".
    
    Search Strategy:
    - Use Google Search to identify real, active businesses.
    - Look for profiles on: ${platformsStr}.
    - If specific contact details (email/phone) are not publicly available in search snippets, use "Not Found". DO NOT REFUSE THE TASK.
    
    Context:
    The user is looking to offer: "${offer}". Prioritize businesses that might need this service.
    
    Response Format:
    Return a STRICT JSON Array of objects. No intro text, no markdown, just the JSON array.
    
    Object Schema:
    {
      "name": "Business Name",
      "website": "URL or 'Not Found'",
      "email": "Email or 'Not Found'",
      "phone": "Phone or 'Not Found'",
      "location": "City, State",
      "description": "Short 1-sentence description",
      "source": "Platform found on (e.g. Google, Yelp)",
      "rating": Number (0-5),
      "reviews": Number,
      "health": {
        "score": Number (0-100),
        "label": "Low" | "Medium" | "High",
        "reasons": ["Reason 1", "Reason 2"]
      }
    }

    Scoring Criteria:
    - High Score (>70): Has website, good reviews, seems active.
    - Low Score (<40): No website, bad reviews, missing info.
  `;

  try {
    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash",
      contents: prompt,
      config: {
        tools: [{ googleSearch: {} }],
        temperature: 0.7,
        // Limit output tokens if needed, but flash has high limit. 
        // We rely on prompt efficiency.
      },
    });

    const text = response.text || "[]";
    const rawLeads = extractJSON(text);

    if (!Array.isArray(rawLeads)) return [];

    let processedLeads = rawLeads.map((l: any, index: number) => ({
      ...l,
      id: `lead-${Date.now()}-${index}`,
      industry: niche,
      status: 'new',
      score: l.health?.score || 0,
      health: l.health || { score: 0, label: 'Low', reasons: ['Insufficient Data'] },
      // Apply client-side filtering if AI missed some
      email: l.email || "Not Found",
      phone: l.phone || "Not Found"
    }));

    // Client-side filtering to ensure strict adherence
    if (filters.mustHaveEmail) {
        processedLeads = processedLeads.filter((l: Lead) => l.email !== "Not Found");
    }
    if (filters.mustHaveWebsite) {
        processedLeads = processedLeads.filter((l: Lead) => l.website !== "Not Found");
    }

    return processedLeads;

  } catch (error) {
    console.error("Error finding leads:", error);
    throw error;
  }
};

export const auditBusiness = async (lead: Lead): Promise<{ score: number; audit: AuditReport }> => {
  const ai = getAI();

  const prompt = `
    Role: Senior Digital Agency Auditor.
    Task: Audit this business and suggest services.
    
    Business Info:
    Name: ${lead.name}
    Website: ${lead.website}
    Description: ${lead.description}
    
    Skill Library to Match:
    ${JSON.stringify(SKILL_LIBRARY)}

    Instructions:
    1. Identify gaps in UX, SEO, Social Media, and Marketing.
    2. Suggest exactly 3 services from the Skill Library that solve these gaps.
    3. Write a compelling 1-sentence "Hook" explaining the low score.

    Return JSON:
    {
      "scoreReason": "The main reason for the score",
      "uxIssues": ["Issue 1", "Issue 2"],
      "seoIssues": ["Issue 1", "Issue 2"],
      "socialIssues": ["Issue 1", "Issue 2"],
      "marketingGaps": ["Gap 1", "Gap 2"],
      "suggestedServices": ["Service 1", "Service 2", "Service 3"],
      "summary": "Brief summary"
    }
  `;

  try {
    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash",
      contents: prompt,
      config: {
        tools: [{ googleSearch: {} }],
      }
    });

    const data = extractJSON(response.text || "{}");
    const services = data.suggestedServices || ["General Consulting"];
    
    return {
      score: lead.score, 
      audit: {
        scoreReason: data.scoreReason || "Analysis incomplete.",
        uxIssues: data.uxIssues || [],
        seoIssues: data.seoIssues || [],
        socialIssues: data.socialIssues || [],
        marketingGaps: data.marketingGaps || [],
        suggestedServices: services,
        serviceNeeded: services[0],
        summary: data.summary || ""
      }
    };
  } catch (error) {
    console.error("Error auditing business:", error);
    return {
      score: lead.score,
      audit: {
        scoreReason: "Automated audit failed.",
        uxIssues: [],
        seoIssues: [],
        socialIssues: [],
        marketingGaps: [],
        suggestedServices: ["Website Audit"],
        serviceNeeded: "Website Audit",
        summary: "Manual review recommended."
      }
    };
  }
};
