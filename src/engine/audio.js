class AudioSynth {
  constructor() { this.ctx = null; this.muted = false; }
  _ensure() {
    if (this.muted) return null;
    if (!this.ctx) { const AC = window.AudioContext || window.webkitAudioContext; if (AC) this.ctx = new AC(); }
    if (this.ctx && this.ctx.state === "suspended") this.ctx.resume();
    return this.ctx;
  }
  toggleMute() { this.muted = !this.muted; return this.muted; }
  play(type) {
    const ctx = this._ensure(); if (!ctx) return;
    const now = ctx.currentTime;
    const tone = (freq, endFreq, dur, wave="square", vol=0.12, delay=0) => {
      const osc = ctx.createOscillator(), gain = ctx.createGain();
      osc.type = wave; osc.frequency.setValueAtTime(freq, now + delay);
      if (endFreq) osc.frequency.exponentialRampToValueAtTime(endFreq, now + delay + dur);
      gain.gain.setValueAtTime(vol, now + delay);
      gain.gain.exponentialRampToValueAtTime(0.001, now + delay + dur);
      osc.connect(gain); gain.connect(ctx.destination);
      osc.start(now + delay); osc.stop(now + delay + dur);
    };
    if (type==="score") { tone(520,880,.09,"square",.11); tone(880,1180,.12,"square",.1,.07); }
    else if (type==="hit") tone(190,65,.14,"sawtooth",.16);
    else if (type==="jump") tone(260,620,.14,"triangle",.14);
    else if (type==="alarm") { tone(740,440,.18,"sawtooth",.13); tone(740,440,.18,"sawtooth",.13,.2); }
    else if (type==="fail") { tone(340,260,.16,"sawtooth",.13,0); tone(260,180,.18,"sawtooth",.13,.15); tone(180,95,.32,"sawtooth",.14,.31); }
    else if (type==="click") tone(660,880,.05,"square",.08);
    else if (type==="powerup") [440,554,659,880].forEach((f,i)=>tone(f,f*1.05,.09,"square",.1,i*.06));
  }
}
export const audio = new AudioSynth();
