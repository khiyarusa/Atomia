export type SoundName = "pop" | "bond" | "correct" | "wrong" | "mix" | "fanfare" | "soft" | "break" | "bubble" | "spark";
const SOUND_KEY = "atomia.sound";
let audioContext: AudioContext | null = null;
export function loadSoundEnabled(): boolean {
  if (typeof localStorage === "undefined") return false;
  try { return localStorage.getItem(SOUND_KEY) === "on"; } catch { return false; }
}
export function saveSoundEnabled(enabled: boolean): void {
  if (typeof localStorage === "undefined") return;
  try { localStorage.setItem(SOUND_KEY, enabled ? "on" : "off"); } catch { /* ignore */ }
}
const TONES: Record<SoundName, Array<[number, number]>> = {
  pop: [[520, 0.06]], bond: [[380, 0.05], [520, 0.05]], correct: [[660, 0.08], [880, 0.1]],
  wrong: [[260, 0.1], [200, 0.12]], mix: [[420, 0.06], [620, 0.08], [780, 0.1]],
  fanfare: [[523, 0.08], [659, 0.08], [784, 0.12], [1047, 0.16]], soft: [[440, 0.05]],
  break: [[320, 0.05], [220, 0.09]], bubble: [[600, 0.04], [720, 0.05], [820, 0.06]], spark: [[880, 0.04], [1180, 0.07]]
};
export function playSound(name: SoundName): boolean {
  if (!loadSoundEnabled()) return false;
  if (typeof window === "undefined") return false;
  try {
    const AudioCtor = window.AudioContext ?? (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtor) return false;
    audioContext = audioContext ?? new AudioCtor();
    const now = audioContext.currentTime; let offset = 0;
    for (const [frequency, duration] of TONES[name]) {
      const oscillator = audioContext.createOscillator(); const gain = audioContext.createGain();
      oscillator.type = "sine"; oscillator.frequency.value = frequency;
      gain.gain.setValueAtTime(0.0001, now + offset);
      gain.gain.exponentialRampToValueAtTime(0.06, now + offset + 0.01);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + offset + duration);
      oscillator.connect(gain); gain.connect(audioContext.destination);
      oscillator.start(now + offset); oscillator.stop(now + offset + duration + 0.02);
      offset += duration * 0.9;
    }
    return true;
  } catch { return false; }
}
