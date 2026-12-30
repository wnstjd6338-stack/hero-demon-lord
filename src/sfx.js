// 짧은 합성 효과음 (파일 없음). 첫 터치 뒤에만 소리가 납니다.
let ac = null, out = null, noiseBuf = null; const last = {};
export const sfx = {
  on: true,
  wake() { if (ac || !this.on) { ac?.resume?.(); return; } try { ac = new AudioContext(); out = ac.createDynamicsCompressor(); const g = ac.createGain(); g.gain.value = 0.5; out.connect(g).connect(ac.destination); noiseBuf = ac.createBuffer(1, ac.sampleRate * 1.6, ac.sampleRate); const d = noiseBuf.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; } catch { ac = null; } },
  set(v) { this.on = v; if (ac) (v ? ac.resume() : ac.suspend()); else if (v) this.wake(); },
  tone(f0, f1, dur, type = 'square', vol = 0.12, at = 0) { const t = ac.currentTime + at, o = ac.createOscillator(), g = ac.createGain(); o.type = type; o.frequency.setValueAtTime(f0, t); o.frequency.exponentialRampToValueAtTime(Math.max(20, f1), t + dur); g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(0.0008, t + dur); o.connect(g).connect(out); o.start(t); o.stop(t + dur); },
  hiss(freq, dur, vol = 0.12, q = 1, at = 0) { const t = ac.currentTime + at, s = ac.createBufferSource(), f = ac.createBiquadFilter(), g = ac.createGain(); s.buffer = noiseBuf; f.type = 'bandpass'; f.frequency.value = freq; f.Q.value = q; g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(0.0008, t + dur); s.connect(f).connect(g).connect(out); s.start(t, Math.random() * 0.2); s.stop(t + dur); },
  play(n, a = 0) {
    if (!ac || !this.on || ac.state !== 'running') return; const now = ac.currentTime; if (now - (last[n] ?? -1) < 0.035) return; last[n] = now;
    const T = this.tone.bind(this), H = this.hiss.bind(this), up = 2 ** (Math.min(12, a) / 12), v = 0.94 + Math.random() * 0.12;
    if (n === 'mine') { T(520 * up, 190, 0.09, 'triangle', 0.3); H(2600, 0.07, 0.25, 2); } else if (n === 'perfect') { T(880 * up, 440, 0.12, 'square', 0.1); T(1760 * up, 1700, 0.22, 'sine', 0.13, 0.02); H(3400, 0.1, 0.25, 2); }
    else if (n === 'crack') { H(1900 * v, 0.06, 0.3, 1.2); T(230 * v, 80, 0.09, 'triangle', 0.3); }
    else if (n === 'shatter') { T(150, 45, 0.16, 'triangle', 0.42); H(5200, 0.16, 0.32, 0.8); H(3100, 0.09, 0.3, 1.5); [2637, 3520, 4186, 3136].forEach((f, i) => T(f * v, f * 0.96, 0.13, 'sine', 0.06, 0.03 + i * 0.035)); }
    else if (n === 'quench') { H(5200, 0.9, 0.4, 0.5); H(2600, 1.3, 0.25, 0.6, 0.08); T(220, 70, 0.2, 'triangle', 0.2); }
    else if (n === 'miss') { T(170, 90, 0.14, 'sawtooth', 0.1); } else if (n === 'break') { H(700, 0.32, 0.45, 0.7); T(160, 50, 0.25, 'triangle', 0.35); [0, 4, 7, 12].forEach((s, i) => T(660 * 2 ** (s / 12), 640 * 2 ** (s / 12), 0.12, 'square', 0.05, 0.06 + i * 0.05)); }
    else if (n === 'make') { T(330 * v, 990, 0.16, 'sine', 0.22); T(660 * v, 1320, 0.2, 'triangle', 0.07, 0.04); H(3600, 0.12, 0.08, 1); } else if (n === 'grab') T(520 * v, 640, 0.05, 'triangle', 0.12);
    else if (n === 'void') { T(210 * v, 38, 0.2, 'sine', 0.32); H(360, 0.16, 0.16, 0.8); } else if (n === 'store') { T(784 * up, 1175 * up, 0.09, 'triangle', 0.16); T(1568 * up, 1568 * up, 0.12, 'sine', 0.07, 0.04); }
    else if (n === 'chop') { H(2500 * v, 0.022, 0.6, 5); T(1250 * v, 700, 0.03, 'square', 0.07); H(3100 * v, 0.02, 0.5, 5, 0.045); T(1500 * v, 900, 0.025, 'square', 0.06, 0.045); }
    else if (n === 'spirit') T(740, 500, 0.06, 'triangle', 0.08); else if (n === 'bellows') H(420, 0.25, 0.3, 0.8); else if (n === 'pour') { H(1200, 0.6, 0.25, 0.5); T(300, 700, 0.5, 'sine', 0.12); }
    else if (n === 'hammer') { T(1400 * up, 900, 0.25, 'triangle', 0.22); T(2210 * up, 2100, 0.3, 'sine', 0.08); H(3000, 0.05, 0.3, 2); } else if (n === 'slash') H(2800 * v, 0.06, 0.05, 1.5);
    else if (n === 'hit') { T(260 * v, 90, 0.06, 'square', 0.045); H(1500, 0.05, 0.07, 1); } else if (n === 'crit') { T(420 * v, 90, 0.1, 'square', 0.08); H(2200, 0.09, 0.13, 1); } else if (n === 'slam') { T(120, 40, 0.2, 'triangle', 0.25); H(300, 0.15, 0.2, 0.7); }
    else if (n === 'kill') T(500 * v, 1100, 0.09, 'square', 0.04); else if (n === 'hurt') T(200, 110, 0.1, 'sawtooth', 0.07); else if (n === 'buy') { T(520, 520, 0.07, 'square', 0.08); T(780, 780, 0.12, 'square', 0.08, 0.07); }
    else if (n === 'level') [0, 4, 7, 12].forEach((s, i) => T(440 * 2 ** (s / 12), 440 * 2 ** (s / 12), 0.16, 'triangle', 0.13, i * 0.07)); else if (n === 'gift') [0, 7, 12, 16, 19].forEach((s, i) => T(392 * 2 ** (s / 12), 392 * 2 ** (s / 12), 0.3, 'triangle', 0.14, i * 0.09));
    else if (n === 'fever') { [0, 4, 7, 12, 16, 19, 24].forEach((s, i) => T(523 * 2 ** (s / 12), 523 * 2 ** (s / 12), 0.2, 'square', 0.08, i * 0.045)); T(90, 360, 0.45, 'sawtooth', 0.12); H(4200, 0.5, 0.25, 0.6, 0.12); } else if (n === 'won') [0, 4, 7, 12, 7, 12, 16, 24].forEach((s, i) => T(330 * 2 ** (s / 12), 330 * 2 ** (s / 12), 0.4, 'triangle', 0.16, i * 0.14)); else if (n === 'tap') T(600, 500, 0.04, 'square', 0.04);
  },
};
