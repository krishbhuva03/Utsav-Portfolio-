'use client';

export type HoverVariant = 'nav' | 'button';
export type ClickVariant = 'soft' | 'cta' | 'pill';

interface SpaceChord {
  sub: number;
  pad: number[];
}

interface ProgressionNodes {
  musicGain: GainNode;
  bedGain: GainNode;
  spaceIn: GainNode;
  padTimer: number | null;
  transientVoices: Set<{ stop: () => void }>;
  active: boolean;
  disconnectGraph: () => void;
}

const PROGRESSION_TARGET_GAIN = 0.4;
const CHORD_INTERVAL_MS = 5600;

// 8-chord D Aeolian harmonic progression (~44.8s seamless loop)
const AEOLIAN_CHORDS: SpaceChord[] = [
  { sub: 73.42, pad: [146.83, 174.61, 220.0, 329.63] },        // Dm9
  { sub: 58.27, pad: [116.54, 174.61, 220.0, 293.66] },        // Bbmaj7#11
  { sub: 98.0, pad: [98.0, 174.61, 233.08, 293.66] },          // Gm11
  { sub: 65.41, pad: [130.81, 196.0, 233.08, 293.66] },        // Cadd9 / C7sus4
  { sub: 73.42, pad: [146.83, 196.0, 220.0, 261.63] },         // Dm(add11)
  { sub: 110.0, pad: [110.0, 174.61, 220.0, 261.63, 329.63] }, // Fmaj9 / A
  { sub: 98.0, pad: [98.0, 146.83, 233.08, 293.66] },          // Gm9
  { sub: 55.0, pad: [110.0, 164.81, 196.0, 261.63] },          // Am7sus4
];

declare global {
  interface Window {
    __utsavSoundEngine?: SoundEngine;
    __utsavAudioContexts?: Set<AudioContext>;
  }
}

function getContextRegistry(): Set<AudioContext> | null {
  if (typeof window === 'undefined') return null;
  if (!window.__utsavAudioContexts) {
    window.__utsavAudioContexts = new Set();
  }
  return window.__utsavAudioContexts;
}

function safeStopNode(node: AudioScheduledSourceNode): void {
  try {
    node.stop();
  } catch {}
  try {
    node.disconnect();
  } catch {}
}

function safeDisconnectNode(node: AudioNode | null): void {
  if (!node) return;
  try {
    node.disconnect();
  } catch {}
}

class SoundEngine {
  private ctx: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private fxGain: GainNode | null = null;
  private compressor: DynamicsCompressorNode | null = null;
  private tapNoiseBuffer: AudioBuffer | null = null;
  private nodes: ProgressionNodes | null = null;
  private stopTimer: number | null = null;

  private enabled = true;
  private ambientEnabled = true;
  private pageActive = true;
  private unlocked = false;
  private disposed = false;
  private stateEpoch = 0;
  private chordIndex = 0;
  private lastHoverAt = 0;
  private lastClickAt = 0;

