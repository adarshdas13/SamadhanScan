import { DetectedLanguage } from '../services/languageDetector';

export type CivicCategory = 
  | 'Roads & Infrastructure'
  | 'Water Supply'
  | 'Sewage & Open Drains'
  | 'Garbage & Sanitation'
  | 'Electricity & Streetlights'
  | 'Stray Animals & Cattle'
  | 'Parks, Trees & Horticulture'
  | 'Public Health & Mosquito Fogging'
  | 'Encroachment & Footpath Obstruction'
  | 'General Municipal Grievance';

export type SeverityUrgency = 'High' | 'Medium' | 'Low';

export type LanguageCode = string;

export interface LocationData {
  latitude: number;
  longitude: number;
  neighborhood: string;
  city: string;
  state: string;
  accuracyMeters?: number;
  formattedAddress: string;
  source: 'gps' | 'reverse-geocode' | 'manual';
}

export interface ExtractionResult {
  category: CivicCategory;
  categoryConfidence: number;
  urgency: SeverityUrgency;
  urgencyReason: string;
  neighborhood: string;
  landmark?: string;
  detectedDialect: LanguageCode;
  detectedLanguageInfo?: DetectedLanguage;
  isAmbiguous: boolean;
  clarificationQuestion?: string;
  noiseDetected: boolean;
  noiseConfidence: number;
  rawTranscript: string;
  specificIssueTitle: string;
  englishSummary: string;
  departmentAssigned: string;
  suggestedTtsConfirmation: string;
  extractedKeywords: string[];
  audioNoteUrl?: string | null;
  photoUrl?: string | null;
}

export interface Ticket {
  id: string;
  trackingId: string;
  createdAt: string;
  status: 'Registered' | 'Assigned' | 'Dispatched' | 'Resolved';
  category: CivicCategory;
  specificIssueTitle: string;
  urgency: SeverityUrgency;
  urgencyReason: string;
  location: LocationData;
  rawTranscript: string;
  englishSummary: string;
  departmentAssigned: string;
  ttsConfirmation: string;
  detectedDialect: LanguageCode;
  detectedLanguageInfo?: DetectedLanguage;
  wardNumber: string;
  officerInCharge: string;
  estimatedResolutionHours: number;
  slaDeadlineISO?: string;
  citizenPhone?: string;
  audioNoteUrl?: string | null;
  photoUrl?: string | null;
  isOfflinePending?: boolean;
}

export interface VoicePresetScenario {
  id: string;
  title: string;
  dialectLabel: string;
  language: LanguageCode;
  audioDurationSec: number;
  transcript: string;
  category: CivicCategory;
  urgency: SeverityUrgency;
  neighborhood: string;
  department: string;
  isNoiseScenario?: boolean;
  isAmbiguousScenario?: boolean;
}
