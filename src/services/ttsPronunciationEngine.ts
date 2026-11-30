// High-clarity Indian pronunciation and transliteration engine
// Fixes robotic and mispronounced vernacular audio by providing native Indic script phonemes
// and auto-selecting Indian Neural voices (Google हिन्दी, Lekha, Swara, Neerja, etc.)

import { CivicCategory, LanguageCode } from '../types/index.ts';

export interface VoicePreference {
  voiceType: 'indic-neural' | 'bilingual' | 'custom-api';
  speechRate: number; // 0.85 is optimal for Indian rural & commuter clarity
  pitch: number;
  selectedVoiceURI: string;
}

const STORAGE_VOICE_PREF = 'samadhanscan_voice_pref_v1';

export class TtsPronunciationEngine {
  public static getPreference(): VoicePreference {
    try {
      const stored = localStorage.getItem(STORAGE_VOICE_PREF);
      if (stored) return JSON.parse(stored);
    } catch (e) {
      // fallback
    }
    return {
      voiceType: 'indic-neural',
      speechRate: 0.88, // relaxed, clear cadence
      pitch: 1.02,
      selectedVoiceURI: ''
    };
  }

  public static savePreference(pref: VoicePreference): void {
    localStorage.setItem(STORAGE_VOICE_PREF, JSON.stringify(pref));
  }

