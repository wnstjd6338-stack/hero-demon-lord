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
    else if (n === 'store') { T(784 * up, 1175 * up, 0.09, 'triangle', 0.16); T(1568 * up, 1568 * up, 0.12, 'sine', 0.07, 0.04); }
    else if (n === 'poke') { H(1700 * v, 0.05, 0.3, 1.2); T(260 * v, 90, 0.07, 'triangle', 0.26); T(1240 * up, 1100 * up, 0.08, 'sine', 0.05); }
    else if (n === 'zap') { H(5200, 0.05, 0.3, 0.8); H(1300 * v, 0.14, 0.24, 0.7, 0.02); T(900 * v, 60, 0.13, 'sawtooth', 0.05); T(140, 45, 0.14, 'triangle', 0.28, 0.02); }
    else if (n === 'gem') { const p = [2093, 2349, 2637, 3136][Math.floor(Math.random() * 4)]; T(p, p * 0.98, 0.14, 'sine', 0.06, 0.02); }
    else if (n === 'boom') { T(130 * v, 28, 0.42, 'triangle', 0.5); H(260, 0.4, 0.5, 0.6); H(2400, 0.12, 0.2, 0.8); } else if (n === 'rumble') { H(180, 0.4, 0.4, 0.6); T(90, 40, 0.3, 'triangle', 0.2); }
    else if (n === 'crash') { H(150, 1, 0.6, 0.5); H(900, 0.7, 0.25, 0.5, 0.05); T(110, 30, 0.8, 'triangle', 0.4); [0, 4, 7, 12, 16].forEach((q, i) => T(523 * 2 ** (q / 12), 523 * 2 ** (q / 12), 0.25, 'sine', 0.08, 0.35 + i * 0.07)); }
    else if (n === 'chisel') { const k = v * (1 - a * 0.012); [1480, 2310, 3520].forEach((q, i) => T(q * k, q * k * 0.98, 0.16 - i * 0.03, i ? 'sine' : 'triangle', 0.1 - i * 0.02)); T(210 * k, 70, 0.1, 'triangle', 0.34); H(1900, 0.07, 0.3, 1); }
    else if (n === 'smash') { [1180, 1870, 2790].forEach((q, i) => T(q * v, q * v * 0.97, 0.34 - i * 0.06, i ? 'sine' : 'triangle', 0.11 - i * 0.02)); T(150 * v, 34, 0.32, 'triangle', 0.55); H(520, 0.24, 0.5, 0.6); H(4200, 0.09, 0.34, 0.8); }
    else if (n === 'thunder') {                              // 묵직한 일격: 낮은 울림, 몸통, 쇳소리, 바위 깨지는 소리, 늦게 오는 메아리를 겹칩니다
      T(88, 26, 1.1, 'sine', 0.95); T(150, 34, 0.42, 'triangle', 0.8); T(64, 40, 0.6, 'square', 0.14); H(110, 0.9, 0.8, 0.6); H(420, 0.3, 0.6, 0.6); H(2600, 0.09, 0.5, 0.7); H(6000, 0.05, 0.4, 0.7);
      [640, 965, 1420, 2210].forEach((q, i) => T(q * v, q * v * 0.97, 0.75 - i * 0.12, i ? 'sine' : 'triangle', 0.12 - i * 0.02)); [0.16, 0.22, 0.3, 0.41].forEach((q, i) => H(900 - i * 160, 0.12, 0.42 - i * 0.07, 0.8, q)); T(70, 24, 0.9, 'sine', 0.6, 0.17); H(140, 1.2, 0.4, 0.5, 0.2);
    }
    else if (n === 'whirl') { H(700, 0.2, 0.3, 0.7); H(1500, 0.24, 0.3, 0.8, 0.14); H(2600, 0.2, 0.3, 0.9, 0.3); T(160, 620, 0.42, 'triangle', 0.12); }
    else if (n === 'leap') { T(240, 900, 0.32, 'triangle', 0.14); H(1400, 0.35, 0.16, 0.7); } else if (n === 'forge') { [0, 0.16, 0.32].forEach((q, i) => { T(1400 * (1 + i * 0.12), 900, 0.22, 'triangle', 0.2, q); H(3000, 0.05, 0.28, 2, q); }); }
    else if (n === 'clang') { const k = v * (0.9 + a * 0.02); [1180, 1870, 2790, 3960].forEach((q, i) => T(q * k, q * k * 0.985, 0.3 - i * 0.05, i ? 'sine' : 'triangle', 0.1 - i * 0.018)); H(6200, 0.05, 0.3, 0.7); H(3400, 0.16, 0.08, 0.6, 0.03); }
    else if (n === 'big') { T(180 * v, 32, 0.34, 'triangle', 0.55); H(420, 0.26, 0.5, 0.6); H(3600, 0.09, 0.32, 0.8); T(1568, 1175, 0.16, 'square', 0.05, 0.01); }
    else if (n === 'jackpot') { H(4200, 0.5, 0.3, 0.6); T(150, 40, 0.3, 'triangle', 0.45); [0, 4, 7, 12, 16, 19, 24].forEach((q, i) => T(659 * 2 ** (q / 12), 659 * 2 ** (q / 12), 0.26, i % 2 ? 'sine' : 'triangle', 0.12, 0.04 + i * 0.055)); }
    else if (n === 'pick') T(1900 * v, 1500, 0.04, 'triangle', 0.045); else if (n === 'bellows') H(420, 0.25, 0.3, 0.8); else if (n === 'pour') { H(1200, 0.6, 0.25, 0.5); T(300, 700, 0.5, 'sine', 0.12); }
    else if (n === 'hammer') { T(1400 * up, 900, 0.25, 'triangle', 0.22); T(2210 * up, 2100, 0.3, 'sine', 0.08); H(3000, 0.05, 0.3, 2); } else if (n === 'slash') H(2800 * v, 0.06, 0.05, 1.5);
    else if (n === 'hit') { T(260 * v, 90, 0.06, 'square', 0.045); H(1500, 0.05, 0.07, 1); } else if (n === 'crit') { T(420 * v, 90, 0.1, 'square', 0.08); H(2200, 0.09, 0.13, 1); } else if (n === 'slam') { T(120, 40, 0.2, 'triangle', 0.25); H(300, 0.15, 0.2, 0.7); }
    else if (n === 'kill') T(500 * v, 1100, 0.09, 'square', 0.04); else if (n === 'hurt') T(200, 110, 0.1, 'sawtooth', 0.07); else if (n === 'buy') { T(520, 520, 0.07, 'square', 0.08); T(780, 780, 0.12, 'square', 0.08, 0.07); }
    else if (n === 'level') [0, 4, 7, 12].forEach((s, i) => T(440 * 2 ** (s / 12), 440 * 2 ** (s / 12), 0.16, 'triangle', 0.13, i * 0.07)); else if (n === 'gift') [0, 7, 12, 16, 19].forEach((s, i) => T(392 * 2 ** (s / 12), 392 * 2 ** (s / 12), 0.3, 'triangle', 0.14, i * 0.09));
  },
};