  private getAudioContextCtor(): typeof AudioContext | null {
    if (typeof window === 'undefined') return null;
    return (
      window.AudioContext ||
      (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext ||
      null
    );
  }

  private ensureContext(): AudioContext | null {
    if (this.disposed) return null;
    if (this.ctx && this.ctx.state !== 'closed') return this.ctx;
    const Ctor = this.getAudioContextCtor();
    if (!Ctor) return null;

    let ctx: AudioContext;
    try {
      ctx = new Ctor();
    } catch {
      return null;
    }

    getContextRegistry()?.add(ctx);
    const now = ctx.currentTime;

    const compressor = ctx.createDynamicsCompressor();
    compressor.threshold.setValueAtTime(-14, now);
    compressor.knee.setValueAtTime(20, now);
    compressor.ratio.setValueAtTime(3, now);
    compressor.attack.setValueAtTime(0.006, now);
    compressor.release.setValueAtTime(0.18, now);

    // Warmth low-pass keeps hover/click SFX smooth and non-fatiguing above the music
    const fxWarmth = ctx.createBiquadFilter();
    fxWarmth.type = 'lowpass';
    fxWarmth.frequency.setValueAtTime(1850, now);
    fxWarmth.Q.setValueAtTime(0.5, now);

    const master = ctx.createGain();
    master.gain.setValueAtTime(this.enabled && this.pageActive ? 1 : 0, now);

    const fx = ctx.createGain();
    fx.gain.setValueAtTime(1.15, now);

    fx.connect(fxWarmth);
    fxWarmth.connect(master);
    master.connect(compressor);
    compressor.connect(ctx.destination);

    this.ctx = ctx;
    this.masterGain = master;
    this.fxGain = fx;
    this.compressor = compressor;
    this.tapNoiseBuffer = this.buildTapNoiseBuffer(ctx);
    return ctx;
  }

  /** Short warm brown-weighted buffer used solely for soft tactile air taps on hover/click. */
  private buildTapNoiseBuffer(ctx: AudioContext): AudioBuffer {
    const length = ctx.sampleRate;
    const buffer = ctx.createBuffer(1, length, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    let lastOut = 0;

    for (let i = 0; i < length; i++) {
      const white = Math.random() * 2 - 1;
      lastOut = (lastOut + 0.04 * white) / 1.04;
      data[i] = lastOut * 1.9;
    }

    return buffer;
  }

  private closeAllContexts(): void {
    this.forceTeardownProgression();
    if (this.stopTimer !== null) {
      window.clearTimeout(this.stopTimer);
      this.stopTimer = null;
    }

    safeDisconnectNode(this.fxGain);
    safeDisconnectNode(this.masterGain);
    safeDisconnectNode(this.compressor);

    const registry = getContextRegistry();
    if (registry) {
      registry.forEach((registeredCtx) => {
        try {
          if (registeredCtx.state !== 'closed') {
            void registeredCtx.close().catch(() => undefined);
          }
        } catch {}
      });
      registry.clear();
    } else if (this.ctx && this.ctx.state !== 'closed') {
      try {
        void this.ctx.close().catch(() => undefined);
      } catch {}
    }

    this.ctx = null;
    this.masterGain = null;
    this.fxGain = null;
    this.compressor = null;
    this.tapNoiseBuffer = null;
  }

  /** Tears down any previous HMR instance so orphaned AudioContexts never keep playing. */
  dispose(): void {
    this.disposed = true;
    this.stateEpoch += 1;
    this.enabled = false;
    this.closeAllContexts();
  }

  /** Must be called inside a user gesture (`pointerdown`, `keydown`, `click`). */
  async unlock(): Promise<boolean> {
    if (this.disposed) return false;

    const epoch = this.stateEpoch;
    if (typeof document !== 'undefined') {
      this.pageActive = !document.hidden && document.hasFocus();
    }

    if (!this.enabled || !this.pageActive) {
      this.unlocked = true;
      if (!this.enabled) {
        this.closeAllContexts();
      } else {
        this.suspendImmediately();
      }
      return false;
    }

    const ctx = this.ensureContext();
    if (!ctx) return false;

    if (ctx.state === 'running') {
      this.unlocked = true;
      this.syncMasterGain();
      this.syncAmbient();
      return true;
    }

    if (ctx.state === 'suspended') {
      try {
        await ctx.resume();
      } catch {
        return false;
      }
    }

    if (this.disposed || epoch !== this.stateEpoch || !this.enabled || !this.pageActive) {
      this.unlocked = true;
      if (!this.enabled || this.disposed) {
        this.closeAllContexts();
      } else {
        this.suspendImmediately();
      }
      return false;
    }

    const running = (ctx.state as AudioContextState) === 'running';
    this.unlocked = running;
    if (running) {
      this.syncMasterGain();
      this.syncAmbient();
    }
    return running;
  }

  async resumeIfNeeded(): Promise<boolean> {
    if (this.disposed || !this.unlocked || !this.enabled || !this.pageActive) {
      return false;
    }
    const ctx = this.ensureContext();
    if (!ctx) return false;

    const epoch = this.stateEpoch;
    if (ctx.state === 'suspended') {
      try {
        await ctx.resume();
      } catch {
        return false;
      }
    }
    if (this.disposed || epoch !== this.stateEpoch || !this.enabled || !this.pageActive) {
      if (!this.enabled || this.disposed) {
        this.closeAllContexts();
      } else {
        this.suspendImmediately();
      }
      return false;
    }
    const running = (ctx.state as AudioContextState) === 'running';
    if (running) {
      this.syncMasterGain();
      this.syncAmbient();
    }
    return running;
  }

  isUnlocked(): boolean {
    return this.unlocked;
  }

  isRunning(): boolean {
    return this.unlocked && this.ctx?.state === 'running';
  }

  /** Synchronously kills active voices and suspends AudioContext (used on tab/window switch). */
  private suspendImmediately(): void {
    this.forceTeardownProgression();
    if (this.stopTimer !== null) {
      window.clearTimeout(this.stopTimer);
      this.stopTimer = null;
    }
    if (this.ctx && this.masterGain) {
      this.masterGain.gain.cancelScheduledValues(this.ctx.currentTime);
      this.masterGain.gain.setValueAtTime(0, this.ctx.currentTime);
    }
    if (this.ctx && this.ctx.state === 'running') {
      void this.ctx.suspend().catch(() => undefined);
    }
  }

  setEnabled(next: boolean, opts?: { playCue?: boolean }): void {
    this.stateEpoch += 1;
    this.enabled = next;

    if (!next) {
      // Closing all AudioContexts guarantees zero residual audio when user turns sound off
      this.closeAllContexts();
      return;
    }

    if (!this.pageActive) return;

    void this.unlock().then((running) => {
      if (running && opts?.playCue) {
        this.playToggle(true);
      }
    });
  }

  setAmbientEnabled(next: boolean): void {
    this.ambientEnabled = next;
    if (!next) {
      this.forceTeardownProgression();
      return;
    }
    this.syncAmbient();
  }

  setPageActive(active: boolean): void {
    if (this.pageActive === active) return;
    this.stateEpoch += 1;
    this.pageActive = active;

    if (!active) {
      this.suspendImmediately();
      return;
    }

    if (this.enabled && this.unlocked) {
      void this.resumeIfNeeded();
    }
  }

  private syncMasterGain(): void {
    if (!this.ctx || !this.masterGain) return;
    const now = this.ctx.currentTime;
    const shouldSound = this.enabled && this.pageActive;
    this.masterGain.gain.cancelScheduledValues(now);
    this.masterGain.gain.setTargetAtTime(shouldSound ? 1 : 0, now, shouldSound ? 0.04 : 0.01);
  }

  private canPlayFx(): boolean {
    return (
      !this.disposed &&
      this.enabled &&
      this.pageActive &&
      this.isRunning() &&
      typeof document !== 'undefined' &&
      !document.hidden
    );
  }

  private scheduleWarmAir(opts: {
    startTime: number;
    duration: number;
    freqStart: number;
    freqEnd?: number;
    gainPeak: number;
    attack?: number;
  }): void {
    const ctx = this.ctx;
    const out = this.fxGain;
    const buffer = this.tapNoiseBuffer;
    if (!ctx || !out || !buffer) return;

    const src = ctx.createBufferSource();
    src.buffer = buffer;
    const maxOffset = Math.max(0.01, buffer.duration - opts.duration - 0.05);
    const offset = Math.random() * maxOffset;

    const filter = ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.Q.setValueAtTime(0.65, opts.startTime);
    filter.frequency.setValueAtTime(opts.freqStart, opts.startTime);
    if (opts.freqEnd && opts.freqEnd !== opts.freqStart) {
      filter.frequency.exponentialRampToValueAtTime(
        Math.max(50, opts.freqEnd),
        opts.startTime + opts.duration
      );
    }

    const attack = opts.attack ?? Math.min(0.01, opts.duration * 0.3);
    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0.0001, opts.startTime);
    gain.gain.linearRampToValueAtTime(opts.gainPeak, opts.startTime + attack);
    gain.gain.exponentialRampToValueAtTime(0.0001, opts.startTime + opts.duration);

    src.connect(filter);
    filter.connect(gain);
    gain.connect(out);

    src.start(opts.startTime, offset, opts.duration + 0.02);
    src.stop(opts.startTime + opts.duration + 0.025);
  }

  private scheduleSoftTone(opts: {
    startTime: number;
    duration: number;
    freqStart: number;
    freqEnd?: number;
    gainPeak: number;
    attack?: number;
    lowpass?: number;
  }): void {
    const ctx = this.ctx;
    const out = this.fxGain;
    if (!ctx || !out) return;

    const osc = ctx.createOscillator();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(opts.freqStart, opts.startTime);
    if (opts.freqEnd && opts.freqEnd !== opts.freqStart) {
      osc.frequency.exponentialRampToValueAtTime(
        Math.max(30, opts.freqEnd),
        opts.startTime + opts.duration
      );
    }

    const attack = opts.attack ?? Math.min(0.012, opts.duration * 0.28);
    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0.0001, opts.startTime);
    gain.gain.linearRampToValueAtTime(opts.gainPeak, opts.startTime + attack);
    gain.gain.exponentialRampToValueAtTime(0.0001, opts.startTime + opts.duration);

    if (opts.lowpass) {
      const lp = ctx.createBiquadFilter();
      lp.type = 'lowpass';
      lp.Q.setValueAtTime(0.5, opts.startTime);
      lp.frequency.setValueAtTime(opts.lowpass, opts.startTime);
      osc.connect(lp);
      lp.connect(gain);
    } else {
      osc.connect(gain);
    }

    gain.connect(out);
    osc.start(opts.startTime);
    osc.stop(opts.startTime + opts.duration + 0.02);
  }