  /**
   * Converts Romanized vernacular phrases into pure native script (Devanagari, Kannada, etc.)
   * Native Indic voices in iOS, Android, Chrome, and Windows pronounce native script
   * with authentic human cadence, avoiding the comical "American reading Roman Hindi" problem!
   */
  public static getNativeScriptUtterance(
    category: CivicCategory,
    dialect: LanguageCode,
    department: string,
    rawTextPrompt?: string
  ): { scriptText: string; langCode: string; transliterationEn: string } {
    // 1. Specific prompt checks
    if (rawTextPrompt) {
      const p = rawTextPrompt.toLowerCase();
      if (p.includes('shor zyada') || p.includes('shant jagah')) {
        return {
          scriptText: 'शोर बहुत ज़्यादा है, कृपया किसी शांत जगह से या दोबारा साफ़ बोलें।',
          langCode: 'hi-IN',
          transliterationEn: 'Shor bahut zyada hai, kripya kisi shant jagah se ya dobara saaf bolein.'
        };
      }
      if (p.includes('paani ki samasya') || p.includes('sadak ki')) {
        return {
          scriptText: 'यह किस प्रकार की समस्या है? क्या यह सड़क, पानी, कचरा, कुत्ते या बिजली की समस्या है?',
          langCode: 'hi-IN',
          transliterationEn: 'Yeh kis prakar ki samasya hai? Sadak, paani, kachra, kutte ya bijli?'
        };
      }
    }

    // 2. Kannada Native Script mapping
    if (dialect === 'kn' || dialect === 'kannada') {
      switch (category) {
        case 'Water Supply':
          return {
            scriptText: 'ನಾನು ಕುಡಿಯುವ ನೀರಿನ ಪೈಪ್ ಸೋರಿಕೆಯ ದೂರನ್ನು ದಾಖಲಿಸಿಕೊಂಡಿದ್ದೇನೆ. ಇದನ್ನು ಜಲ ಮಂಡಳಿಗೆ ರವಾನಿಸಲೇ?',
            langCode: 'kn-IN',
            transliterationEn: 'Naanu neerina pipe leak dhoorannu daakhalisiddene. Idhannu forward maadale?'
          };
        case 'Roads & Infrastructure':
          return {
            scriptText: 'ನಾನು ರಸ್ತೆಯ ಗುಂಡಿ ಮತ್ತು ಹಾನಿಯ ದೂರನ್ನು ದಾಖಲಿಸಿಕೊಂಡಿದ್ದೇನೆ. ಇದನ್ನು ಪಾಲಿಕೆಯ ರಸ್ತೆ ವಿಭಾಗಕ್ಕೆ ಕಳುಹಿಸಲೇ?',
            langCode: 'kn-IN',
            transliterationEn: 'Naanu rasteya gaddadha dhoorannu daakhalisiddene. Municipal corporationge kalisale?'
          };
        case 'Stray Animals & Cattle':
          return {
            scriptText: 'ನಾನು ಬೀದಿ ನಾಯಿಗಳ ಹಾವಳಿಯ ದೂರನ್ನು ದಾಖಲಿಸಿಕೊಂಡಿದ್ದೇನೆ. ಇದನ್ನು ಪಶುಪಾಲನಾ ವಿಭಾಗಕ್ಕೆ ಕಳುಹಿಸಲೇ?',
            langCode: 'kn-IN',
            transliterationEn: 'Naanu beedhi naayigala samasye daakhalisiddene. Kalisale?'
          };
        case 'Parks, Trees & Horticulture':
          return {
            scriptText: 'ನಾನು ರಸ್ತೆಗೆ ಬಿದ್ದಿರುವ ಮರದ ಕೊಂಬೆಯ ದೂರನ್ನು ದಾಖಲಿಸಿಕೊಂಡಿದ್ದೇನೆ. ತೋಟಗಾರಿಕಾ ವಿಭಾಗಕ್ಕೆ ಕಳುಹಿಸಲೇ?',
            langCode: 'kn-IN',
            transliterationEn: 'Naanu mara bidhdhruva samasye daakhalisiddene. Kalisale?'
          };
        default:
          return {
            scriptText: `ನಾನು ನಿಮ್ಮ ${category} ದೂರನ್ನು ದಾಖಲಿಸಿಕೊಂಡಿದ್ದೇನೆ. ಇದನ್ನು ಸಂಬಂಧಪಟ್ಟ ಪಾಲಿಕೆ ಅಧಿಕಾರಿಗಳಿಗೆ ಕಳುಹಿಸಲೇ?`,
            langCode: 'kn-IN',
            transliterationEn: `Nimma ${category} dhoorannu daakhalisiddene. Forward maadale?`
          };
      }
    }

    // 3. Tamil Native Script mapping
    if (dialect === 'ta' || dialect === 'tamil') {
      return {
        scriptText: `நான் உங்கள் ${category} புகாரை பதிவு செய்துவிட்டேன். இதை மாநகராட்சிக்கு அனுப்பவா?`,
        langCode: 'ta-IN',
        transliterationEn: `Naan ungal ${category} pugaarai padhivu seidhen. Idhai anuppava?`
      };
    }

    // 4. Telugu Native Script mapping
    if (dialect === 'te' || dialect === 'telugu') {
      return {
        scriptText: `నేను మీ ${category} ఫిర్యాదును నమోదు చేసుకున్నాను. దీనిని మున్సిపల్ అధికారులకు పంపమంటారా?`,
        langCode: 'te-IN',
        transliterationEn: `Nenu mee ${category} firyadunu namodu chesanu. Deenini pampamantara?`
      };
    }

    // 5. English mapping
    if (dialect === 'en' || dialect === 'english') {
      return {
        scriptText: `I have recorded your complaint regarding ${category}. Shall I forward it to the municipal corporation?`,
        langCode: 'en-IN',
        transliterationEn: `I have recorded your complaint regarding ${category}. Shall I forward it?`
      };
    }

    // 3. Hindi / Devanagari Native Script mapping (Authentic human intonation)
    switch (category) {
      case 'Roads & Infrastructure':
        return {
          scriptText: 'मैंने सड़क और गड्ढे की शिकायत दर्ज कर ली है। क्या मैं इसे नगर निगम के लोक निर्माण विभाग को भेज दूँ?',
          langCode: 'hi-IN',
          transliterationEn: 'Maine sadak aur pothole ki complaint record kar li hai. Kya ise nagar nigam ko bhej dun?'
        };
      case 'Water Supply':
        return {
          scriptText: 'मैंने पानी की पाइपलाइन लीकेज की शिकायत दर्ज कर ली है। क्या मैं इसे जल बोर्ड को भेज दूँ?',
          langCode: 'hi-IN',
          transliterationEn: 'Maine water pipeline leakage ki complaint record kar li hai. Kya ise jal board ko bhej dun?'
        };
      case 'Stray Animals & Cattle':
        return {
          scriptText: 'मैंने आवारा कुत्तों और जानवरों की शिकायत दर्ज कर ली है। क्या मैं इसे पशु नियंत्रण विभाग को भेज दूँ?',
          langCode: 'hi-IN',
          transliterationEn: 'Maine awara kutte aur stray animals ki complaint record kar li hai. Kya ise animal squad ko bhej dun?'
        };
      case 'Parks, Trees & Horticulture':
        return {
          scriptText: 'मैंने रास्ते पर गिरे पेड़ और डाली की शिकायत दर्ज कर ली है। क्या मैं इसे उद्यान विभाग को भेज दूँ?',
          langCode: 'hi-IN',
          transliterationEn: 'Maine gire hue ped aur branch ki complaint record kar li hai. Kya ise bhej dun?'
        };
      case 'Sewage & Open Drains':
        return {
          scriptText: 'मैंने खुले मैनहोल और नाले की शिकायत दर्ज कर ली है। क्या मैं इसे जल निकासी विभाग को भेज दूँ?',
          langCode: 'hi-IN',
          transliterationEn: 'Maine khule manhole aur nala blockage ki complaint record kar li hai. Bhej dun?'
        };
      case 'Garbage & Sanitation':
        return {
          scriptText: 'मैंने कचरे और गन्दगी की शिकायत दर्ज कर ली है। क्या मैं इसे ठोस अपशिष्ट प्रबंधन विभाग को भेज दूँ?',
          langCode: 'hi-IN',
          transliterationEn: 'Maine kachra aur safai ki complaint record kar li hai. Bhej dun?'
        };
      case 'Electricity & Streetlights':
        return {
          scriptText: 'मैंने स्ट्रीटलाइट और बिजली के तार की शिकायत दर्ज कर ली है। क्या मैं इसे विद्युत विभाग को भेज दूँ?',
          langCode: 'hi-IN',
          transliterationEn: 'Maine streetlight aur bijli fault ki complaint record kar li hai. Bhej dun?'
        };
      case 'Public Health & Mosquito Fogging':
        return {
          scriptText: 'मैंने मच्छरों और डेंगू फॉगिंग की शिकायत दर्ज कर ली है। क्या मैं इसे स्वास्थ्य विभाग को भेज दूँ?',
          langCode: 'hi-IN',
          transliterationEn: 'Maine machhar aur dengue fogging ki complaint record kar li hai. Bhej dun?'
        };
      default:
        return {
          scriptText: `मैंने आपकी ${category} से संबंधित शिकायत दर्ज कर ली है। क्या मैं इसे नगर निगम को भेज दूँ?`,
          langCode: 'hi-IN',
          transliterationEn: `Maine aapki ${category} complaint record kar li hai. Bhej dun?`
        };
    }
  }

