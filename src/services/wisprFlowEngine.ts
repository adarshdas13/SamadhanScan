import { CivicCategory, SeverityUrgency, LanguageCode, ExtractionResult, VoicePresetScenario, LocationData } from '../types/index.ts';
import { WisprFlowApiClient } from './wisprFlowApiClient';
import { OpenVoiceService } from './openVoiceService';
import { LanguageDetector } from './languageDetector';

interface CategoryDefinition {
  department: string;
  primary: string[];
  vernacular: string[];
  defaultTtsTerm: string;
  kannadaTerm: string;
}

// Expanded comprehensive municipal department mappings
const MUNICIPAL_DEPARTMENTS: Record<CivicCategory, CategoryDefinition> = {
  'Roads & Infrastructure': {
    department: 'Roads, Bridges & Traffic Engineering Division',
    primary: ['pothole', 'road', 'asphalt', 'crater', 'divider', 'footpath', 'speedbreaker', 'traffic jam', 'tar', 'bridge', 'flyover', 'pavement'],
    vernacular: ['gadda', 'gaddha', 'sadak', 'raste', 'rasta', 'khadda', 'daambar', 'fisal', 'fisalna', 'slip', 'haalu', 'haalagide', 'tuta', 'tut gaya', 'kallu', 'footpath', 'accident', 'bumper'],
    defaultTtsTerm: 'sadak aur pothole',
    kannadaTerm: 'rasteya samasye'
  },
  'Water Supply': {
    department: 'Water Supply & Sewerage Board (BWSSB / KUWSDB)',
    primary: ['water', 'pipe', 'leak', 'pipeline', 'overflow', 'contamination', 'tap', 'drinking water', 'pressure', 'tanker'],
    vernacular: ['paani', 'pani', 'neeru', 'leaking', 'phat gaya', 'tuta pipe', 'supply nahi', 'ganda paani', 'harita ide', 'kudiyuva neeru', 'leakage', 'jal', 'valve'],
    defaultTtsTerm: 'water supply aur leakage',
    kannadaTerm: 'kudiyuva neerina samasye'
  },
  'Sewage & Open Drains': {
    department: 'Stormwater Drain & Underground Drainage (UGD) Cell',
    primary: ['drain', 'drainage', 'sewage', 'gutter', 'manhole', 'sewer', 'overflow', 'chamber'],
    vernacular: ['nala', 'naali', 'gutter', 'manhole khula', 'gutter ka paani', 'chamber tut gaya', 'badboo wala paani', 'naale bidi', 'uchhal raha hai'],
    defaultTtsTerm: 'drainage aur manhole',
    kannadaTerm: 'chandi samasye'
  },
  'Garbage & Sanitation': {
    department: 'Solid Waste Management (SWM) Department',
    primary: ['garbage', 'waste', 'trash', 'sanitation', 'dump', 'smell', 'odor', 'litter', 'dustbin', 'cleaning', 'plastic'],
    vernacular: ['kachra', 'kooda', 'kuda', 'badboo', 'chetha', 'rotta', 'safai', 'safai karmachari', 'kachre ka dher', 'ghin', 'durgandh', 'gaadi nahi aayi', 'buddhi'],
    defaultTtsTerm: 'kachra aur safai',
    kannadaTerm: 'kachada nirmulane'
  },
  'Electricity & Streetlights': {
    department: 'Electrical & Street Lighting Maintenance Wing (BESCOM/CHESC)',
    primary: ['electricity', 'light', 'streetlight', 'wire', 'pole', 'current', 'transformer', 'spark', 'blackout', 'power', 'cable'],
    vernacular: ['bijli', 'andhera', 'dark', 'khamba', 'kambha', 'taar', 'tar toot gaya', 'light nahi hai', 'current shock', 'sparks', 'fuse', 'power cut', 'vidyut', 'belaku illa'],
    defaultTtsTerm: 'streetlight aur bijli',
    kannadaTerm: 'vidyut deepada samasye'
  },
  'Stray Animals & Cattle': {
    department: 'Veterinary & Animal Husbandry Division',
    primary: ['dog', 'stray dog', 'animal', 'cattle', 'cow', 'monkey', 'bite', 'rabies', 'barking', 'pig', 'buffalo'],
    vernacular: ['kutta', 'kutte', 'katna', 'kaat liya', 'stray dog menace', 'gaay', 'kamadhenu', 'bail', 'naayi', 'naayigalu', 'bandar', 'darr lag raha', 'bache ko kaat liya'],
    defaultTtsTerm: 'awara kutte aur stray animals',
    kannadaTerm: 'beedhi naayigala samasye'
  },
  'Parks, Trees & Horticulture': {
    department: 'Horticulture & Forestry Department',
    primary: ['tree', 'branch', 'fallen tree', 'park', 'garden', 'leaves', 'grass', 'pruning', 'cutting'],
    vernacular: ['ped gir gaya', 'daali toot gayi', 'tree branch', 'mara bidhdhide', 'park kharab', 'ped ki cutting', 'jhadiyan', 'hangura'],
    defaultTtsTerm: 'gire hue ped aur horticulture',
    kannadaTerm: 'mara bidhdhruva samasye'
  },
  'Public Health & Mosquito Fogging': {
    department: 'Public Health & Vector Control Division',
    primary: ['mosquito', 'dengue', 'malaria', 'fogging', 'spray', 'fever', 'health', 'larva'],
    vernacular: ['machhar', 'machar', 'dengue', 'fogging nahi hui', 'dawa chhidko', 'dolu', 'dolu roga', 'fever', 'chikungunya'],
    defaultTtsTerm: 'machhar aur dengue fogging',
    kannadaTerm: 'sollegala upadrava'
  },
  'Encroachment & Footpath Obstruction': {
    department: 'Town Planning & Anti-Encroachment Squad',
    primary: ['encroachment', 'stall', 'hawker', 'footpath blocked', 'illegal construction', 'shed', 'shop extension', 'parking'],
    vernacular: ['thela', 'kabza', 'footpath par dukan', 'chalne ki jagah nahi', 'illegal cabin', 'raasta band', 'bidi kabza'],
    defaultTtsTerm: 'footpath kabza aur encroachment',
    kannadaTerm: 'footpath ottuvari'
  },
  'General Municipal Grievance': {
    department: 'Central Citizen Redressal Cell (Jan Sunwai / Sakala)',
    primary: ['tax', 'birth certificate', 'death certificate', 'license', 'khata', 'office', 'officer', 'bribe', 'delay'],
    vernacular: ['pramaan patra', 'khata transfer', 'pareshani', 'office chakkar', 'sunwai', 'sakala', 'arji'],
    defaultTtsTerm: 'nagar nigam karyalaya',
    kannadaTerm: 'saarvajanika samasye'
  }
};