  /** MacBook Force Touch trackpad-inspired haptic vibrate tick on hover. */
  playHover(variant: HoverVariant = 'nav'): void {
    if (!this.canPlayFx() || !this.ctx) return;
    const nowMs = performance.now();
    if (nowMs - this.lastHoverAt < 55) return;
    this.lastHoverAt = nowMs;

    const t = this.ctx.currentTime;
    const isButton = variant === 'button';

    // 1. Crisp micro-mechanical chassis edge
    this.scheduleWarmAir({
      startTime: t,
      duration: 0.008,
      freqStart: isButton ? 1150 : 1350,
      freqEnd: 420,
      gainPeak: isButton ? 0.08 : 0.065,
      attack: 0.0012,
    });

    // 2. Primary Taptic actuator vibration pulse (~160-185 Hz rapid damped drop)
    this.scheduleSoftTone({
      startTime: t,
      duration: isButton ? 0.02 : 0.016,
      freqStart: isButton ? 160 : 185,
      freqEnd: isButton ? 92 : 112,
      gainPeak: isButton ? 0.28 : 0.24,
      attack: 0.0018,
    });

    // 3. Subtle low chassis thump for physical vibration weight
    this.scheduleSoftTone({
      startTime: t,
      duration: 0.018,
      freqStart: isButton ? 92 : 102,
      freqEnd: 62,
      gainPeak: isButton ? 0.18 : 0.14,
      attack: 0.002,
    });
  }

