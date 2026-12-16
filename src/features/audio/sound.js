export function createSoundManager() {
  let context = null;
  let muted = false;

  function play(type = 'stamp') {
    if (muted) return;
    try {
      context ??= new (window.AudioContext || window.webkitAudioContext)();
      if (context.state === 'suspended') void context.resume();

      const now = context.currentTime;
      const oscillator = context.createOscillator();
      const gain = context.createGain();
      oscillator.connect(gain);
      gain.connect(context.destination);

      const frequency = type === 'bad' ? 150 : type === 'day' ? 660 : type === 'stamp' ? 240 : type === 'good' ? 520 : 330;
      oscillator.frequency.setValueAtTime(frequency, now);
      if (type === 'stamp' || type === 'bad') {
        oscillator.frequency.exponentialRampToValueAtTime(type === 'bad' ? 75 : 80, now + (type === 'bad' ? 0.28 : 0.09));
      }
      if (type === 'good') oscillator.frequency.setValueAtTime(780, now + 0.08);
      gain.gain.setValueAtTime(0.0001, now);
      gain.gain.exponentialRampToValueAtTime(0.13, now + 0.015);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + (type === 'bad' ? 0.3 : 0.16));
      oscillator.start(now);
      oscillator.stop(now + (type === 'bad' ? 0.31 : 0.18));
    } catch (error) {
      // Audio is optional; browser restrictions should never stop the game.
      console.debug('Audio unavailable:', error);
    }
  }

  return {
    play,
    setMuted(value) { muted = Boolean(value); },
    get muted() { return muted; },
  };
}
