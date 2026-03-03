(function () {
  const DELAY_MS       = 2 * 60 * 1000;    // ← restore to 2 * 60 * 1000 for real use
  const FADE_MS        = 20 * 1000;    // ← restore to 20 * 1000 for real use
  const NEIGH_INTERVAL = { min: 8000, max: 20000 };  // random neigh every 8–20 seconds

  // --- IMAGE OVERLAY ---
  const overlay = document.createElement("img");
  overlay.src = browser.runtime.getURL("horse.png");
  Object.assign(overlay.style, {
    position:      "fixed",
    top:           "0",
    left:          "0",
    width:         "100vw",
    height:        "100vh",
    objectFit:     "cover",
    zIndex:        "999999",
    opacity:       "0",
    transition:    `opacity ${FADE_MS}ms linear`,
    pointerEvents: "none",
  });

  // --- OMINOUS MUSIC ---
  const music = new Audio(browser.runtime.getURL("ominous_music.mp3"));
  music.loop   = true;
  music.volume = 0;

  // --- HORSE NEIGH ---
  const neigh = new Audio(browser.runtime.getURL("horse_neigh.wav"));

  // Schedules the next random neigh
  function scheduleNeigh() {
    const delay = Math.random() * (NEIGH_INTERVAL.max - NEIGH_INTERVAL.min) + NEIGH_INTERVAL.min;
    setTimeout(() => {
      neigh.currentTime = 0;  // rewind so it can replay
      neigh.play();
      scheduleNeigh();        // schedule the next one after this one
    }, delay);
  }

  // --- MAIN TRIGGER after DELAY_MS ---
  setTimeout(() => {

    // Start image fade
    document.body.appendChild(overlay);
    setTimeout(() => { overlay.style.opacity = "1"; }, 50);

    // Start music fade from 0 → 1 over FADE_MS
    music.play();
    const steps     = 60;
    const stepTime  = FADE_MS / steps;
    const volumeStep = 1 / steps;
    let currentStep  = 0;

    const fadeInterval = setInterval(() => {
      currentStep++;
      music.volume = Math.min(1, volumeStep * currentStep);

      if (currentStep >= steps) {
        clearInterval(fadeInterval);
        music.volume = 1;

        // Everything is now at 100% — play first neigh, then start random loop
        neigh.play();
        scheduleNeigh();
      }
    }, stepTime);

  }, DELAY_MS);

})();