  /** Warm rounded wooden/felt tactile click clearly balanced over the chords. */
  playClick(variant: ClickVariant = 'soft'): void {
    if (!this.canPlayFx() || !this.ctx) return;
    const nowMs = performance.now();
    if (nowMs - this.lastClickAt < 40) return;
    this.lastClickAt = nowMs;

    const t = this.ctx.currentTime;

    if (variant === 'cta') {
      this.scheduleWarmAir({
        startTime: t,
        duration: 0.036,
        freqStart: 640,
        freqEnd: 240,
        gainPeak: 0.075,
        attack: 0.007,
      });
      this.scheduleSoftTone({
        startTime: t,
        duration: 0.105,
        freqStart: 174.61,
        freqEnd: 110,
        gainPeak: 0.22,
        attack: 0.007,
      });
      this.scheduleSoftTone({
        startTime: t + 0.005,
        duration: 0.12,
        freqStart: 293.66,
        freqEnd: 261.63,
        gainPeak: 0.09,
        attack: 0.012,
        lowpass: 920,
      });
      return;
    }

    if (variant === 'pill') {
      this.scheduleWarmAir({
        startTime: t,
        duration: 0.03,
        freqStart: 680,
        freqEnd: 340,
        gainPeak: 0.052,
        attack: 0.007,
      });
      this.scheduleSoftTone({
        startTime: t,
        duration: 0.095,
        freqStart: 392,
        freqEnd: 440,
        gainPeak: 0.14,
        attack: 0.01,
        lowpass: 1050,
      });
      return;
    }

    this.scheduleWarmAir({
      startTime: t,
      duration: 0.03,
      freqStart: 620,
      freqEnd: 280,
      gainPeak: 0.062,
      attack: 0.007,
    });
    this.scheduleSoftTone({
      startTime: t,
      duration: 0.085,
      freqStart: 220,
      freqEnd: 130.81,
      gainPeak: 0.18,
      attack: 0.007,
    });
  }

  /** Warm D Aeolian chime when turning sound on. */
  playToggle(active: boolean): void {
    if (!active || !this.canPlayFx() || !this.ctx || !this.masterGain) return;
    const t = this.ctx.currentTime;
    this.masterGain.gain.cancelScheduledValues(t);
    this.masterGain.gain.setValueAtTime(1, t);
    this.scheduleSoftTone({
      startTime: t,
      duration: 0.18,
      freqStart: 293.66,
      gainPeak: 0.11,
      attack: 0.015,
    });
    this.scheduleSoftTone({
      startTime: t + 0.05,
      duration: 0.24,
      freqStart: 440,
      gainPeak: 0.1,
      attack: 0.018,
    });
  }

