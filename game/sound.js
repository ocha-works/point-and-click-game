/* Tiny sounds for 灯台守の最後の手紙: WebAudio beeps only, no audio files.
   Everything is generated in code, so the game loads nothing over the network. */
'use strict';

var soundContext = null;

/** Lazily create the audio context on the first user gesture. */
function ensureSoundContext() {
  if (soundContext !== null) return soundContext;
  try {
    var Ctor = window.AudioContext || window.webkitAudioContext;
    if (!Ctor) return null;
    soundContext = new Ctor();
  } catch (err) {
    soundContext = null;
  }
  return soundContext;
}

/** One soft sine blip: a click that answers at once. */
function playClickSound() {
  var ctx = ensureSoundContext();
  if (ctx === null) return;
  try {
    if (ctx.state === 'suspended') ctx.resume();
    var osc = ctx.createOscillator();
    var gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.value = 660;
    gain.gain.setValueAtTime(0.06, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.12);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start();
    osc.stop(ctx.currentTime + 0.13);
  } catch (err) {
    /* Sound is decoration; a failure never blocks the game. */
  }
}

/** A two-note chime for a puzzle step solved. */
function playChimeSound() {
  var ctx = ensureSoundContext();
  if (ctx === null) return;
  try {
    if (ctx.state === 'suspended') ctx.resume();
    [523.25, 783.99].forEach(function (freq, index) {
      var osc = ctx.createOscillator();
      var gain = ctx.createGain();
      var start = ctx.currentTime + index * 0.16;
      osc.type = 'sine';
      osc.frequency.value = freq;
      gain.gain.setValueAtTime(0.08, start);
      gain.gain.exponentialRampToValueAtTime(0.001, start + 0.5);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(start);
      osc.stop(start + 0.55);
    });
  } catch (err) {
    /* Sound is decoration; a failure never blocks the game. */
  }
}

/** Play the named sound effect, if any. */
function playSoundEffect(name) {
  if (name === 'chime') playChimeSound();
  else if (name === 'click') playClickSound();
}
