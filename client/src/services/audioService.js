// 8-Bit Retro Sound Effects Synthesizer using Web Audio API
class SoundFX {
  constructor() {
    this.ctx = null;
    this.isMuted = false;
  }

  init() {
    if (!this.ctx && typeof window !== 'undefined') {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (AudioCtx) this.ctx = new AudioCtx();
    }
    if (this.ctx && this.ctx.state === 'suspended') {
      this.ctx.resume();
    }
  }

  toggleMute() {
    this.isMuted = !this.isMuted;
    return this.isMuted;
  }

  playTone(freq, type, duration, delay = 0) {
    if (this.isMuted) return;
    this.init();
    if (!this.ctx) return;

    setTimeout(() => {
      try {
        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();

        osc.type = type || 'square';
        osc.frequency.setValueAtTime(freq, this.ctx.currentTime);

        gain.gain.setValueAtTime(0.15, this.ctx.currentTime);
        gain.gain.exponentialRampToValueAtTime(0.001, this.ctx.currentTime + duration);

        osc.connect(gain);
        gain.connect(this.ctx.destination);

        osc.start();
        osc.stop(this.ctx.currentTime + duration);
      } catch (e) {
        // ignore audio policy errors
      }
    }, delay * 1000);
  }

  playFeedSound() {
    this.playTone(300, 'square', 0.08, 0);
    this.playTone(450, 'square', 0.08, 0.09);
    this.playTone(600, 'triangle', 0.1, 0.18);
  }

  playPlaySound() {
    this.playTone(523.25, 'sine', 0.08, 0);     // C5
    this.playTone(659.25, 'sine', 0.08, 0.08);  // E5
    this.playTone(783.99, 'sine', 0.12, 0.16);  // G5
    this.playTone(1046.5, 'sine', 0.15, 0.24);  // C6
  }

  playCleanSound() {
    this.playTone(800, 'triangle', 0.05, 0);
    this.playTone(1200, 'triangle', 0.05, 0.06);
    this.playTone(1600, 'triangle', 0.08, 0.12);
  }

  playSleepSound() {
    this.playTone(440, 'sine', 0.3, 0);
    this.playTone(392, 'sine', 0.3, 0.25);
    this.playTone(349.23, 'sine', 0.4, 0.5);
  }

  playHealSound() {
    this.playTone(400, 'square', 0.08, 0);
    this.playTone(600, 'square', 0.08, 0.08);
    this.playTone(800, 'square', 0.15, 0.16);
  }

  playLevelUpSound() {
    this.playTone(523.25, 'square', 0.1, 0);    // C5
    this.playTone(659.25, 'square', 0.1, 0.1);  // E5
    this.playTone(783.99, 'square', 0.1, 0.2);  // G5
    this.playTone(1046.5, 'square', 0.3, 0.3);  // C6
  }

  playGameOverSound() {
    this.playTone(400, 'sawtooth', 0.15, 0);
    this.playTone(350, 'sawtooth', 0.15, 0.15);
    this.playTone(300, 'sawtooth', 0.2, 0.3);
    this.playTone(200, 'sawtooth', 0.4, 0.5);
  }

  playButtonClick() {
    this.playTone(700, 'square', 0.03, 0);
  }

  triggerHaptic() {
    if (typeof window !== 'undefined' && 'vibrate' in navigator) {
      navigator.vibrate(40);
    }
  }
}

export const soundFX = new SoundFX();