  syncAmbient(): void {
    const shouldPlay =
      !this.disposed &&
      this.enabled &&
      this.ambientEnabled &&
      this.pageActive &&
      this.isRunning() &&
      typeof document !== 'undefined' &&
      !document.hidden;

    if (shouldPlay) {
      this.startProgression();
    } else {
      this.forceTeardownProgression();
    }
  }

  private routeWithPan(node: AudioNode, pan: number, dest: AudioNode): void {
    if (!this.ctx || typeof this.ctx.createStereoPanner !== 'function') {
      node.connect(dest);
      return;
    }
    const panner = this.ctx.createStereoPanner();
    panner.pan.setValueAtTime(pan, this.ctx.currentTime);
    node.connect(panner);
    panner.connect(dest);
  }

  private trackVoice(nodes: ProgressionNodes, stopFn: () => void, primaryOsc: OscillatorNode): void {
    const handle = { stop: stopFn };
    nodes.transientVoices.add(handle);
    primaryOsc.onended = () => {
      nodes.transientVoices.delete(handle);
    };
  }

  private triggerChord(nodes: ProgressionNodes): void {
    const ctx = this.ctx;
    if (!ctx || this.disposed || !nodes.active || ctx.state !== 'running') return;

    const chord = AEOLIAN_CHORDS[this.chordIndex % AEOLIAN_CHORDS.length];
    this.chordIndex += 1;

    const t = ctx.currentTime + 0.04;
    const duration = 8.8;
    const attack = 2.4;

    // Chord-matched warm sub-bass swell
    const subOsc = ctx.createOscillator();
    subOsc.type = 'sine';
    subOsc.frequency.setValueAtTime(chord.sub, t);

    const subLp = ctx.createBiquadFilter();
    subLp.type = 'lowpass';
    subLp.frequency.setValueAtTime(170, t);

    const subEnv = ctx.createGain();
    subEnv.gain.setValueAtTime(0.0001, t);
    subEnv.gain.linearRampToValueAtTime(0.24, t + 2.0);
    subEnv.gain.exponentialRampToValueAtTime(0.0001, t + duration);

    subOsc.connect(subLp);
    subLp.connect(subEnv);
    subEnv.connect(nodes.bedGain);

    this.trackVoice(
      nodes,
      () => {
        safeStopNode(subOsc);
        safeDisconnectNode(subEnv);
      },
      subOsc
    );
    subOsc.start(t);
    subOsc.stop(t + duration + 0.08);

    // Lush stereo-panned Aeolian harmonic pad voices
    chord.pad.forEach((freq, i) => {
      const sineOsc = ctx.createOscillator();
      sineOsc.type = 'sine';
      sineOsc.frequency.setValueAtTime(freq, t);
      sineOsc.detune.setValueAtTime((i % 2 === 0 ? -1 : 1) * (3.5 + i * 1.3), t);

      const warmOsc = ctx.createOscillator();
      warmOsc.type = 'triangle';
      warmOsc.frequency.setValueAtTime(freq, t);
      warmOsc.detune.setValueAtTime((i % 2 === 0 ? 1 : -1) * (5 + i), t);

      const warmGain = ctx.createGain();
      warmGain.gain.setValueAtTime(0.26, t);

      const lp = ctx.createBiquadFilter();
      lp.type = 'lowpass';
      lp.frequency.setValueAtTime(420, t);
      lp.frequency.linearRampToValueAtTime(860, t + attack * 1.35);
      lp.frequency.exponentialRampToValueAtTime(360, t + duration);
      lp.Q.setValueAtTime(0.65, t);

      const env = ctx.createGain();
      env.gain.setValueAtTime(0.0001, t);
      env.gain.linearRampToValueAtTime(0.13, t + attack);
      env.gain.exponentialRampToValueAtTime(0.0001, t + duration);

      sineOsc.connect(lp);
      warmOsc.connect(warmGain);
      warmGain.connect(lp);
      lp.connect(env);

      const pan = chord.pad.length > 1 ? -0.55 + (i / (chord.pad.length - 1)) * 1.1 : 0;
      this.routeWithPan(env, pan, nodes.spaceIn);

      this.trackVoice(
        nodes,
        () => {
          safeStopNode(sineOsc);
          safeStopNode(warmOsc);
          safeDisconnectNode(env);
        },
        sineOsc
      );

      sineOsc.start(t);
      warmOsc.start(t);
      sineOsc.stop(t + duration + 0.08);
      warmOsc.stop(t + duration + 0.08);
    });
  }

