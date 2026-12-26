(() => {
  class RetroAudio {
    constructor() {
      this.ctx = null;
      this.bgmOn = localStorage.getItem('iceclassic_bgm') !== '0';
      this.sfxOn = localStorage.getItem('iceclassic_sfx') !== '0';
      this.sfxBuffers = new Map();
      this.seqs = null;
      this.currentBgm = null;
      this.bgmTimer = null;
      this.bgmLoop = true;
      this.bgmNodes = new Set();
      this.loading = false;
    }

    init() {
      if (!this.ctx) {
        const AC = window.AudioContext || window.webkitAudioContext;
        if (!AC) return;
        this.ctx = new AC();
      }
      if (this.ctx.state === 'suspended') {
        this.ctx.resume().catch(() => {});
      }
      if (!this.loading) {
        this.loading = true;
        this.preload();
      }
    }

    async preload() {
      try {
        const r = await fetch('assets/audio/bgm_seqs.json');
        if (r.ok) this.seqs = await r.json();
      } catch {}
      const sfxList = [
        'belch','bird','boom','error','float','gas','hot','hungry',
        'mistake','move','saliva','select','start','tools','wind','yum'
      ];
      for (const name of sfxList) {
        fetch(`assets/audio/sfx/${name}.wav`)
          .then(r => r.ok ? r.arrayBuffer() : null)
          .then(ab => ab && this.ctx ? this.ctx.decodeAudioData(ab) : null)
          .then(buf => { if (buf) this.sfxBuffers.set(name, buf); })
          .catch(() => {});
      }
    }

    playSfx(name, vol = 0.7) {
      if (!this.sfxOn) return;
      this.init();
      if (!this.ctx) return;
      const buf = this.sfxBuffers.get(name);
      if (buf) {
        const src = this.ctx.createBufferSource();
        const g = this.ctx.createGain();
        src.buffer = buf;
        g.gain.value = vol;
        src.connect(g);
        g.connect(this.ctx.destination);
        src.start();
        return;
      }
      // Fallback crisp retro beep if WAV still decoding
      const osc = this.ctx.createOscillator();
      const g = this.ctx.createGain();
      osc.type = name === 'error' ? 'sawtooth' : 'square';
      const now = this.ctx.currentTime;
      osc.frequency.setValueAtTime(name === 'move' ? 660 : name === 'select' ? 880 : 520, now);
      g.gain.setValueAtTime(0.08 * vol, now);
      g.gain.exponentialRampToValueAtTime(0.001, now + 0.08);
      osc.connect(g); g.connect(this.ctx.destination);
      osc.start(now); osc.stop(now + 0.09);
    }

    stopBgm() {
      if (this.bgmTimer) { clearTimeout(this.bgmTimer); this.bgmTimer = null; }
      for (const n of this.bgmNodes) {
        try { n.stop(); } catch {}
      }
      this.bgmNodes.clear();
      this.currentBgm = null;
    }

    playSeq(name, loop = true) {
      this.init();
      if (!this.ctx) return;
      if (loop && !this.bgmOn) { this.currentBgm = name; return; }
      if (!loop && !this.sfxOn) return;
      if (loop && this.currentBgm === name && this.bgmTimer) return;
      if (loop) this.stopBgm();
      if (loop) this.currentBgm = name;
      this.bgmLoop = loop;

      const seq = this.seqs && this.seqs[name];
      if (!seq || !seq.notes || !seq.notes.length) {
        if (loop) {
          this.bgmTimer = setTimeout(() => {
            if (this.currentBgm === name) this.playSeq(name, true);
          }, 500);
        }
        return;
      }

      const now = this.ctx.currentTime + 0.04;
      const master = this.ctx.createGain();
      master.gain.value = loop ? 0.14 : 0.2;
      master.connect(this.ctx.destination);

      for (const ev of seq.notes) {
        const t = now + ev.t;
        const d = Math.max(0.03, Math.min(ev.d, 1.5));
        const vel = (ev.v || 90) / 127;
        if (ev.c === 9) {
          // Percussion channel (MA-3 drum hit)
          const bufLen = Math.floor(this.ctx.sampleRate * 0.05);
          const nbuf = this.ctx.createBuffer(1, bufLen, this.ctx.sampleRate);
          const ch = nbuf.getChannelData(0);
          for (let i = 0; i < bufLen; i++) ch[i] = (Math.random() * 2 - 1) * (1 - i / bufLen);
          const src = this.ctx.createBufferSource();
          src.buffer = nbuf;
          const g = this.ctx.createGain();
          g.gain.setValueAtTime(0.18 * vel, t);
          g.gain.exponentialRampToValueAtTime(0.001, t + 0.05);
          src.connect(g); g.connect(master);
          src.start(t);
          if (loop) this.bgmNodes.add(src);
        } else {
          const freq = 440 * Math.pow(2, (ev.n - 69) / 12);
          if (freq < 40 || freq > 6000) continue;
          const osc = this.ctx.createOscillator();
          const g = this.ctx.createGain();
          osc.type = ev.c === 0 ? 'square' : ev.c === 1 ? 'triangle' : ev.c === 3 ? 'sawtooth' : 'triangle';
          osc.frequency.setValueAtTime(freq, t);
          const amp = (ev.c === 0 ? 0.22 : 0.15) * vel;
          g.gain.setValueAtTime(0.001, t);
          g.gain.linearRampToValueAtTime(amp, t + 0.01);
          g.gain.exponentialRampToValueAtTime(0.001, t + d);
          osc.connect(g); g.connect(master);
          osc.start(t);
          osc.stop(t + d + 0.02);
          if (loop) this.bgmNodes.add(osc);
        }
      }

      if (loop) {
        const durMs = Math.max(1000, Math.round((seq.duration + 0.25) * 1000));
        this.bgmTimer = setTimeout(() => {
          if (this.currentBgm === name && this.bgmOn) {
            this.currentBgm = null;
            this.playSeq(name, true);
          }
        }, durMs);
      }
    }

    setBgm(on) {
      this.bgmOn = on;
      localStorage.setItem('iceclassic_bgm', on ? '1' : '0');
      if (!on) {
        const keep = this.currentBgm;
        this.stopBgm();
        this.currentBgm = keep;
      } else if (this.currentBgm) {
        const name = this.currentBgm;
        this.currentBgm = null;
        this.playSeq(name, true);
      }
    }

    setSfx(on) {
      this.sfxOn = on;
      localStorage.setItem('iceclassic_sfx', on ? '1' : '0');
    }
  }

  window.RetroAudio = new RetroAudio();
})();