  /**
   * Find the highest-quality Natural / Neural Indian voice available in the client browser
   */
  public static getBestIndianVoice(targetLang = 'hi-IN'): SpeechSynthesisVoice | null {
    if (!('speechSynthesis' in window)) return null;

    const voices = window.speechSynthesis.getVoices();
    if (voices.length === 0) return null;

    const pref = this.getPreference();
    if (pref.selectedVoiceURI) {
      const match = voices.find(v => v.voiceURI === pref.selectedVoiceURI);
      if (match) return match;
    }

    const targetPrefix = targetLang.slice(0, 2).toLowerCase();

    // Prioritized list of high-fidelity Indian voices across OSes (macOS, Windows, Android, ChromeOS)
    const neuralPriorities = [
      'Google हिन्दी',
      'Google ಕನ್ನಡ',
      'Lekha', // macOS natural Hindi
      'Neerja Online (Natural)', // Edge/Windows Neural
      'Swara Online (Natural)',  // Windows 11 Hindi Neural
      'Pradeep Online (Natural)',
      'Kavya', // iOS/macOS Kannada
      'Heera',
      'Kalpana',
      'Ravi',
      'Microsoft Swara',
      'Microsoft Heera'
    ];

    // Priority 1: Match neural name list
    for (const name of neuralPriorities) {
      const found = voices.find(v => v.name.includes(name) || v.voiceURI.includes(name));
      if (found) return found;
    }

    // Priority 2: Direct language match (e.g. hi-IN or kn-IN)
    const directLangMatch = voices.find(v => v.lang.toLowerCase().replace('_', '-') === targetLang.toLowerCase());
    if (directLangMatch) return directLangMatch;

    // Priority 3: Prefix language match (e.g. 'hi' or 'kn')
    const prefixMatch = voices.find(v => v.lang.toLowerCase().startsWith(targetPrefix));
    if (prefixMatch) return prefixMatch;

    // Priority 4: Indian English voice (e.g. en-IN, Rishi, Veena, Sangeeta)
    const indianEnglish = voices.find(v => 
      v.lang.toLowerCase().includes('en-in') || 
      v.name.toLowerCase().includes('india') ||
      v.name.includes('Rishi') ||
      v.name.includes('Veena')
    );
    if (indianEnglish) return indianEnglish;

    return null;
  }
}