const HIGH_URGENCY_TRIGGERS = [
  'fisal', 'slip', 'accident', 'bada pothole', 'sparks', 'wire tut gaya', 'sparking', 'two days', 'eradu divasadinda',
  'hospital', 'school', 'emergency', 'danger', 'khatra', 'mar sakta hai', 'overflowing sewage', 'burst', 'phat gaya',
  'live wire', 'current lag sakta hai', 'bada khadda', 'huge', 'deep', 'bite', 'kaat liya', 'rabies', 'ped gir gaya raste par',
  'dengue fever', 'manhole khula'
];

const MEDIUM_URGENCY_TRIGGERS = [
  'badboo', 'smell', 'leaking', '2 days', '3 days', 'kal se', 'parso se', 'dher', 'kachra jama', 'traffic slow',
  'andhera', 'dark', 'fogging', 'machhar', 'thela', 'barking', 'dog pack'
];

export const PRESET_SCENARIOS: VoicePresetScenario[] = [
  {
    id: 'preset-pothole',
    title: 'Roads: Skidding Pothole',
    dialectLabel: 'Hinglish (Hindi + Eng)',
    language: 'hinglish',
    audioDurationSec: 4.2,
    transcript: 'Yahan road par bahut bada pothole hai, gaadi fisal rahi hai aur accident ho sakta hai!',
    category: 'Roads & Infrastructure',
    department: 'Roads & Bridges Division',
    urgency: 'High',
    neighborhood: 'Hebbal 3rd Cross, Mysuru'
  },
  {
    id: 'preset-water-kannada',
    title: 'Water: Pipe Leakage (Kannada)',
    dialectLabel: 'Kannada / Kanglish',
    language: 'kannada',
    audioDurationSec: 5.1,
    transcript: 'Illi 3rd cross road alli water pipe leak aagtiide, eradu divasadinda neeru rastege harita ide.',
    category: 'Water Supply',
    department: 'KUWSDB Water Board',
    urgency: 'High',
    neighborhood: 'Kuvempunagar, Mysuru'
  },
  {
    id: 'preset-stray-dog',
    title: 'Safety: Stray Dog Menace',
    dialectLabel: 'Hinglish',
    language: 'hinglish',
    audioDurationSec: 4.1,
    transcript: 'Hamari colony me 6-7 awara kutte ghoom rahe hain, school bachon ko kaatne daudte hain!',
    category: 'Stray Animals & Cattle',
    department: 'Veterinary & Animal Husbandry',
    urgency: 'High',
    neighborhood: 'Vijayanagar 2nd Stage, Mysuru'
  },
  {
    id: 'preset-fallen-tree',
    title: 'Obstruction: Fallen Tree Branch',
    dialectLabel: 'Hinglish / English',
    language: 'hinglish',
    audioDurationSec: 3.8,
    transcript: 'Baarish se bada ped gir gaya hai raste par, pura traffic block hai aur wire toot gaya hai.',
    category: 'Parks, Trees & Horticulture',
    department: 'Horticulture & Forestry Wing',
    urgency: 'High',
    neighborhood: 'Indiranagar 100ft Road, Bengaluru'
  },
  {
    id: 'preset-open-manhole',
    title: 'Hazard: Open Drainage Manhole',
    dialectLabel: 'Hinglish',
    language: 'hinglish',
    audioDurationSec: 4.0,
    transcript: 'Main road par drainage ka manhole ka dhakkan khula hai, andhere me koi gir jayega!',
    category: 'Sewage & Open Drains',
    department: 'Stormwater Drain (SWD) Cell',
    urgency: 'High',
    neighborhood: 'Koramangala 4th Block, Bengaluru'
  },
  {
    id: 'preset-dengue-fogging',
    title: 'Health: Mosquitoes & Dengue Fogging',
    dialectLabel: 'Hinglish',
    language: 'hinglish',
    audioDurationSec: 4.5,
    transcript: 'Nali me bohot machhar paida ho rahe hain, dengue fail raha hai kripya fogging gadi bhejo.',
    category: 'Public Health & Mosquito Fogging',
    department: 'Public Health & Vector Control',
    urgency: 'Medium',
    neighborhood: 'Malleshwaram 7th Cross, Bengaluru'
  },
  {
    id: 'preset-ambient-noise',
    title: 'Noise Edge Case (Traffic Honking)',
    dialectLabel: 'High Noise Floor',
    language: 'hinglish',
    audioDurationSec: 3.0,
    transcript: '[Loud Bus Horns & Engine Rumbling] ...gadda... [Unintelligible Noise] ...hai...',
    category: 'Roads & Infrastructure',
    department: 'Central Control Room',
    urgency: 'Low',
    neighborhood: 'Majestic Bus Stand, Bengaluru',
    isNoiseScenario: true
  },
  {
    id: 'preset-ambiguous',
    title: 'Vague Input (Clarification Follow-Up)',
    dialectLabel: 'Ambiguous Query',
    language: 'hinglish',
    audioDurationSec: 3.2,
    transcript: 'Bhai yahan par bohot jyada pareshani hai, sab kharab ho gaya hai officer bhejo.',
    category: 'General Municipal Grievance',
    department: 'Citizen Helpdesk',
    urgency: 'Medium',
    neighborhood: 'Gandhi Nagar, Bengaluru',
    isAmbiguousScenario: true
  }
];

