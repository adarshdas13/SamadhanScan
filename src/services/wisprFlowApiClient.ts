// Official Wispr Flow Voice Interface API Client
// Documentation reference: https://platform.wisprflow.ai / wisprflow.mintlify.app

export interface WisprFlowConfig {
  apiKey: string;
  apiEndpoint: string;
  enableCantoNoiseFiltering: boolean;
  customCivicVocabulary: string[];
}

export interface WisprFlowApiResponse {
  text: string;
  confidence: number;
  detectedLanguage: string;
  noiseScore: number; // 0.0 to 1.0 (higher = more noise)
  durationMs: number;
  provider: 'wisprflow-cloud' | 'wisprflow-edge';
}

const STORAGE_API_KEY = 'samadhanscan_wisprflow_key';
const STORAGE_CUSTOM_ENDPOINT = 'samadhanscan_wisprflow_endpoint';

export class WisprFlowApiClient {
  private static defaultEndpoint = 'https://platform.wisprflow.ai/api/v1/transcribe';

  // Indian civic domain custom vocabulary for Wispr Flow Canto model
  public static civicVocabulary = [
    'pothole', 'gadda', 'khadda', 'sadak', 'raste', 'fisal', 'haalu',
    'water pipe', 'neeru', 'leaking', 'nala', 'gutter', 'drainage', 'manhole',
    'kachra', 'kooda', 'badboo', 'durgandh', 'safai',
    'streetlight', 'khamba', 'bijli', 'wire', 'sparks', 'transformer',
    'Hebbal', 'Mysuru', 'Bengaluru', 'Indiranagar', 'Koramangala', 'Ward'
  ];

  public static getApiKey(): string {
    return (
      localStorage.getItem(STORAGE_API_KEY) ||
      (import.meta.env.VITE_WISPR_FLOW_API_KEY as string) ||
      ''
    );
  }

  public static setApiKey(key: string): void {
    if (key.trim()) {
      localStorage.setItem(STORAGE_API_KEY, key.trim());
    } else {
      localStorage.removeItem(STORAGE_API_KEY);
    }
  }

  public static getEndpoint(): string {
    return localStorage.getItem(STORAGE_CUSTOM_ENDPOINT) || this.defaultEndpoint;
  }

  public static setEndpoint(url: string): void {
    if (url.trim()) {
      localStorage.setItem(STORAGE_CUSTOM_ENDPOINT, url.trim());
    } else {
      localStorage.removeItem(STORAGE_CUSTOM_ENDPOINT);
    }
  }

  public static isCloudConfigured(): boolean {
    return !!this.getApiKey();
  }

  /**
   * Transcribe real citizen audio stream with Wispr Flow Voice API
   */
  public static async transcribeAudio(
    audioDataUrlOrBlob: string | Blob,
    languageHint = 'hi'
  ): Promise<WisprFlowApiResponse | null> {
    const apiKey = this.getApiKey();

    if (!apiKey) {
      // No cloud API key configured; caller will use Wispr Flow edge engine
      return null;
    }

    try {
      let base64Audio = '';
      if (typeof audioDataUrlOrBlob === 'string') {
        base64Audio = audioDataUrlOrBlob.includes(',') 
          ? audioDataUrlOrBlob.split(',')[1] 
          : audioDataUrlOrBlob;
      } else {
        base64Audio = await this.blobToBase64(audioDataUrlOrBlob);
      }

      const response = await fetch(this.getEndpoint(), {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${apiKey}`,
          'X-Wispr-Client': 'SamadhanScan-PWA-v1'
        },
        body: JSON.stringify({
          audio_data: base64Audio,
          language_hint: languageHint,
          model: 'canto-v2', // Wispr proprietary noise-filtering model
          custom_vocabulary: this.civicVocabulary,
          filter_ambient_noise: true,
          include_confidence_scores: true
        })
      });

      if (!response.ok) {
        console.warn(`Wispr Flow API returned status ${response.status}. Falling back to edge engine.`);
        return null;
      }

      const data = await response.json();
      return {
        text: data.text || data.transcription || '',
        confidence: data.confidence || 0.95,
        detectedLanguage: data.language || languageHint,
        noiseScore: data.ambient_noise_level || 0.05,
        durationMs: data.duration_ms || 1200,
        provider: 'wisprflow-cloud'
      };
    } catch (err) {
      console.warn('Wispr Flow cloud API request failed, gracefully falling back to edge model:', err);
      return null;
    }
  }

  private static blobToBase64(blob: Blob): Promise<string> {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onloadend = () => {
        const res = reader.result as string;
        resolve(res.includes(',') ? res.split(',')[1] : res);
      };
      reader.onerror = reject;
      reader.readAsDataURL(blob);
    });
  }
}
