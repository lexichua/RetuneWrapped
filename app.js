(() => {
  // DOM references
  const scaler = document.getElementById('device-scaler');
  const phoneFrame = document.getElementById('phone-frame');
  const maskPath = document.getElementById('mask-path');
  const dashedRoute = document.getElementById('dashed-route');
  const bannerTop = document.getElementById('banner-top');
  const bannerBottom = document.getElementById('banner-bottom');

  const replayBtn = document.getElementById('replay-btn');
  const playPauseBtn = document.getElementById('play-pause-btn');
  const scrubber = document.getElementById('scrubber');
  const speedBtn = document.getElementById('speed-btn');

  // Easing functions
  const clamp = (v, min = 0, max = 1) => Math.max(min, Math.min(max, v));
  const prog = (t, start, duration) => clamp((t - start) / duration, 0, 1);

  const easeOutExpo = (x) => (x >= 1 ? 1 : 1 - Math.pow(2, -10 * x));
  const easeOutCubic = (x) => 1 - Math.pow(1 - x, 3);
  const easeOutBack = (x, s = 1.6) => {
    const t = x - 1;
    return 1 + (s + 1) * t * t * t + s * t * t;
  };
  const easeOutStamp = (x) => {
    // Tactile rubber-stamp slam: drops cleanly from oversized to a slight squish, then settles at 1.0
    if (x <= 0) return 0;
    if (x >= 1) return 1;
    if (x < 0.55) {
      const p = x / 0.55;
      return easeOutCubic(p) * 1.08;
    }
    const p = (x - 0.55) / 0.45;
    return 1.08 - 0.08 * easeOutCubic(p);
  };

  // Mostly linear line draw with gentle ease at the very start & end
  const easeLineDraw = (x) => {
    const t = clamp(x);
    const smooth = t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2;
    return 0.72 * t + 0.28 * smooth;
  };

  // Inverse lookup: find normalized draw time u where easeLineDraw(u) === targetProgress
  function timeForLineProgress(targetProgress, drawStart, drawDuration) {
    let lo = 0;
    let hi = 1;
    for (let i = 0; i < 24; i++) {
      const mid = (lo + hi) * 0.5;
      if (easeLineDraw(mid) < targetProgress) lo = mid;
      else hi = mid;
    }
    return drawStart + ((lo + hi) * 0.5) * drawDuration;
  }

  // Timeline configuration (seconds)
  const BANNER_TOP_START = 0.05;
  const BANNER_TOP_DUR = 0.58;
  const BANNER_BOTTOM_START = 0.16;
  const BANNER_BOTTOM_DUR = 0.58;

  const LINE_START = 0.80;
  const LINE_DUR = 3.35;
  const TOTAL_DUR = 4.65;

  // Entries synced to the exact curve progress where the dashed line reaches each stamp
  const entries = [
    {
      stampEl: document.getElementById('stamp-1'),
      photoEl: document.getElementById('photo-1'),
      infoEl: document.getElementById('info-1'),
      lineProgress: 0.145,
      baseRotate: 11.33,
      kickRotate: 7,
      infoSlideX: 16, // slides in from right toward left
    },
    {
      stampEl: document.getElementById('stamp-2'),
      photoEl: document.getElementById('photo-2'),
      infoEl: document.getElementById('info-2'),
      lineProgress: 0.375,
      baseRotate: -16.5,
      kickRotate: -7,
      infoSlideX: -16, // slides in from left toward right
    },
    {
      stampEl: document.getElementById('stamp-3'),
      photoEl: document.getElementById('photo-3'),
      infoEl: document.getElementById('info-3'),
      lineProgress: 0.595,
      baseRotate: 17.05,
      kickRotate: 7,
      infoSlideX: 16,
    },
    {
      stampEl: document.getElementById('stamp-4'),
      photoEl: document.getElementById('photo-4'),
      infoEl: document.getElementById('info-4'),
      lineProgress: 0.815,
      baseRotate: 7.69,
      kickRotate: -7,
      infoSlideX: -16,
    },
  ].map((entry) => {
    const stampStart = timeForLineProgress(entry.lineProgress, LINE_START, LINE_DUR);
    return {
      ...entry,
      stampStart,
      stampDur: 0.30,
      photoStart: stampStart + 0.15,
      photoDur: 0.36,
      infoStart: stampStart + 0.21,
      infoDur: 0.32,
    };
  });

  // Measure SVG continuous mask path length
  const maskLen = maskPath.getTotalLength();
  maskPath.style.strokeDasharray = `${maskLen + 10}`;
  maskPath.style.strokeDashoffset = `${maskLen + 10}`;

  // Render entire scene deterministically at time t (seconds)
  function renderAt(t) {
    // 1. Top green banner ("TOP ARTISTS") slides in along its -5.85deg diagonal from off-screen left
    const topP = easeOutExpo(prog(t, BANNER_TOP_START, BANNER_TOP_DUR));
    const topRemain = 1 - topP;
    const topDx = -490 * topRemain;
    const topDy = 490 * Math.tan((5.85 * Math.PI) / 180) * topRemain;
    bannerTop.style.transform = `translate3d(${topDx.toFixed(2)}px, ${topDy.toFixed(2)}px, 0)`;

    // 2. Bottom green banner ("BY PLACE") slides in along its -8.2deg diagonal from off-screen right
    const botP = easeOutExpo(prog(t, BANNER_BOTTOM_START, BANNER_BOTTOM_DUR));
    const botRemain = 1 - botP;
    const botDx = 490 * botRemain;
    const botDy = -490 * Math.tan((8.2 * Math.PI) / 180) * botRemain;
    bannerBottom.style.transform = `translate3d(${botDx.toFixed(2)}px, ${botDy.toFixed(2)}px, 0)`;

    // 3. Dashed purple line draws smoothly top -> bottom
    const lineRaw = prog(t, LINE_START, LINE_DUR);
    if (lineRaw <= 0) {
      dashedRoute.style.opacity = '0';
      maskPath.style.strokeDashoffset = `${maskLen + 10}`;
    } else {
      const lineP = easeLineDraw(lineRaw);
      dashedRoute.style.opacity = '1';
      const offset = (maskLen + 10) * (1 - lineP);
      maskPath.style.strokeDashoffset = `${offset.toFixed(2)}`;
    }

    // 4. Stamps slam down as line reaches them, immediately followed by artist photo + name/place
    for (const item of entries) {
      // Stamp
      const sRaw = prog(t, item.stampStart, item.stampDur);
      if (sRaw <= 0) {
        item.stampEl.style.opacity = '0';
        item.stampEl.style.transform = `rotate(${item.baseRotate + item.kickRotate}deg) scale(1.42)`;
      } else {
        const sEase = easeOutStamp(sRaw);
        const opacity = clamp(sRaw / 0.25, 0, 1);
        // Scale slams from 1.42 -> 0.966 -> 1.00
        const scale = 1.42 - 0.42 * sEase;
        const rot = item.baseRotate + item.kickRotate * (1 - easeOutCubic(sRaw));
        item.stampEl.style.opacity = opacity.toFixed(3);
        item.stampEl.style.transform = `rotate(${rot.toFixed(2)}deg) scale(${scale.toFixed(4)})`;
      }

      // Artist photo (immediately after stamp)
      const pRaw = prog(t, item.photoStart, item.photoDur);
      if (pRaw <= 0) {
        item.photoEl.style.opacity = '0';
        item.photoEl.style.transform = 'translate3d(0, 12px, 0) scale(0.84)';
      } else {
        const pScale = 0.84 + 0.16 * easeOutBack(pRaw, 1.45);
        const pY = 12 * (1 - easeOutCubic(pRaw));
        const pOp = clamp(pRaw / 0.35, 0, 1);
        item.photoEl.style.opacity = pOp.toFixed(3);
        item.photoEl.style.transform = `translate3d(0, ${pY.toFixed(2)}px, 0) scale(${pScale.toFixed(4)})`;
      }

      // Artist name + place (tightly paired with photo)
      const iRaw = prog(t, item.infoStart, item.infoDur);
      if (iRaw <= 0) {
        item.infoEl.style.opacity = '0';
        item.infoEl.style.transform = `translate3d(${item.infoSlideX}px, 0, 0)`;
      } else {
        const iEase = easeOutCubic(iRaw);
        const iX = item.infoSlideX * (1 - iEase);
        const iOp = clamp(iRaw / 0.4, 0, 1);
        item.infoEl.style.opacity = iOp.toFixed(3);
        item.infoEl.style.transform = `translate3d(${iX.toFixed(2)}px, 0, 0)`;
      }
    }
  }

  // Responsive viewport scaling so the 402x874 iPhone frame fits cleanly on any screen
  function fitPhoneToViewport() {
    const availW = scaler.clientWidth;
    const availH = scaler.clientHeight;
    const scale = Math.min(1, availW / 402, availH / 874);
    phoneFrame.style.transform = `scale(${scale.toFixed(4)})`;
  }
  window.addEventListener('resize', fitPhoneToViewport);
  fitPhoneToViewport();

  // Playback state
  const speeds = [0.75, 1, 1.5];
  let speedIndex = 1;
  let speed = speeds[speedIndex];
  let currentTime = 0;
  let isPlaying = true;
  let lastFrame = null;
  let isScrubbing = false;

  function updateControlsUI() {
    scrubber.value = Math.round((currentTime / TOTAL_DUR) * 1000);
    if (currentTime >= TOTAL_DUR && !isPlaying) {
      playPauseBtn.textContent = 'Play';
    } else {
      playPauseBtn.textContent = isPlaying ? 'Pause' : 'Play';
    }
    speedBtn.textContent = `${speed}×`;
  }

  function tick(now) {
    if (lastFrame !== null && isPlaying && !isScrubbing) {
      const dt = Math.min((now - lastFrame) / 1000, 0.05) * speed;
      currentTime += dt;
      if (currentTime >= TOTAL_DUR) {
        currentTime = TOTAL_DUR;
        isPlaying = false;
      }
      renderAt(currentTime);
      updateControlsUI();
    }
    lastFrame = now;
    requestAnimationFrame(tick);
  }

  function replay() {
    currentTime = 0;
    isPlaying = true;
    lastFrame = null;
    renderAt(0);
    updateControlsUI();
  }

  function togglePlayPause() {
    if (currentTime >= TOTAL_DUR) {
      replay();
      return;
    }
    isPlaying = !isPlaying;
    lastFrame = null;
    updateControlsUI();
  }

  replayBtn.addEventListener('click', replay);
  playPauseBtn.addEventListener('click', togglePlayPause);

  speedBtn.addEventListener('click', () => {
    speedIndex = (speedIndex + 1) % speeds.length;
    speed = speeds[speedIndex];
    updateControlsUI();
  });

  scrubber.addEventListener('input', () => {
    isScrubbing = true;
    isPlaying = false;
    currentTime = (Number(scrubber.value) / 1000) * TOTAL_DUR;
    renderAt(currentTime);
    updateControlsUI();
  });

  scrubber.addEventListener('change', () => {
    isScrubbing = false;
  });

  window.addEventListener('keydown', (e) => {
    if (e.code === 'Space') {
      e.preventDefault();
      togglePlayPause();
    } else if (e.key === 'r' || e.key === 'R') {
      replay();
    }
  });

  // Wait for fonts & start cleanly
  const start = () => {
    fitPhoneToViewport();
    renderAt(0);
    updateControlsUI();
    requestAnimationFrame(tick);
  };

  if (document.fonts && document.fonts.ready) {
    document.fonts.ready.then(start);
  } else {
    start();
  }
})();
