// Procedural Sound Synthesizer & Soundscape Engine for "Our Story"
// Uses Web Audio API for zero-lag, offline-ready, organic Ghibli-inspired soundscapes

class SoundManager {
  private ctx: AudioContext | null = null;
  private musicGain: GainNode | null = null;
  private sfxGain: GainNode | null = null;
  private masterGain: GainNode | null = null;
  
  private riverNoiseNode: AudioNode | null = null;
  private windNoiseNode: AudioNode | null = null;
  private rainNoiseNode: AudioNode | null = null;
  private birdTimer: any = null;
  private melodyTimer: any = null;

  private isEnabled: boolean = false;
  private musicVol: number = 0.5;
  private sfxVol: number = 0.7;
  private isRaining: boolean = false;

  private audioElem: HTMLAudioElement | null = null;
  private customTrackUrl: string = '';

  private init() {
    if (this.ctx) return;
    const AudioContextClass = window.AudioContext || (window as any).webkitAudioContext;
    if (!AudioContextClass) return;
    this.ctx = new AudioContextClass();

    this.masterGain = this.ctx.createGain();
    this.masterGain.gain.value = 1.0;
    this.masterGain.connect(this.ctx.destination);

    this.musicGain = this.ctx.createGain();
    this.musicGain.gain.value = this.musicVol;
    this.musicGain.connect(this.masterGain);

    this.sfxGain = this.ctx.createGain();
    this.sfxGain.gain.value = this.sfxVol;
    this.sfxGain.connect(this.masterGain);
  }

  public setCustomMusicTrack(url: string, isPlaying: boolean) {
    this.customTrackUrl = url;
    if (!url) {
      if (this.audioElem) {
        this.audioElem.pause();
      }
      return;
    }

    if (!this.audioElem) {
      this.audioElem = new Audio();
      this.audioElem.loop = true;
      this.audioElem.crossOrigin = 'anonymous';
    }

    if (this.audioElem.src !== url) {
      this.audioElem.src = url;
    }

    this.audioElem.volume = this.musicVol;

    if (this.isEnabled && isPlaying) {
      this.audioElem.play().catch((err) => {
        console.log('Autoplay deferred until first user click:', err);
      });
    } else {
      this.audioElem.pause();
    }
  }

  public setEnabled(enabled: boolean) {
    this.isEnabled = enabled;
    if (enabled) {
      this.init();
      if (this.ctx && this.ctx.state === 'suspended') {
        this.ctx.resume();
      }
      this.startAmbientSoundscape();
      this.startMelodyLoop();

      if (this.audioElem && this.customTrackUrl) {
        this.audioElem.volume = this.musicVol;
        this.audioElem.play().catch(() => {});
      }
    } else {
      this.stopAmbientSoundscape();
      this.stopMelodyLoop();
      if (this.audioElem) {
        this.audioElem.pause();
      }
    }
  }

  public setVolumes(music: number, sfx: number) {
    this.musicVol = music;
    this.sfxVol = sfx;
    if (this.musicGain) this.musicGain.gain.value = music;
    if (this.sfxGain) this.sfxGain.gain.value = sfx;
    if (this.audioElem) this.audioElem.volume = music;
  }

  public setRain(raining: boolean) {
    this.isRaining = raining;
    if (this.isEnabled && this.ctx) {
      if (raining) {
        this.startRainSound();
      } else {
        this.stopRainSound();
      }
    }
  }

  // --- Sound Effects ---

