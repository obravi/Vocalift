// Speech-to-text abstraction.
//
// Strategy (per the product spec): prefer device-native STT.
//  - Web (expo web / PWA): the browser's Webkit SpeechRecognition API.
//  - Native builds: drop in `expo-speech-recognition` (config plugin) and this
//    module picks it up automatically via the optional require below.
//  - Anywhere STT is unavailable (Expo Go, simulators): callers fall back to
//    typed input — the RecordModal handles that with the same parse pipeline.

export interface SpeechSession {
  stop: () => void;
}

export interface SpeechCallbacks {
  onPartial?: (text: string) => void;
  onFinal: (text: string) => void;
  onError: (message: string) => void;
}

type NativeModule = {
  ExpoSpeechRecognitionModule: {
    requestPermissionsAsync: () => Promise<{ granted: boolean }>;
    start: (opts: object) => void;
    stop: () => void;
    addListener: (event: string, cb: (e: any) => void) => { remove: () => void };
  };
};

function loadNativeModule(): NativeModule | null {
  try {
    // Optional dependency — present only in dev/production builds, not Expo Go.
    // eslint-disable-next-line @typescript-eslint/no-var-requires
    return require('expo-speech-recognition');
  } catch {
    return null;
  }
}

function getWebRecognition(): any {
  const g = globalThis as any;
  const Ctor = g.SpeechRecognition ?? g.webkitSpeechRecognition;
  return Ctor ? new Ctor() : null;
}

export function isSpeechAvailable(): boolean {
  return loadNativeModule() !== null || getWebRecognition() !== null;
}

export async function startListening(cb: SpeechCallbacks): Promise<SpeechSession | null> {
  const native = loadNativeModule();
  if (native) {
    const mod = native.ExpoSpeechRecognitionModule;
    const perm = await mod.requestPermissionsAsync();
    if (!perm.granted) {
      cb.onError('Microphone permission denied');
      return null;
    }
    const subs = [
      mod.addListener('result', (e: any) => {
        const text = e?.results?.[0]?.transcript ?? '';
        if (e?.isFinal) cb.onFinal(text);
        else cb.onPartial?.(text);
      }),
      mod.addListener('error', (e: any) => cb.onError(e?.message ?? 'Speech error')),
    ];
    mod.start({ lang: 'en-IN', interimResults: true, continuous: false });
    return {
      stop: () => {
        mod.stop();
        subs.forEach((s) => s.remove());
      },
    };
  }

  const rec = getWebRecognition();
  if (rec) {
    rec.lang = 'en-IN';
    rec.interimResults = true;
    rec.continuous = false;
    let finalText = '';
    rec.onresult = (e: any) => {
      let interim = '';
      for (let i = e.resultIndex; i < e.results.length; i++) {
        const t = e.results[i][0].transcript;
        if (e.results[i].isFinal) finalText += t;
        else interim += t;
      }
      if (interim) cb.onPartial?.(finalText + interim);
    };
    rec.onend = () => {
      if (finalText) cb.onFinal(finalText.trim());
    };
    rec.onerror = (e: any) => cb.onError(e?.error ?? 'Speech error');
    rec.start();
    return { stop: () => rec.stop() };
  }

  return null; // caller shows typed-input fallback
}
