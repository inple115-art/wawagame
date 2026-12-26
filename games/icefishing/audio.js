(() => {
  // 2007 Classic 《얼음낚시》 polyphonic .mmf BGM + WAV SFX engine adapted for Wawa Games
  class WawaIceAudio {
    constructor() {
      this.ctx = null;
      this.bgmOn = localStorage.getItem('wawa_ice_bgm') !== '0';
      this.sfxOn = localStorage.getItem('wawa_ice_sfx') !== '0';
      this.bgmVol = parseFloat(localStorage.getItem('wawa_ice_bgm_vol') || '0.85');
      this.sfxVol = parseFloat(localStorage.getItem('wawa_ice_sfx_vol') || '0.85');
      this.sfxBuffers = new Map();
      this.seqs = null;
      this.currentBgm = null;
      this.bgmTimer = null;
      this.bgmNodes = new Set();
      this.loading = false;
      this.unlocked = false;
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
      this.unlocked = true;
      if (!this.loading) {
        this.loading = true;
        this.preload();
      }
    }

    async preload() {
      try {
        const r = await fetch('assets/audio/bgm_seqs.json');
        if (r.ok) {
          this.seqs = await r.json();
          if (this.currentBgm && this.bgmOn && !this.bgmTimer) {
            const name = this.currentBgm;
            this.currentBgm = null;
            this.playBgm(name);
          }
        }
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

    playSfx(name, vol = 0.75) {
      if (!this.sfxOn) return;
      this.init();
      if (!this.ctx) return;
      const v = Math.max(0.01, vol * this.sfxVol);
      const buf = this.sfxBuffers.get(name);
      if (buf) {
        const src = this.ctx.createBufferSource();
        const g = this.ctx.createGain();
        src.buffer = buf;
        g.gain.value = v;
        src.connect(g);
        g.connect(this.ctx.destination);
        src.start();
        return;
      }
      // Crisp chiptune fallback while WAVs finish decoding
      const osc = this.ctx.createOscillator();
      const g = this.ctx.createGain();
      osc.type = name === 'error' || name === 'mistake' ? 'sawtooth' : 'triangle';
      const now = this.ctx.currentTime;
      const freq = name === 'move' ? 620 : name === 'select' ? 880 : name === 'float' ? 1040 : name === 'tools' ? 320 : 520;
      osc.frequency.setValueAtTime(freq, now);
      if (name === 'float') osc.frequency.exponentialRampToValueAtTime(1480, now + 0.08);
      g.gain.setValueAtTime(0.08 * v, now);
      g.gain.exponentialRampToValueAtTime(0.001, now + 0.09);
      osc.connect(g); g.connect(this.ctx.destination);
      osc.start(now); osc.stop(now + 0.1);
    }

    stopBgm() {
      if (this.bgmTimer) { clearTimeout(this.bgmTimer); this.bgmTimer = null; }
      for (const n of this.bgmNodes) {
        try { n.stop(); } catch {}
      }
      this.bgmNodes.clear();
    }

    playBgm(name) {
      if (this.currentBgm === name && this.bgmTimer && this.bgmOn) return;
      this.currentBgm = name;
      if (!this.bgmOn) { this.stopBgm(); return; }
      this.init();
      if (!this.ctx) return;
      this._playSeq(name, true);
    }

    playJingle(name) {
      if (!this.sfxOn) return;
      this.init();
      if (!this.ctx) return;
      this._playSeq(name, false);
    }

    _playSeq(name, loop) {
      if (!this.ctx) return;
      if (loop) this.stopBgm();
      const seq = this.seqs && this.seqs[name];
      if (!seq || !seq.notes || !seq.notes.length) {
        if (loop) {
          this.bgmTimer = setTimeout(() => {
            if (this.currentBgm === name && this.bgmOn) this._playSeq(name, true);
          }, 400);
        }
        return;
      }

      const now = this.ctx.currentTime + 0.04;
      const master = this.ctx.createGain();
      master.gain.value = (loop ? 0.13 * this.bgmVol : 0.18 * this.sfxVol);
      master.connect(this.ctx.destination);

      for (const ev of seq.notes) {
        const t = now + ev.t;
        const d = Math.max(0.03, Math.min(ev.d, 1.5));
        const vel = (ev.v || 90) / 127;
        if (ev.c === 9) {
          const bufLen = Math.floor(this.ctx.sampleRate * 0.045);
          const nbuf = this.ctx.createBuffer(1, bufLen, this.ctx.sampleRate);
          const ch = nbuf.getChannelData(0);
          for (let i = 0; i < bufLen; i++) ch[i] = (Math.random() * 2 - 1) * (1 - i / bufLen);
          const src = this.ctx.createBufferSource();
          src.buffer = nbuf;
          const g = this.ctx.createGain();
          g.gain.setValueAtTime(0.16 * vel, t);
          g.gain.exponentialRampToValueAtTime(0.001, t + 0.045);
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
          const amp = (ev.c === 0 ? 0.2 : 0.14) * vel;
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
            this._playSeq(name, true);
          }
        }, durMs);
      }
    }

    setBgm(on) {
      this.bgmOn = !!on;
      try { localStorage.setItem('wawa_ice_bgm', this.bgmOn ? '1' : '0'); } catch {}
      if (!this.bgmOn) {
        this.stopBgm();
      } else if (this.currentBgm) {
        const name = this.currentBgm;
        this.currentBgm = null;
        this.playBgm(name);
      }
    }

    setSfx(on) {
      this.sfxOn = !!on;
      try { localStorage.setItem('wawa_ice_sfx', this.sfxOn ? '1' : '0'); } catch {}
    }

    toggleMute() {
      const next = !(this.bgmOn || this.sfxOn);
      this.setBgm(next);
      this.setSfx(next);
      return next;
    }
  }

  window.WawaAudio = new WawaIceAudio();
})();