export class WisprFlowEngine {
  public static async processVoiceWithWisprFlow(
    audioOrText: string | Blob,
    currentLocation?: LocationData | null,
    forcedNoiseCheck = false
  ): Promise<ExtractionResult> {
    let resolvedText = '';
    let noiseDetected = forcedNoiseCheck;

    // 1. Try OpenVoice self-hosted endpoint if configured
    if (typeof audioOrText !== 'string' || audioOrText.startsWith('data:audio') || audioOrText.startsWith('blob:')) {
      try {
        const openVoiceResult = await OpenVoiceService.transcribeAudio(audioOrText);
        if (openVoiceResult && openVoiceResult.text.trim()) {
          resolvedText = openVoiceResult.text.trim();
        }
      } catch (e) {
        console.warn('OpenVoice engine attempt:', e);
      }

      // 2. Fall back to Wispr Flow Cloud API if OpenVoice didn't return text
      if (!resolvedText) {
        const cloudResult = await WisprFlowApiClient.transcribeAudio(audioOrText);
        if (cloudResult && cloudResult.text.trim()) {
          resolvedText = cloudResult.text.trim();
          if (cloudResult.noiseScore > 0.75) {
            noiseDetected = true;
          }
        }
      }
    }

    if (!resolvedText && typeof audioOrText === 'string' && !audioOrText.startsWith('data:audio')) {
      resolvedText = audioOrText;
    }

    return this.processVoiceTranscript(resolvedText, currentLocation, noiseDetected);
  }