  // Play crystalline chime when near orb or clicking orb
  public playOrbChime() {
    if (!this.isEnabled || !this.ctx || !this.sfxGain) return;
    const now = this.ctx.currentTime;
    const freqs = [523.25, 659.25, 783.99, 1046.50, 1318.51]; // C E G C E pentatonic
    
    freqs.forEach((freq, idx) => {
      const osc = this.ctx!.createOscillator();
      const gain = this.ctx!.createGain();

      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, now + idx * 0.08);

      gain.gain.setValueAtTime(0, now + idx * 0.08);
      gain.gain.linearRampToValueAtTime(0.12, now + idx * 0.08 + 0.04);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + idx * 0.08 + 1.2);

      osc.connect(gain);
      gain.connect(this.sfxGain!);

      osc.start(now + idx * 0.08);
      osc.stop(now + idx * 0.08 + 1.3);
    });
  }

  public playClickSound() {
    this.playOrbChime();
  }

  // Soft footsteps sound
  public playStepSound() {
    if (!this.isEnabled || !this.ctx || !this.sfxGain) return;
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();

    osc.type = 'sine';
    osc.frequency.setValueAtTime(140 + Math.random() * 30, now);
    osc.frequency.exponentialRampToValueAtTime(40, now + 0.08);

    gain.gain.setValueAtTime(0.03, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.08);

    osc.connect(gain);
    gain.connect(this.sfxGain);

    osc.start(now);
    osc.stop(now + 0.09);
  }

  // --- Ambient Generators ---

  private startAmbientSoundscape() {
    if (!this.ctx || !this.musicGain) return;

    // 1. River Stream (Pink/White noise with low pass filter)
    const bufferSize = this.ctx.sampleRate * 2;
    const noiseBuffer = this.ctx.createBuffer(1, bufferSize, this.ctx.sampleRate);
    const output = noiseBuffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i++) {
      output[i] = Math.random() * 2 - 1;
    }

    const whiteNoise = this.ctx.createBufferSource();
    whiteNoise.buffer = noiseBuffer;
    whiteNoise.loop = true;

    const filter = this.ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.value = 400;

    const streamGain = this.ctx.createGain();
    streamGain.gain.value = 0.04;

    whiteNoise.connect(filter);
    filter.connect(streamGain);
    streamGain.connect(this.musicGain);

    whiteNoise.start();
    this.riverNoiseNode = whiteNoise;

    // 2. Random Bird Chirps
    this.scheduleBirdChirps();

    if (this.isRaining) {
      this.startRainSound();
    }
  }

  private stopAmbientSoundscape() {
    if (this.riverNoiseNode) {
      try { (this.riverNoiseNode as any).stop(); } catch(e) {}
      this.riverNoiseNode = null;
    }
    if (this.birdTimer) {
      clearTimeout(this.birdTimer);
      this.birdTimer = null;
    }
    this.stopRainSound();
  }

  private scheduleBirdChirps() {
    if (!this.isEnabled) return;
    const delay = 4000 + Math.random() * 8000;
    this.birdTimer = setTimeout(() => {
      if (this.isEnabled && this.ctx && this.sfxGain && !this.isRaining) {
        this.playBirdChirp();
      }
      this.scheduleBirdChirps();
    }, delay);
  }

  private playBirdChirp() {
    if (!this.ctx || !this.sfxGain) return;
    const now = this.ctx.currentTime;
    const baseFreq = 2200 + Math.random() * 600;

    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();

    osc.type = 'sine';
    osc.frequency.setValueAtTime(baseFreq, now);
    osc.frequency.linearRampToValueAtTime(baseFreq + 400, now + 0.06);
    osc.frequency.linearRampToValueAtTime(baseFreq - 200, now + 0.12);

    gain.gain.setValueAtTime(0, now);
    gain.gain.linearRampToValueAtTime(0.015, now + 0.02);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.18);

    osc.connect(gain);
    gain.connect(this.sfxGain);

    osc.start(now);
    osc.stop(now + 0.2);
  }

  private startRainSound() {
    if (!this.ctx || !this.sfxGain || this.rainNoiseNode) return;
    const bufferSize = this.ctx.sampleRate * 2;
    const noiseBuffer = this.ctx.createBuffer(1, bufferSize, this.ctx.sampleRate);
    const output = noiseBuffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i++) {
      output[i] = Math.random() * 2 - 1;
    }

    const rainSource = this.ctx.createBufferSource();
    rainSource.buffer = noiseBuffer;
    rainSource.loop = true;

    const bandpass = this.ctx.createBiquadFilter();
    bandpass.type = 'bandpass';
    bandpass.frequency.value = 1200;
    bandpass.Q.value = 0.5;

    const gain = this.ctx.createGain();
    gain.gain.value = 0.06;

    rainSource.connect(bandpass);
    bandpass.connect(gain);
    gain.connect(this.sfxGain);

    rainSource.start();
    this.rainNoiseNode = rainSource;
  }

  private stopRainSound() {
    if (this.rainNoiseNode) {
      try { (this.rainNoiseNode as any).stop(); } catch(e) {}
      this.rainNoiseNode = null;
    }
  }

  // --- Relaxing Procedural Piano Melody Loop ---

  private startMelodyLoop() {
    if (this.melodyTimer) clearInterval(this.melodyTimer);
    
    // Soothing Ghibli style pentatonic chord progression (F# minor / A Major gentle notes)
    const melodyNotes = [
      261.63, 329.63, 392.00, 440.00, 523.25, 659.25, 783.99, // C4 E4 G4 A4 C5 E5 G5
      349.23, 440.00, 523.25, 698.46, // F4 A4 C5 F5
      392.00, 493.88, 587.33, 783.99, // G4 B4 D5 G5
    ];

    this.melodyTimer = setInterval(() => {
      if (!this.isEnabled || !this.ctx || !this.musicGain) return;
      if (Math.random() > 0.3) {
        const note = melodyNotes[Math.floor(Math.random() * melodyNotes.length)];
        this.playSoftPianoNote(note);
      }
    }, 1800);
  }

  private stopMelodyLoop() {
    if (this.melodyTimer) {
      clearInterval(this.melodyTimer);
      this.melodyTimer = null;
    }
  }

  private playSoftPianoNote(freq: number) {
    if (!this.ctx || !this.musicGain) return;
    const now = this.ctx.currentTime;

    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();

    osc.type = 'triangle'; // Warm soft sound
    osc.frequency.setValueAtTime(freq, now);

    // Warm envelope
    gain.gain.setValueAtTime(0, now);
    gain.gain.linearRampToValueAtTime(0.04, now + 0.1);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 2.5);

    osc.connect(gain);
    gain.connect(this.musicGain);

    osc.start(now);
    osc.stop(now + 2.6);
  }
}

export const soundManager = new SoundManager();
