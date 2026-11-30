// Comprehensive Real-Time Language Auto-Detection Engine for Indian Languages & Code-Mixed Dialects

export interface DetectedLanguage {
  code: string; // 'hi', 'kn', 'ta', 'te', 'mr', 'bn', 'gu', 'ml', 'en'
  speechVoiceLang: string; // 'hi-IN', 'kn-IN', 'ta-IN', 'te-IN', 'mr-IN', 'bn-IN', 'gu-IN', 'ml-IN', 'en-IN'
  name: string; // 'Hindi / Hinglish', 'Kannada', 'Tamil', etc.
  nativeName: string; // 'हिन्दी', 'ಕನ್ನಡ', 'தமிழ்', etc.
  confidence: number;
  isCodeMixed: boolean;
}

// Linguistic signature markers for Romanized code-mixed dialects
const VERNACULAR_LEXICAL_SIGNATURES: Record<string, { markers: string[]; name: string; nativeName: string; speechCode: string }> = {
  kn: {
    name: 'Kannada / Kanglish',
    nativeName: 'ಕನ್ನಡ',
    speechCode: 'kn-IN',
    markers: [
      'illi', 'elli', 'neeru', 'rastege', 'aagtiide', 'harita', 'divasadinda', 'maragalu', 'naayi', 'naayigalu',
      'bidhdhide', 'maadi', 'beku', 'illa', 'nanna', 'namaste', 'bidi', 'haalu', 'haalagide', 'kalisale',
      'kudiyuva', 'tumba', 'samasye', 'bega', 'banni', 'agide', 'idhu', 'adhu', 'yaaru'
    ]
  },
  ta: {
    name: 'Tamil / Tanglish',
    nativeName: 'தமிழ்',
    speechCode: 'ta-IN',
    markers: [
      'inge', 'enga', 'thanni', 'thanneer', 'salai', 'kallu', 'kuppai', 'romba', 'nadakuthu', 'theru',
      'illai', 'irukku', 'pannunga', 'kooda', 'vandhu', 'naalu', 'naalaiku', 'velai', 'seekiram', 'poda'
    ]
  },
  te: {
    name: 'Telugu / Teluglish',
    nativeName: 'తెలుగు',
    speechCode: 'te-IN',
    markers: [
      'ikkada', 'ekkada', 'neellu', 'roddo', 'chedala', 'chetha', 'chala', 'jaruguthondi', 'roju', 'kukkalu',
      'cheppandi', 'ledu', 'undi', 'pettandi', 'mari', 'ippudu', 'cheyandi', 'pani', 'tvaraga', 'andhra'
    ]
  },
  mr: {
    name: 'Marathi',
    nativeName: 'मराठी',
    speechCode: 'mr-IN',
    markers: [
      'ithaye', 'kothe', 'paani', 'rasta', 'khadda', 'kachra', 'khup', 'hoto', 'aahe', 'kutra', 'nahi',
      'karava', 'jhala', 'pan', 'lok', 'karun', 'dya', 'karave', 'sakala', 'paha'
    ]
  },
  bn: {
    name: 'Bengali',
    nativeName: 'বাংলা',
    speechCode: 'bn-IN',
    markers: [
      'ekhane', 'kothay', 'jol', 'rasta', 'gorto', 'nojora', 'khub', 'hocche', 'ache', 'kukur', 'nei',
      'korun', 'hoyeche', 'kintu', 'manush', 'taratari', 'dekhun'
    ]
  },
  hi: {
    name: 'Hindi / Hinglish',
    nativeName: 'हिन्दी',
    speechCode: 'hi-IN',
    markers: [
      'yahan', 'kahan', 'idhar', 'udhar', 'paani', 'sadak', 'gadda', 'khadda', 'kachra', 'kooda', 'bohot',
      'bahut', 'zyada', 'raha', 'rahi', 'hai', 'hain', 'ho', 'gaya', 'toot', 'tut', 'fisal', 'kutte',
      'ped', 'gir', 'bijli', 'khamba', 'bhejo', 'jaldi', 'kripya', 'bhai', 'karein', 'hoga', 'mera', 'apna'
    ]
  }
};

export class LanguageDetector {
  /**
   * Automatically detect language from any speech input or transcription
   */
  public static detect(text: string): DetectedLanguage {
    if (!text || text.trim().length === 0) {
      return {
        code: 'auto',
        speechVoiceLang: 'hi-IN',
        name: 'Auto-Detected',
        nativeName: 'स्वचालित',
        confidence: 0.8,
        isCodeMixed: false
      };
    }

    const cleaned = text.trim();

    // 1. Unicode Range Detection (100% accurate for native scripts)
    const unicodeDetection = this.detectFromUnicodeScripts(cleaned);
    if (unicodeDetection) {
      return unicodeDetection;
    }

    // 2. Code-Mixed Romanized Vernacular Detection (Hinglish, Kanglish, Tanglish, Teluglish)
    const codeMixedDetection = this.detectFromCodeMixedKeywords(cleaned);
    if (codeMixedDetection) {
      return codeMixedDetection;
    }

    // 3. English Check
    const isPureEnglish = /^[a-zA-Z0-9\s.,!?'"()-]+$/.test(cleaned) && (
      cleaned.toLowerCase().includes('the ') ||
      cleaned.toLowerCase().includes('is ') ||
      cleaned.toLowerCase().includes('there is') ||
      cleaned.toLowerCase().includes('pothole on') ||
      cleaned.toLowerCase().includes('water is') ||
      cleaned.toLowerCase().includes('complaint') ||
      cleaned.toLowerCase().includes('please ')
    );

    if (isPureEnglish) {
      return {
        code: 'en',
        speechVoiceLang: 'en-IN',
        name: 'English (India)',
        nativeName: 'English',
        confidence: 0.95,
        isCodeMixed: false
      };
    }

    // Default fallback to Hinglish / Hindi
    return {
      code: 'hi',
      speechVoiceLang: 'hi-IN',
      name: 'Hinglish (Hindi + Eng)',
      nativeName: 'हिन्दी',
      confidence: 0.85,
      isCodeMixed: true
    };
  }

