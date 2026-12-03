"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from "react";

type SoundKind = "click" | "tick" | "open";

type Prefs = {
  soundOn: boolean;
  toggleSound: () => void;
  /** Lights off = the whole site stays in theatre mode. */
  lightsOff: boolean;
  toggleLights: () => void;
  play: (kind: SoundKind) => void;
  /** Projector hum while the showreel is on screen (only when sound is on). */
  setHum: (on: boolean) => void;
};

const PrefsCtx = createContext<Prefs | null>(null);

export function usePrefs() {
  const ctx = useContext(PrefsCtx);
  if (!ctx) throw new Error("usePrefs must be used inside <PreferencesProvider>");
  return ctx;
}

const SOUND_KEY = "surya-sound";
const LIGHTS_KEY = "surya-lights";

/** Brown noise buffer for the projector hum. */
function brownNoise(ctx: AudioContext, seconds = 2) {
  const buffer = ctx.createBuffer(1, ctx.sampleRate * seconds, ctx.sampleRate);
  const data = buffer.getChannelData(0);
  let last = 0;
  for (let i = 0; i < data.length; i++) {
    const white = Math.random() * 2 - 1;
    last = (last + 0.02 * white) / 1.02;
    data[i] = last * 3.5;
  }
  return buffer;
}

export function PreferencesProvider({ children }: { children: ReactNode }) {
  const [soundOn, setSoundOn] = useState(false);
  const [lightsOff, setLightsOff] = useState(false);
  const audio = useRef<AudioContext | null>(null);
  const hum = useRef<{ src: AudioBufferSourceNode; gain: GainNode; lfo: OscillatorNode } | null>(null);
  const humWanted = useRef(false);
  const lastTick = useRef(0);

  // Restore saved choices.
  useEffect(() => {
    /* eslint-disable react-hooks/set-state-in-effect -- one-time sync from localStorage on mount */
    setSoundOn(localStorage.getItem(SOUND_KEY) === "on");
    setLightsOff(localStorage.getItem(LIGHTS_KEY) === "off");
    /* eslint-enable react-hooks/set-state-in-effect */
  }, []);

  useEffect(() => {
    document.documentElement.dataset.lights = lightsOff ? "off" : "auto";
  }, [lightsOff]);

  const ctx = useCallback(() => {
    if (!audio.current) audio.current = new AudioContext();
    if (audio.current.state === "suspended") audio.current.resume().catch(() => {});
    return audio.current;
  }, []);

  const stopHum = useCallback(() => {
    const h = hum.current;
    if (!h || !audio.current) return;
    const t = audio.current.currentTime;
    h.gain.gain.cancelScheduledValues(t);
    h.gain.gain.setTargetAtTime(0, t, 0.25);
    window.setTimeout(() => {
      h.src.stop();
      h.lfo.stop();
    }, 1200);
    hum.current = null;
  }, []);

  const startHum = useCallback(() => {
    if (hum.current) return;
    const ac = ctx();
    const src = ac.createBufferSource();
    src.buffer = brownNoise(ac);
    src.loop = true;
    const filter = ac.createBiquadFilter();
    filter.type = "lowpass";
    filter.frequency.value = 420;
    const gain = ac.createGain();
    gain.gain.value = 0;
    // A 24 Hz flutter, like a projector shutter.
    const lfo = ac.createOscillator();
    lfo.frequency.value = 24;
    const lfoGain = ac.createGain();
    lfoGain.gain.value = 0.012;
    lfo.connect(lfoGain).connect(gain.gain);
    src.connect(filter).connect(gain).connect(ac.destination);
    src.start();
    lfo.start();
    gain.gain.setTargetAtTime(0.035, ac.currentTime, 0.4);
    hum.current = { src, gain, lfo };
  }, [ctx]);

  const play = useCallback(
    (kind: SoundKind) => {
      if (!soundOn) return;
      if (kind === "tick") {
        const now = performance.now();
        if (now - lastTick.current < 90) return;
        lastTick.current = now;
      }
      const ac = ctx();
      const t = ac.currentTime;
      const osc = ac.createOscillator();
      const g = ac.createGain();
      const spec = { click: [1250, 0.05, 0.06], tick: [2400, 0.018, 0.025], open: [520, 0.07, 0.18] }[kind];
      osc.type = kind === "open" ? "triangle" : "sine";
      osc.frequency.setValueAtTime(spec[0], t);
      if (kind === "open") osc.frequency.exponentialRampToValueAtTime(880, t + spec[2]);
      g.gain.setValueAtTime(0, t);
      g.gain.linearRampToValueAtTime(spec[1], t + 0.004);
      g.gain.exponentialRampToValueAtTime(0.0001, t + spec[2]);
      osc.connect(g).connect(ac.destination);
      osc.start(t);
      osc.stop(t + spec[2] + 0.02);
    },
    [soundOn, ctx],
  );

  const setHum = useCallback(
    (on: boolean) => {
      humWanted.current = on;
      if (on && soundOn) startHum();
      else stopHum();
    },
    [soundOn, startHum, stopHum],
  );

  const toggleSound = useCallback(() => {
    const next = !soundOn;
    setSoundOn(next);
    localStorage.setItem(SOUND_KEY, next ? "on" : "off");
    if (next) {
      ctx();
      if (humWanted.current) startHum();
    } else stopHum();
  }, [soundOn, ctx, startHum, stopHum]);

  const toggleLights = useCallback(() => {
    const next = !lightsOff;
    setLightsOff(next);
    localStorage.setItem(LIGHTS_KEY, next ? "off" : "auto");
  }, [lightsOff]);

  useEffect(() => () => stopHum(), [stopHum]);

  const value = useMemo(
    () => ({ soundOn, toggleSound, lightsOff, toggleLights, play, setHum }),
    [soundOn, toggleSound, lightsOff, toggleLights, play, setHum],
  );
  return <PrefsCtx.Provider value={value}>{children}</PrefsCtx.Provider>;
}
