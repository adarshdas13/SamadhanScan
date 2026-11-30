// OpenWhisper / OpenAI Whisper API Integration Service
// Supports:
// 1. OpenAI Whisper API (https://api.openai.com/v1/audio/transcriptions)
// 2. Self-hosted Open-Whisper / Faster-Whisper endpoints
// 3. Fallback to Wispr Flow & Edge browser models

export interface WhisperConfig {
  apiKey: string;
  endpoint: string;
  model: string;
  temperature: number;
  prompt: string;
}

export interface WhisperTranscriptionResult {
  text: string;
  detectedLanguage?: string;
  duration?: number;
  provider: 'openai-whisper' | 'custom-whisper' | 'wispr-flow' | 'edge-fallback';
}

const STORAGE_WHISPER_KEY = 'samadhanscan_whisper_key';
const STORAGE_WHISPER_ENDPOINT = 'samadhanscan_whisper_endpoint';
const STORAGE_WHISPER_MODEL = 'samadhanscan_whisper_model';

export class OpenWhisperService {
  private static defaultEndpoint = 'https://api.openai.com/v1/audio/transcriptions';
  private static defaultModel = 'whisper-1';

  // Indian civic domain prompt to guide Whisper towards regional vocabulary
  private static defaultPrompt = 
    'Municipal civic complaints in India: potholes, sadak, gadda, paani leak, neeru, nala, gutter, garbage, kachra, stray dogs, bijli streetlight, Mysore, Bangalore.';

  public static getApiKey(): string {
    return (
      localStorage.getItem(STORAGE_WHISPER_KEY) ||
      (import.meta.env.VITE_OPENAI_WHISPER_API_KEY as string) ||
      (import.meta.env.VITE_WISPR_FLOW_API_KEY as string) ||
      ''
    );
  }

  public static setApiKey(key: string): void {
    if (key.trim()) {
      localStorage.setItem(STORAGE_WHISPER_KEY, key.trim());
    } else {
      localStorage.removeItem(STORAGE_WHISPER_KEY);
    }
  }

  public static getEndpoint(): string {
    return (
      localStorage.getItem(STORAGE_WHISPER_ENDPOINT) ||
      (import.meta.env.VITE_WHISPER_ENDPOINT as string) ||
      this.defaultEndpoint
    );
  }

  public static setEndpoint(url: string): void {
    if (url.trim()) {
      localStorage.setItem(STORAGE_WHISPER_ENDPOINT, url.trim());
    } else {
      localStorage.removeItem(STORAGE_WHISPER_ENDPOINT);
    }
  }

  public static getModel(): string {
    return localStorage.getItem(STORAGE_WHISPER_MODEL) || this.defaultModel;
  }

  public static setModel(model: string): void {
    localStorage.setItem(STORAGE_WHISPER_MODEL, model.trim());
  }

  /**
   * Transcribe audio blob using Whisper API (OpenAI or custom Whisper server)
   */
  public static async transcribe(
    audioBlobOrUrl: Blob | string,
    languageHint?: string
  ): Promise<WhisperTranscriptionResult | null> {
    const apiKey = this.getApiKey();
    const endpoint = this.getEndpoint();
    const model = this.getModel();

    try {
      let audioBlob: Blob;

      if (typeof audioBlobOrUrl === 'string') {
        if (audioBlobOrUrl.startsWith('data:')) {
          // Data URL to Blob
          const res = await fetch(audioBlobOrUrl);
          audioBlob = await res.blob();
        } else if (audioBlobOrUrl.startsWith('blob:')) {
          const res = await fetch(audioBlobOrUrl);
          audioBlob = await res.blob();
        } else {
          // If plain text string passed in, return as edge result
          return {
            text: audioBlobOrUrl,
            provider: 'edge-fallback'
          };
        }
      } else {
        audioBlob = audioBlobOrUrl;
      }

      // Check if we have an API key or custom endpoint
      const isCustomWhisper = !endpoint.includes('api.openai.com');
      if (!apiKey && !isCustomWhisper) {
        console.log('No Whisper API key configured; using browser live transcript / edge fallback.');
        return null;
      }

      const formData = new FormData();
      formData.append('file', audioBlob, 'audio.webm');
      formData.append('model', model);
      formData.append('prompt', this.defaultPrompt);
      if (languageHint && languageHint !== 'auto') {
        formData.append('language', languageHint);
      }

      const headers: Record<string, string> = {};
      if (apiKey) {
        headers['Authorization'] = `Bearer ${apiKey}`;
      }

      const response = await fetch(endpoint, {
        method: 'POST',
        headers,
        body: formData
      });

      if (!response.ok) {
        const errorText = await response.text();
        console.warn(`Whisper API error (${response.status}):`, errorText);
        return null;
      }

      const data = await response.json();
      return {
        text: data.text || '',
        detectedLanguage: data.language || languageHint,
        duration: data.duration,
        provider: isCustomWhisper ? 'custom-whisper' : 'openai-whisper'
      };
    } catch (err) {
      console.warn('Whisper transcription request failed, using edge transcript:', err);
      return null;
    }
  }
}