  private scheduleLoop(nodes: ProgressionNodes): void {
    if (nodes.padTimer !== null) return;
    nodes.active = true;

    this.triggerChord(nodes);

    nodes.padTimer = window.setInterval(() => {
      this.triggerChord(nodes);
    }, CHORD_INTERVAL_MS);
  }

  private startProgression(): void {
    const ctx = this.ctx;
    const master = this.masterGain;
    if (!ctx || !master || this.disposed) return;

    if (this.stopTimer !== null) {
      window.clearTimeout(this.stopTimer);
      this.stopTimer = null;
    }

    const now = ctx.currentTime;
    if (this.nodes) {
      this.scheduleLoop(this.nodes);
      this.nodes.musicGain.gain.cancelScheduledValues(now);
      this.nodes.musicGain.gain.setTargetAtTime(PROGRESSION_TARGET_GAIN, now, 0.7);
      return;
    }

    const musicGain = ctx.createGain();
    musicGain.gain.setValueAtTime(0.0001, now);

    const bedGain = ctx.createGain();
    bedGain.gain.setValueAtTime(1, now);

    // Stereo cross-feedback space reverb for vast harmonic tails
    const spaceIn = ctx.createGain();
    spaceIn.gain.setValueAtTime(1, now);

    const delayL = ctx.createDelay(1.5);
    const delayR = ctx.createDelay(1.5);
    delayL.delayTime.setValueAtTime(0.42, now);
    delayR.delayTime.setValueAtTime(0.63, now);

    const fbFilterL = ctx.createBiquadFilter();
    const fbFilterR = ctx.createBiquadFilter();
    fbFilterL.type = 'lowpass';
    fbFilterR.type = 'lowpass';
    fbFilterL.frequency.setValueAtTime(980, now);
    fbFilterR.frequency.setValueAtTime(900, now);

    const fbGainL = ctx.createGain();
    const fbGainR = ctx.createGain();
    fbGainL.gain.setValueAtTime(0.46, now);
    fbGainR.gain.setValueAtTime(0.46, now);

    const wetGain = ctx.createGain();
    wetGain.gain.setValueAtTime(0.62, now);

    spaceIn.connect(bedGain);
    spaceIn.connect(delayL);
    spaceIn.connect(delayR);

    delayL.connect(fbFilterL);
    fbFilterL.connect(fbGainL);
    fbGainL.connect(delayR);

    delayR.connect(fbFilterR);
    fbFilterR.connect(fbGainR);
    fbGainR.connect(delayL);

    this.routeWithPan(fbFilterL, -0.7, wetGain);
    this.routeWithPan(fbFilterR, 0.7, wetGain);
    wetGain.connect(bedGain);

    bedGain.connect(musicGain);
    musicGain.connect(master);
    musicGain.gain.setTargetAtTime(PROGRESSION_TARGET_GAIN, now, 0.85);

    const nodes: ProgressionNodes = {
      musicGain,
      bedGain,
      spaceIn,
      padTimer: null,
      transientVoices: new Set(),
      active: true,
      disconnectGraph: () => {
        [delayL, delayR, fbFilterL, fbFilterR, fbGainL, fbGainR, wetGain].forEach(safeDisconnectNode);
      },
    };

    this.nodes = nodes;
    this.scheduleLoop(nodes);
  }

  private forceTeardownProgression(): void {
    const nodes = this.nodes;
    if (!nodes) return;
    nodes.active = false;
    if (nodes.padTimer !== null) {
      window.clearInterval(nodes.padTimer);
      nodes.padTimer = null;
    }
    nodes.transientVoices.forEach((v) => v.stop());
    nodes.transientVoices.clear();
    safeDisconnectNode(nodes.spaceIn);
    safeDisconnectNode(nodes.bedGain);
    safeDisconnectNode(nodes.musicGain);
    nodes.disconnectGraph();
    this.nodes = null;
  }
}

if (typeof window !== 'undefined' && window.__utsavSoundEngine) {
  window.__utsavSoundEngine.dispose();
}

export const soundEngine = new SoundEngine();

if (typeof window !== 'undefined') {
  window.__utsavSoundEngine = soundEngine;
}
