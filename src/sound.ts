let ctx: AudioContext | undefined;

/** Plays a short soft tone once. Never throws; blocked autoplay is ignored. */
export function playSound(url: string | undefined, volume = 0.4): void {
  const vol = Math.min(1, Math.max(0, volume));
  try {
    if (url) {
      const audio = new Audio(url);
      audio.volume = vol;
      audio.play().catch(() => undefined);
      return;
    }
    const Ctor = window.AudioContext ?? (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!Ctor) return;
    ctx = ctx ?? new Ctor();
    const c = ctx;
    void c.resume().catch(() => undefined);
    const osc = c.createOscillator();
    const gain = c.createGain();
    const t = c.currentTime;
    osc.type = "sine";
    osc.frequency.setValueAtTime(660, t);
    osc.frequency.exponentialRampToValueAtTime(880, t + 0.18);
    gain.gain.setValueAtTime(0.0001, t);
    gain.gain.exponentialRampToValueAtTime(Math.max(0.0001, vol * 0.5), t + 0.03);
    gain.gain.exponentialRampToValueAtTime(0.0001, t + 0.45);
    osc.connect(gain).connect(c.destination);
    osc.start(t);
    osc.stop(t + 0.5);
  } catch {
    /* sound is best-effort */
  }
}
