// OpenVoice Service — 100% Free & Open-Source Voice Interface
// Combines:
// 1. In-browser Web Speech API (zero-cost, zero-API-key STT & TTS across Indian languages)
// 2. Optional self-hosted OpenVoice server endpoint for custom neural TTS / STT

export interface OpenVoiceResult {
  text: string;
  source: 'openvoice-browser' | 'openvoice-server';
  confidence: number;
}

const STORAGE_OPENVOICE_ENDPOINT = 'samadhanscan_openvoice_endpoint';

export class OpenVoiceService {
  private static recognition: any = null;

  public static isSupported(): boolean {
    const win = window as any;
    return !!(win.SpeechRecognition || win.webkitSpeechRecognition);
  }

  public static getEndpoint(): string {
    return (
      localStorage.getItem(STORAGE_OPENVOICE_ENDPOINT) ||
      (import.meta.env.VITE_OPENVOICE_ENDPOINT as string) ||
      ''
    );
  }

  public static setEndpoint(url: string): void {
    if (url.trim()) {
      localStorage.setItem(STORAGE_OPENVOICE_ENDPOINT, url.trim());
    } else {
      localStorage.removeItem(STORAGE_OPENVOICE_ENDPOINT);
    }
  }

  /**
   * Transcribe audio via optional self-hosted OpenVoice server, or return null to fall back to live STT
   */
  public static async transcribeAudio(
    audioBlobOrUrl: Blob | string,
    languageHint = 'hi'
  ): Promise<OpenVoiceResult | null> {
    const endpoint = this.getEndpoint();
    if (!endpoint) return null;

    try {
      let audioBlob: Blob;
      if (typeof audioBlobOrUrl === 'string') {
        if (audioBlobOrUrl.startsWith('data:') || audioBlobOrUrl.startsWith('blob:')) {
          const res = await fetch(audioBlobOrUrl);
          audioBlob = await res.blob();
        } else {
          return {
            text: audioBlobOrUrl,
            source: 'openvoice-browser',
            confidence: 0.9,
          };
        }
      } else {
        audioBlob = audioBlobOrUrl;
      }

      const formData = new FormData();
      formData.append('audio', audioBlob, 'voice.webm');
      formData.append('language', languageHint);

      const response = await fetch(endpoint, {
        method: 'POST',
        body: formData,
      });

      if (!response.ok) return null;

      const data = await response.json();
      if (!data.text) return null;

      return {
        text: data.text,
        source: 'openvoice-server',
        confidence: data.confidence ?? 0.92,
      };
    } catch (err) {
      console.warn('OpenVoice server unavailable, using browser speech:', err);
      return null;
    }
  }

  /**
   * Speak text using OpenVoice (or browser SpeechSynthesis fallback)
   */
  public static speak(text: string, lang = 'hi-IN', onEnd?: () => void): void {
    if ('speechSynthesis' in window) {
      window.speechSynthesis.cancel();
      const utterance = new SpeechSynthesisUtterance(text);
      utterance.lang = lang;
      utterance.rate = 0.95;
      if (onEnd) {
        utterance.onend = onEnd;
        utterance.onerror = onEnd;
      }
      window.speechSynthesis.speak(utterance);
    } else if (onEnd) {
      onEnd();
    }
  }

  public static stop(): void {
    if (this.recognition) {
      try {
        this.recognition.stop();
      } catch {
        // ignore
      }
      this.recognition = null;
    }
    if ('speechSynthesis' in window) {
      window.speechSynthesis.cancel();
    }
  }
}