  /**
   * Detect language based on native Indic Unicode block frequency
   */
  private static detectFromUnicodeScripts(text: string): DetectedLanguage | null {
    let devanagariCount = 0; // Hindi / Marathi
    let kannadaCount = 0;
    let tamilCount = 0;
    let teluguCount = 0;
    let bengaliCount = 0;

    for (let i = 0; i < text.length; i++) {
      const code = text.charCodeAt(i);
      if (code >= 0x0900 && code <= 0x097F) devanagariCount++;
      else if (code >= 0x0C80 && code <= 0x0CFF) kannadaCount++;
      else if (code >= 0x0B80 && code <= 0x0BFF) tamilCount++;
      else if (code >= 0x0C00 && code <= 0x0C7F) teluguCount++;
      else if (code >= 0x0980 && code <= 0x09FF) bengaliCount++;
    }

    const totalIndic = devanagariCount + kannadaCount + tamilCount + teluguCount + bengaliCount;
    if (totalIndic < 3) return null; // not enough script characters

    if (kannadaCount > devanagariCount && kannadaCount > tamilCount && kannadaCount > teluguCount) {
      return {
        code: 'kn',
        speechVoiceLang: 'kn-IN',
        name: 'Kannada',
        nativeName: 'ಕನ್ನಡ',
        confidence: 0.99,
        isCodeMixed: false
      };
    }

    if (tamilCount > devanagariCount && tamilCount > kannadaCount && tamilCount > teluguCount) {
      return {
        code: 'ta',
        speechVoiceLang: 'ta-IN',
        name: 'Tamil',
        nativeName: 'தமிழ்',
        confidence: 0.99,
        isCodeMixed: false
      };
    }

    if (teluguCount > devanagariCount && teluguCount > kannadaCount && teluguCount > tamilCount) {
      return {
        code: 'te',
        speechVoiceLang: 'te-IN',
        name: 'Telugu',
        nativeName: 'తెలుగు',
        confidence: 0.99,
        isCodeMixed: false
      };
    }

    if (bengaliCount > devanagariCount) {
      return {
        code: 'bn',
        speechVoiceLang: 'bn-IN',
        name: 'Bengali',
        nativeName: 'বাংলা',
        confidence: 0.99,
        isCodeMixed: false
      };
    }

    if (devanagariCount >= 3) {
      return {
        code: 'hi',
        speechVoiceLang: 'hi-IN',
        name: 'Hindi',
        nativeName: 'हिन्दी',
        confidence: 0.99,
        isCodeMixed: false
      };
    }

    return null;
  }

  /**
   * Detect code-mixed Romanized dialect using keyword frequency scoring
   */
  private static detectFromCodeMixedKeywords(text: string): DetectedLanguage | null {
    const textLower = text.toLowerCase();
    const words = textLower.split(/[\s,.;!?]+/).filter(w => w.length > 1);

    const scores: Record<string, number> = {
      kn: 0,
      ta: 0,
      te: 0,
      mr: 0,
      bn: 0,
      hi: 0
    };

    words.forEach(w => {
      Object.keys(VERNACULAR_LEXICAL_SIGNATURES).forEach(lang => {
        const sig = VERNACULAR_LEXICAL_SIGNATURES[lang];
        if (sig.markers.includes(w)) {
          scores[lang] += 2.0;
        } else {
          // Substring match for agglutinative suffixes (e.g. -alli, -ge, -inda in Kannada)
          sig.markers.forEach(m => {
            if (w.includes(m) && m.length >= 4) {
              scores[lang] += 1.0;
            }
          });
        }
      });
    });

    let bestLang = 'hi';
    let maxScore = 0;
    Object.keys(scores).forEach(lang => {
      if (scores[lang] > maxScore) {
        maxScore = scores[lang];
        bestLang = lang;
      }
    });

    if (maxScore >= 1.5) {
      const sig = VERNACULAR_LEXICAL_SIGNATURES[bestLang];
      return {
        code: bestLang,
        speechVoiceLang: sig.speechCode,
        name: sig.name,
        nativeName: sig.nativeName,
        confidence: Math.min(0.98, 0.70 + (maxScore * 0.05)),
        isCodeMixed: true
      };
    }

    return null;
  }
}
