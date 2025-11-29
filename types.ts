export type LeadSource = 
  | 'Google Business'
  | 'Yelp'
  | 'Facebook'
  | 'Instagram'
  | 'LinkedIn'
  | 'Yellow Pages'
  | 'Trustpilot'
  | 'Foursquare'
  | 'Bing Places';

export interface LeadFilter {
  mustHaveEmail: boolean;
  mustHavePhone: boolean;
  mustHaveWebsite: boolean;
  mustHaveSocial: boolean;
  minRating: number;
  minReviews: number;
  useAIQualifier: boolean;
}

export interface LeadHealth {
  score: number;
  label: 'Low' | 'Medium' | 'High';
  reasons: string[];
}

export interface EmailDraft {
  subject: string;
  body: string;
}

export interface Lead {
  id: string;
  name: string;
  website: string;
  email?: string;
  phone?: string;
  location: string;
  description: string;
  industry: string;
  source: LeadSource;
  rating?: number;
  reviews?: number;
  status: 'new' | 'audited' | 'contacted' | 'qualified' | 'disqualified';
  score: number; // Digital maturity score
  health: LeadHealth; // New AI Health Score
  audit?: AuditReport;
  emails?: EmailSequence;
  selectedForOutreach?: boolean;
}

export interface AuditReport {
  scoreReason: string;
  uxIssues: string[];
  seoIssues: string[];
  socialIssues: string[];
  marketingGaps: string[];
  serviceNeeded: string;
  suggestedServices: string[];
  summary: string;
}

export interface EmailSequence {
  coldEmail: EmailDraft;
  followUp1: EmailDraft;
  followUp2: EmailDraft;
  breakupEmail: EmailDraft;
}

export interface SearchParams {
  niche: string;
  location: string;
  offer: string;
  count: number;
  platforms: LeadSource[];
  filters: LeadFilter;
}

export interface OutreachCampaign {
  id: string;
  name: string;
  leads: string[]; // Lead IDs
  status: 'Draft' | 'Scheduled' | 'Completed';
  createdAt: Date;
}