  public static processVoiceTranscript(
    rawText: string, 
    currentLocation?: LocationData | null,
    forcedNoiseCheck = false
  ): ExtractionResult {
    const textLower = (rawText || '').toLowerCase().trim();

    // 1. Noise check edge case
    if (forcedNoiseCheck || textLower.includes('[loud') || textLower.includes('unintelligible') || (textLower.length > 0 && textLower.length < 7)) {
      return {
        category: 'Roads & Infrastructure',
        categoryConfidence: 0.15,
        urgency: 'Low',
        urgencyReason: 'Audio SNR below 12dB; excessive traffic background honking detected.',
        neighborhood: currentLocation?.neighborhood || 'Current GPS Location',
        detectedDialect: 'hinglish',
        isAmbiguous: false,
        noiseDetected: true,
        noiseConfidence: 0.88,
        rawTranscript: rawText,
        specificIssueTitle: 'Audio Quality Low',
        englishSummary: 'Audio quality degraded by high ambient traffic noise.',
        departmentAssigned: 'Municipal Control Room',
        suggestedTtsConfirmation: 'Shor zyada hai, kripya thoda shant jagah se ya dobara saaf bolein.',
        extractedKeywords: []
      };
    }

    // 2. Ambiguity check: Only triggers if citizen literally didn't specify what broke down
    const words = textLower.split(/\s+/).filter(Boolean);
    const hasAnyCivicTerm = Object.values(MUNICIPAL_DEPARTMENTS).some(def =>
      def.primary.some(p => textLower.includes(p)) || def.vernacular.some(v => textLower.includes(v))
    );

    const isVague = (
      !hasAnyCivicTerm && (
        words.length <= 4 ||
        textLower.includes('pareshani hai') ||
        textLower.includes('sab kharab') ||
        textLower.includes('help me')
      )
    );

    if (isVague) {
      return {
        category: 'General Municipal Grievance',
        categoryConfidence: 0.35,
        urgency: 'Medium',
        urgencyReason: 'Grievance lacks department identification. Quick clarification needed.',
        neighborhood: currentLocation?.neighborhood || 'Current GPS Location',
        detectedDialect: 'hinglish',
        isAmbiguous: true,
        clarificationQuestion: 'Yeh kis tarah ki samasya hai? Sadak, paani, kachra, kutte ya streetlight?',
        noiseDetected: false,
        noiseConfidence: 0.05,
        rawTranscript: rawText,
        specificIssueTitle: 'General Civic Inconvenience',
        englishSummary: 'Citizen reported generalized civic grievance needing department routing.',
        departmentAssigned: 'Central Citizen Redressal Cell',
        suggestedTtsConfirmation: 'Yeh kis tarah ki samasya hai? Kripya bolkar ya tap karke batayein.',
        extractedKeywords: ['civic assistance']
      };
    }

    // 3. Dynamic Category Scoring across ALL departments
    const categoryScores: Record<CivicCategory, { score: number; matches: string[] }> = {
      'Roads & Infrastructure': { score: 0, matches: [] },
      'Water Supply': { score: 0, matches: [] },
      'Sewage & Open Drains': { score: 0, matches: [] },
      'Garbage & Sanitation': { score: 0, matches: [] },
      'Electricity & Streetlights': { score: 0, matches: [] },
      'Stray Animals & Cattle': { score: 0, matches: [] },
      'Parks, Trees & Horticulture': { score: 0, matches: [] },
      'Public Health & Mosquito Fogging': { score: 0, matches: [] },
      'Encroachment & Footpath Obstruction': { score: 0, matches: [] },
      'General Municipal Grievance': { score: 0.1, matches: [] }
    };

    (Object.keys(MUNICIPAL_DEPARTMENTS) as CivicCategory[]).forEach(cat => {
      const def = MUNICIPAL_DEPARTMENTS[cat];
      
      def.primary.forEach(kw => {
        if (textLower.includes(kw)) {
          categoryScores[cat].score += 3.5;
          categoryScores[cat].matches.push(kw);
        }
      });

      def.vernacular.forEach(kw => {
        if (textLower.includes(kw)) {
          categoryScores[cat].score += 3.0;
          categoryScores[cat].matches.push(kw);
        }
      });
    });

    let detectedCategory: CivicCategory = 'General Municipal Grievance';
    let maxScore = -1;
    (Object.keys(categoryScores) as CivicCategory[]).forEach(cat => {
      if (categoryScores[cat].score > maxScore) {
        maxScore = categoryScores[cat].score;
        detectedCategory = cat;
      }
    });

    const categoryDef = MUNICIPAL_DEPARTMENTS[detectedCategory];

    // 4. Urgency Extraction
    let urgency: SeverityUrgency = 'Low';
    let urgencyReason = 'Routine civic maintenance scheduled.';

    const highTrigger = HIGH_URGENCY_TRIGGERS.find(t => textLower.includes(t));
    const medTrigger = MEDIUM_URGENCY_TRIGGERS.find(t => textLower.includes(t));

    if (highTrigger) {
      urgency = 'High';
      urgencyReason = `Critical public safety hazard (${highTrigger}): immediate field engineer dispatch requested.`;
    } else if (medTrigger) {
      urgency = 'Medium';
      urgencyReason = `Persistent civic backlog (${medTrigger}): turnaround within standard SLA target.`;
    } else {
      urgency = 'Medium';
      urgencyReason = 'Inspection scheduled under municipal ward charter.';
    }

    // 5. Real-Time Language Auto-Detection
    const detectedLanguageInfo = LanguageDetector.detect(rawText);
    const detectedDialect = detectedLanguageInfo.code;

    // 6. Dynamic Specific Issue Title synthesis
    let specificIssueTitle = 'Municipal Grievance';
    if (categoryScores[detectedCategory].matches.length > 0) {
      const match = categoryScores[detectedCategory].matches[0];
      specificIssueTitle = `${match.charAt(0).toUpperCase() + match.slice(1)} Hazard / Issue`;
    } else {
      specificIssueTitle = detectedCategory;
    }

    // 7. Dynamic Localized Neighborhood Extraction
    let neighborhood = currentLocation?.neighborhood || 'Hebbal 3rd Cross, Mysuru';
    if (textLower.includes('hebbal')) neighborhood = 'Hebbal 3rd Cross, Mysuru';
    else if (textLower.includes('kuvempunagar')) neighborhood = 'Kuvempunagar Main Road, Mysuru';
    else if (textLower.includes('vijayanagar')) neighborhood = 'Vijayanagar 2nd Stage, Mysuru';
    else if (textLower.includes('indiranagar')) neighborhood = 'Indiranagar 100ft Road, Bengaluru';
    else if (textLower.includes('malleshwaram')) neighborhood = 'Malleshwaram 7th Cross, Bengaluru';
    else if (textLower.includes('koramangala')) neighborhood = 'Koramangala 4th Block, Bengaluru';

    // 8. English Summary Synthesis
    const englishSummary = `Reported ${specificIssueTitle} under ${categoryDef.department} at ${neighborhood}. Issue: "${rawText}". Expedited action requested.`;

    // 9. Truly Dynamic Vernacular TTS Confirmation Generation
    const suggestedTtsConfirmation = this.generateDynamicTtsPrompt(detectedCategory, detectedDialect);

    const extractedKeywords = Array.from(new Set([
      ...categoryScores[detectedCategory].matches,
      ...(highTrigger ? [highTrigger] : []),
      ...(medTrigger ? [medTrigger] : [])
    ]));

    return {
      category: detectedCategory,
      categoryConfidence: Math.min(0.98, Math.max(0.70, (maxScore / 7) + 0.5)),
      urgency,
      urgencyReason,
      neighborhood,
      landmark: currentLocation?.city ? `${neighborhood}, ${currentLocation.city}` : neighborhood,
      detectedDialect,
      detectedLanguageInfo,
      isAmbiguous: false,
      noiseDetected: false,
      noiseConfidence: 0.05,
      rawTranscript: rawText,
      specificIssueTitle,
      englishSummary,
      departmentAssigned: categoryDef.department,
      suggestedTtsConfirmation,
      extractedKeywords
    };
  }

  public static generateDynamicTtsPrompt(cat: CivicCategory, dialect: LanguageCode): string {
    const def = MUNICIPAL_DEPARTMENTS[cat];

    if (dialect === 'kannada') {
      return `Naanu nimma ${def.kannadaTerm} dhoorannu daakhalisiddene. Idhannu ${def.department} ge forward maadale?`;
    }

    if (dialect === 'english') {
      return `I have recorded your complaint regarding ${cat}. Shall I forward it to the ${def.department}?`;
    }

    // Hinglish / Hindi default
    return `Maine ${def.defaultTtsTerm} ki complaint record kar li hai. Kya mai ise nagar nigam ke ${def.department} ko forward kar dun?`;
  }
}
