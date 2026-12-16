// One short, locally synthesized cue. The CRT line appears at 2.91 seconds.
function shutdownSound() {
  let ctx;
  try {
    ctx = new AudioContext();
    const master = ctx.createGain();
    master.gain.value = 0.38;
    master.connect(ctx.destination);
    const start = ctx.currentTime + 0.02;
    function envelope(source, offset, rise, length, volume) {
      const gain = ctx.createGain();
      const t = start + offset;
      gain.gain.setValueAtTime(0, t);
      gain.gain.linearRampToValueAtTime(volume, t + rise);
      gain.gain.exponentialRampToValueAtTime(0.0001, t + length);
      source.connect(gain).connect(master);
    }
    function sweep(type, from, to, offset, rise, length, volume) {
      const osc = ctx.createOscillator();
      osc.type = type;
      osc.frequency.setValueAtTime(from, start + offset);
      osc.frequency.exponentialRampToValueAtTime(to, start + offset + length);
      envelope(osc, offset, rise, length, volume);
      osc.start(start + offset);
      osc.stop(start + offset + length);
    }
    const noise = ctx.createBuffer(
      1,
      Math.ceil(ctx.sampleRate * 3.2),
      ctx.sampleRate,
    );
    const data = noise.getChannelData(0);
    for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1;
    function staticBurst(offset, rise, length, hz, volume) {
      const src = ctx.createBufferSource(),
        filter = ctx.createBiquadFilter();
      src.buffer = noise;
      filter.type = "bandpass";
      filter.frequency.value = hz;
      src.connect(filter);
      envelope(filter, offset, rise, length, volume);
      src.start(start + offset, 0, length);
    }
    // A fan slipping out of tune, two broken alert tones, then a relay click.
    sweep("sine", 65, 38, 0, 2.62, 3.05, 0.48);
    sweep("triangle", 125, 82, 0, 2.48, 2.97, 0.23);
    staticBurst(0, 2.68, 2.99, 750, 0.38);
    for (const t of [0.86, 1.28]) sweep("sine", 660, 620, t, 0.015, 0.32, 0.13);
    staticBurst(1.83, 0.07, 0.29, 2300, 0.19);
    sweep("triangle", 880, 48, 2.4, 0.15, 0.87, 0.17);
    staticBurst(2.94, 0.003, 0.085, 1800, 0.57);
    sweep("sine", 145, 34, 2.94, 0.009, 0.42, 0.55);
    return {
      mute(value) {
        master.gain.setTargetAtTime(value ? 0 : 0.38, ctx.currentTime, 0.01);
      },
      stop() {
        ctx.close().catch(() => {});
      },
    };
  } catch {
    // Browsers without Web Audio should still reach the next life.
    ctx?.close().catch(() => {});
    return null;
  }
}

function playShutdown(done) {
  const panel = document.querySelector("#shutdown");
  const desktop = document.querySelector("#desktop");
  const mute = panel.querySelector("#mute-ending");
  const cue = shutdownSound();
  let muted = false;
  mute.hidden = !cue;
  mute.textContent = "Mute";
  mute.onclick = () => {
    muted = !muted;
    cue.mute(muted);
    mute.textContent = muted ? "Unmute" : "Mute";
  };
  panel.showModal();
  document.body.classList.add("power-cut");
  // Random vibration gradually builds, then stops as the image collapses.
  const shake = matchMedia("(prefers-reduced-motion: reduce)").matches
    ? null
    : desktop.animate(
        Array.from({ length: 75 }, (_, i) => {
          const strength = Math.min(1, i / 65) ** 2 * Math.min(1, (74 - i) / 5);
          const jitter = () => (Math.random() * 2 - 1) * strength;
          return { translate: jitter() * 11 + "px " + jitter() * 6 + "px" };
        }),
        { duration: 2880 },
      );
  const timer = setTimeout(finish, 4350);
  panel.querySelector("#skip-ending").onclick = finish;
  panel.oncancel = (e) => {
    e.preventDefault();
    finish();
  };
  function finish() {
    clearTimeout(timer);
    shake?.cancel();
    cue?.stop();
    panel.close();
    document.body.classList.remove("power-cut");
    done();
  }
}
