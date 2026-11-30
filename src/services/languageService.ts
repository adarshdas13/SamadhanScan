// Regional language localization dictionaries and voice synthesis mapping
export type SupportedLang = 'hi' | 'kn' | 'ta' | 'te' | 'en';

export interface LanguageConfig {
  code: SupportedLang;
  label: string;
  nativeLabel: string;
  speechSynthesisVoiceCode: string;
  speechRecognitionCode: string;
  strings: {
    appTitle: string;
    tagline: string;
    tapToSpeak: string;
    listening: string;
    processing: string;
    voiceHelpPrompt: string;
    confirmPrompt: string;
    successTitle: string;
    successSub: string;
    whatsappShare: string;
    offlineMode: string;
    slaRemaining: string;
    photoAttach: string;
    audioReceiptPrefix: string;
  };
}

export const SUPPORTED_LANGUAGES: Record<SupportedLang, LanguageConfig> = {
  hi: {
    code: 'hi',
    label: 'Hindi / Hinglish',
    nativeLabel: 'हिन्दी / Hinglish',
    speechSynthesisVoiceCode: 'hi-IN',
    speechRecognitionCode: 'hi-IN',
    strings: {
      appTitle: 'समाधान स्कैन',
      tagline: 'नागरिक आवाज़ • त्वरित नगर निगम समाधान',
      tapToSpeak: 'बोलने के लिए माइक दबाएं',
      listening: 'सुनाई दे रहा है... बोलिए',
      processing: 'Wispr Flow समझ रहा है...',
      voiceHelpPrompt: 'नमस्ते! SamadhanScan में आपका स्वागत है। अपना सिविक कंप्लेंट दर्ज करने के लिए माइक बटन दबाकर बोलें।',
      confirmPrompt: 'हाँ, निगम को भेजें',
      successTitle: 'शिकायत दर्ज हो गई!',
      successSub: 'आपका वॉइस टिकट नगर निगम को भेज दिया गया है',
      whatsappShare: 'व्हाट्सएप पर भेजें',
      offlineMode: 'ऑफ़लाइन मोड: टिकट सुरक्षित है, इंटरनेट आते ही सिंक होगा',
      slaRemaining: 'निवारण समय सीमा',
      photoAttach: 'तस्वीर जोड़ें (वैकल्पिक)',
      audioReceiptPrefix: 'मैंने आपकी शिकायत रिकॉर्ड कर ली है'
    }
  },
  kn: {
    code: 'kn',
    label: 'Kannada / Kanglish',
    nativeLabel: 'ಕನ್ನಡ',
    speechSynthesisVoiceCode: 'kn-IN',
    speechRecognitionCode: 'kn-IN',
    strings: {
      appTitle: 'ಸಮಾಧಾನ ಸ್ಕ್ಯಾನ್',
      tagline: 'ಧ್ವನಿ ದೂರು • ಪಾಲಿಕೆ ತ್ವರಿತ ಪರಿಹಾರ',
      tapToSpeak: 'ಮಾತನಾಡಲು ಮೈಕ್ ಒತ್ತಿ',
      listening: 'ಕೇಳಿಸುತ್ತಿದೆ... ಮಾತನಾಡಿ',
      processing: 'ವಿಶ್ಲೇಷಿಸಲಾಗುತ್ತಿದೆ...',
      voiceHelpPrompt: 'ನಮಸ್ಕಾರ! ಸಮಾಧಾನ ಸ್ಕ್ಯಾನ್‌ಗೆ ಸುಸ್ವಾಗತ. ನಿಮ್ಮ ಸಮಸ್ಯೆಯನ್ನು ಧ್ವನಿ ಮೂಲಕ ದಾಖಲಿಸಲು ಮೈಕ್ ಒತ್ತಿ ಮಾತನಾಡಿ.',
      confirmPrompt: 'ಹೌದು, ಪಾಲಿಕೆಗೆ ಕಳುಹಿಸಿ',
      successTitle: 'ದೂರು ದಾಖಲಾಗಿದೆ!',
      successSub: 'ನಿಮ್ಮ ವಾಯ್ಸ್ ಟಿಕೆಟ್ ಮಹಾನಗರ ಪಾಲಿಕೆಗೆ ರವಾನಿಸಲಾಗಿದೆ',
      whatsappShare: 'ವಾಟ್ಸಾಪ್‌ನಲ್ಲಿ ಹಂಚಿಕೊಳ್ಳಿ',
      offlineMode: 'ಆಫ್‌ಲೈನ್ ಮೋಡ್: ಇಂಟರ್ನೆಟ್ ಬಂದಾಗ ಸ್ವಯಂಚಾಲಿತವಾಗಿ ಕಳುಹಿಸಲಾಗುವುದು',
      slaRemaining: 'ಪರಿಹಾರ ಗಡುವು',
      photoAttach: 'ಫೋಟೋ ಲಗತ್ತಿಸಿ',
      audioReceiptPrefix: 'ನಿಮ್ಮ ದೂರನ್ನು ದಾಖಲಿಸಿಕೊಳ್ಳಲಾಗಿದೆ'
    }
  },
  ta: {
    code: 'ta',
    label: 'Tamil',
    nativeLabel: 'தமிழ்',
    speechSynthesisVoiceCode: 'ta-IN',
    speechRecognitionCode: 'ta-IN',
    strings: {
      appTitle: 'சமாதான் ஸ்கேன்',
      tagline: 'குரல் வழி புகார் • மாநகராட்சி தீர்வு',
      tapToSpeak: 'பேச மைக் அழுத்தவும்',
      listening: 'கேட்கிறது... பேசுங்கள்',
      processing: 'செயலாக்குகிறது...',
      voiceHelpPrompt: 'வணக்கம்! உங்கள் புகாரை பதிவு செய்ய மைக் பட்டனை அழுத்தி பேசவும்.',
      confirmPrompt: 'ஆம், மாநகராட்சிக்கு அனுப்பு',
      successTitle: 'புகார் பதிவானது!',
      successSub: 'உங்கள் டிக்கெட் மாநகராட்சிக்கு அனுப்பப்பட்டது',
      whatsappShare: 'வாட்ஸ்அப்பில் பகிரவும்',
      offlineMode: 'ஆஃப்லைன்: இணையம் வந்ததும் தானாக பகிரப்படும்',
      slaRemaining: 'தீர்க்கும் காலக்கெடு',
      photoAttach: 'படம் இணைக்கவும்',
      audioReceiptPrefix: 'உங்கள் புகார் பெறப்பட்டது'
    }
  },
  te: {
    code: 'te',
    label: 'Telugu',
    nativeLabel: 'తెలుగు',
    speechSynthesisVoiceCode: 'te-IN',
    speechRecognitionCode: 'te-IN',
    strings: {
      appTitle: 'సమాధాన్ స్కాన్',
      tagline: 'వాయిస్ ఫిర్యాదు • మున్సిపల్ పరిష్కారం',
      tapToSpeak: 'మాట్లాడటానికి మైక్ నొక్కండి',
      listening: 'వింటున్నాము... మాట్లాడండి',
      processing: 'ప్రాసెస్ అవుతోంది...',
      voiceHelpPrompt: 'నమస్కారం! మీ సమస్యను రికార్డ్ చేయడానికి మైక్ బటన్ నొక్కండి.',
      confirmPrompt: 'అవును, మున్సిపాలిటీకి పంపండి',
      successTitle: 'ఫిర్యాదు నమోదైంది!',
      successSub: 'మీ వాయిస్ టికెట్ అధికారులకు చేరింది',
      whatsappShare: 'వాట్సాప్‌లో పంపండి',
      offlineMode: 'ఆఫ్‌లైన్ మోడ్: నెట్‌వర్క్ రాగానే సింక్ అవుతుంది',
      slaRemaining: 'పరిష్కార సమయం',
      photoAttach: 'ఫోటో జోడించండి',
      audioReceiptPrefix: 'మీ ఫిర్యాదు నమోదు చేయబడింది'
    }
  },
  en: {
    code: 'en',
    label: 'English (India)',
    nativeLabel: 'English',
    speechSynthesisVoiceCode: 'en-IN',
    speechRecognitionCode: 'en-IN',
    strings: {
      appTitle: 'SamadhanScan',
      tagline: 'Voice-First Civic Grievance Platform',
      tapToSpeak: 'Tap Microphone to Speak',
      listening: 'Listening... please speak naturally',
      processing: 'Wispr Flow extracting civic entities...',
      voiceHelpPrompt: 'Welcome to SamadhanScan. Tap the center microphone button and describe any pothole, leak, or hazard in your area.',
      confirmPrompt: 'Confirm & Dispatch to Corporation',
      successTitle: 'Grievance Dispatched!',
      successSub: 'Ticket registered with municipal ward engineers',
      whatsappShare: 'Share on WhatsApp',
      offlineMode: 'Offline Mode: Ticket stored locally, will auto-sync',
      slaRemaining: 'Resolution SLA Timer',
      photoAttach: 'Attach Camera Photo (Optional)',
      audioReceiptPrefix: 'I have recorded your civic complaint'
    }
  }
};
