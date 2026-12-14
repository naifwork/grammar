export const SPEECH_RATES = [1.0, 0.8, 0.65] as const;

export function getEnglishVoices(): SpeechSynthesisVoice[] {
  if (typeof window === 'undefined' || !('speechSynthesis' in window)) {
    return [];
  }
  const all = window.speechSynthesis.getVoices();
  const enVoices = all.filter(v => v.lang && v.lang.toLowerCase().startsWith('en'));
  return enVoices.length ? enVoices : all;
}

export function pickDefaultVoiceIndex(voices: SpeechSynthesisVoice[]): number {
  if (!voices.length) return 0;
  const preferredIdx = voices.findIndex(
    v => v.name.includes('Google US English') || v.name.includes('Natural') || v.default
  );
  return preferredIdx >= 0 ? preferredIdx : 0;
}

export function speakEnglishText(
  text: string,
  options: { voice?: SpeechSynthesisVoice; rate: number; onUnsupported?: () => void }
): void {
  if (typeof window === 'undefined' || !('speechSynthesis' in window)) {
    options.onUnsupported?.();
    return;
  }
  window.speechSynthesis.cancel();
  const cleanText = String(text || '').replace(/\[|\]/g, '').trim();
  if (!cleanText) return;

  const utter = new SpeechSynthesisUtterance(cleanText);
  if (options.voice) {
    utter.voice = options.voice;
    utter.lang = options.voice.lang;
  } else {
    utter.lang = 'en-US';
  }
  utter.rate = options.rate;
  window.speechSynthesis.speak(utter);
}

export async function copyTextToClipboard(text: string): Promise<boolean> {
  if (typeof navigator !== 'undefined' && navigator.clipboard?.writeText) {
    try {
      await navigator.clipboard.writeText(text);
      return true;
    } catch {
      // Fallback below
    }
  }
  try {
    const temp = document.createElement('textarea');
    temp.value = text;
    temp.setAttribute('readonly', '');
    temp.style.position = 'fixed';
    temp.style.opacity = '0';
    document.body.appendChild(temp);
    temp.select();
    const ok = document.execCommand('copy');
    document.body.removeChild(temp);
    return ok;
  } catch {
    return false;
  }
}
