// Speech recognition and audio synthesis service for SamadhanScan
// Enhanced with high-clarity Indian voice pronunciation & neural voice selection

import { TtsPronunciationEngine } from './ttsPronunciationEngine';

export type VoiceState = 'idle' | 'listening' | 'processing' | 'speaking' | 'error';

interface SpeechRecognitionEvent {
  results: {
    [index: number]: {
      [index: number]: {
        transcript: string;
      };
      isFinal: boolean;
    };
  };
}

interface IWindow extends Window {
  SpeechRecognition?: any;
  webkitSpeechRecognition?: any;
}

export class SpeechService {
  private static recognition: any = null;
  private static audioContext: AudioContext | null = null;
  private static analyser: AnalyserNode | null = null;
  private static mediaStream: MediaStream | null = null;

  public static isSupported(): boolean {
    const win = window as unknown as IWindow;
    return !!(win.SpeechRecognition || win.webkitSpeechRecognition);
  }

  public static async initAudioMetering(): Promise<{
    getAudioLevel: () => number;
    getFrequencyData: () => Uint8Array;
    stop: () => void;
  } | null> {
    try {
      if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
        return null;
      }

      this.mediaStream = await navigator.mediaDevices.getUserMedia({
        audio: {
          echoCancellation: false,
          noiseSuppression: false,
          autoGainControl: true
        }
      });

      const AudioCtx = window.AudioContext || (window as any).webkitAudioContext;
      this.audioContext = new AudioCtx();
      this.analyser = this.audioContext.createAnalyser();
      this.analyser.fftSize = 256;
      this.analyser.smoothingTimeConstant = 0.8;

      const source = this.audioContext.createMediaStreamSource(this.mediaStream);
      source.connect(this.analyser);

      const dataArray = new Uint8Array(this.analyser.frequencyBinCount);

      return {
        getAudioLevel: () => {
          if (!this.analyser) return 0;
          this.analyser.getByteFrequencyData(dataArray);
          let sum = 0;
          for (let i = 0; i < dataArray.length; i++) {
            sum += dataArray[i];
          }
          const avg = sum / dataArray.length;
          return Math.min(100, Math.round((avg / 128) * 100));
        },
        getFrequencyData: () => {
          if (!this.analyser) return new Uint8Array(0);
          this.analyser.getByteFrequencyData(dataArray);
          return dataArray;
        },
        stop: () => {
          if (this.mediaStream) {
            this.mediaStream.getTracks().forEach(track => track.stop());
            this.mediaStream = null;
          }
          if (this.audioContext && this.audioContext.state !== 'closed') {
            this.audioContext.close();
            this.audioContext = null;
          }
        }
      };
    } catch (err) {
      console.warn('Microphone audio metering not available:', err);
      return null;
    }
  }

  public static startLiveRecognition(
    onTranscript: (text: string, isFinal: boolean) => void,
    onError: (err: string) => void,
    lang = 'hi-IN'
  ): () => void {
    const win = window as unknown as IWindow;
    const SpeechRec = win.SpeechRecognition || win.webkitSpeechRecognition;

    if (!SpeechRec) {
      onError('Browser does not support SpeechRecognition.');
      return () => {};
    }

    try {
      this.recognition = new SpeechRec();
      this.recognition.continuous = true;
      this.recognition.interimResults = true;
      this.recognition.lang = lang;

      let accumulatedFinal = '';

      this.recognition.onresult = (event: any) => {
        let interimTranscript = '';
        const startIndex = event.resultIndex || 0;

        for (let i = startIndex; i < event.results.length; i++) {
          const item = event.results[i];
          if (item.isFinal) {
            accumulatedFinal += (accumulatedFinal ? ' ' : '') + item[0].transcript.trim();
          } else {
            interimTranscript += item[0].transcript;
          }
        }

        const fullCurrent = (accumulatedFinal + (interimTranscript ? ' ' + interimTranscript : '')).trim();
        onTranscript(fullCurrent, !!accumulatedFinal);
      };

      this.recognition.onerror = (event: any) => {
        if (event.error === 'no-speech') {
          onError('Koi aawaz sunayi nahi di.');
        } else {
          onError(event.error);
        }
      };

      this.recognition.start();

      return () => {
        if (this.recognition) {
          try {
            this.recognition.stop();
          } catch (e) {
            // ignore
          }
        }
      };
    } catch (e: any) {
      onError(e.message || 'Failed to start microphone');
      return () => {};
    }
  }

  /**
   * Speak with high-clarity Indian neural pronunciation
   * Automatically selects the best Indian neural voice and modulates cadence
   */
  public static speak(
    text: string, 
    onEnd?: () => void,
    lang = 'hi-IN'
  ): void {
    if (!('speechSynthesis' in window)) {
      if (onEnd) onEnd();
      return;
    }

    window.speechSynthesis.cancel();

    const pref = TtsPronunciationEngine.getPreference();
    const utterance = new SpeechSynthesisUtterance(text);
    
    // Cadence optimization: slightly relaxed pace (0.88x) gives crystal clear Indian pronunciation
    utterance.rate = pref.speechRate || 0.88;
    utterance.pitch = pref.pitch || 1.02;

    const bestVoice = TtsPronunciationEngine.getBestIndianVoice(lang);
    if (bestVoice) {
      utterance.voice = bestVoice;
      utterance.lang = bestVoice.lang;
    } else {
      utterance.lang = lang;
    }

    utterance.onend = () => {
      if (onEnd) onEnd();
    };

    utterance.onerror = (e) => {
      console.warn('TTS error:', e);
      if (onEnd) onEnd();
    };

    window.speechSynthesis.speak(utterance);
  }

  public static stopSpeaking(): void {
    if ('speechSynthesis' in window) {
      window.speechSynthesis.cancel();
    }
  }

  public static playChime(type: 'success' | 'alert' | 'beep' | 'noise'): void {
    try {
      const AudioCtx = window.AudioContext || (window as any).webkitAudioContext;
      const ctx = new AudioCtx();
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();

      osc.connect(gain);
      gain.connect(ctx.destination);

      if (type === 'success') {
        osc.frequency.setValueAtTime(523.25, ctx.currentTime);
        osc.frequency.exponentialRampToValueAtTime(783.99, ctx.currentTime + 0.15);
        gain.gain.setValueAtTime(0.3, ctx.currentTime);
        gain.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + 0.35);
        osc.start();
        osc.stop(ctx.currentTime + 0.35);
      } else if (type === 'alert') {
        osc.frequency.setValueAtTime(440, ctx.currentTime);
        osc.frequency.setValueAtTime(330, ctx.currentTime + 0.12);
        gain.gain.setValueAtTime(0.3, ctx.currentTime);
        gain.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + 0.3);
        osc.start();
        osc.stop(ctx.currentTime + 0.3);
      } else if (type === 'noise') {
        osc.type = 'sawtooth';
        osc.frequency.setValueAtTime(120, ctx.currentTime);
        gain.gain.setValueAtTime(0.4, ctx.currentTime);
        gain.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + 0.4);
        osc.start();
        osc.stop(ctx.currentTime + 0.4);
      } else {
        osc.frequency.setValueAtTime(659.25, ctx.currentTime);
        gain.gain.setValueAtTime(0.2, ctx.currentTime);
        gain.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + 0.15);
        osc.start();
        osc.stop(ctx.currentTime + 0.15);
      }
    } catch (e) {
      // AudioContext fallback
    }
  }

  public static isApprovalUtterance(text: string): boolean {
    const t = text.toLowerCase().trim();
    return (
      t.includes('haan') ||
      t.includes('bhej') ||
      t.includes('yes') ||
      t.includes('send') ||
      t.includes('theek') ||
      t.includes('confirm') ||
      t.includes('sari') ||
      t.includes('kalisi') ||
      t.includes('forward')
    );
  }
}
