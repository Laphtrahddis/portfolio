/* ============================================================
   main.js: the entrance animation, the Enter buttons,
   the hero animation, the sound toggle and the "no highlight / no drag" rules.
   Uses GSAP (js/vendor/gsap.min.js), a popular free animation library.
   ============================================================ */

(function () {
  const entrance = document.getElementById("entrance");
  const enterWithSoundButton = document.getElementById("enter-with-sound");
  const enterQuietlyButton = document.getElementById("enter-quietly");
  const soundToggle = document.getElementById("sound-toggle");
  const soundLabel = soundToggle.querySelector(".sound-label");

  // ---------- Rules: no text highlighting, no dragging, no right-click menu glitches ----------
  document.addEventListener("selectstart", function (event) {
    event.preventDefault();
  });
  document.addEventListener("dragstart", function (event) {
    event.preventDefault();
  });

  // ---------- Split the big name into single letters so each can animate ----------
  document.querySelectorAll("[data-split]").forEach(function (line) {
    const word = line.textContent;
    line.textContent = "";
    for (const character of word) {
      const letter = document.createElement("span");
      letter.className = "letter";
      letter.textContent = character;
      line.appendChild(letter);
    }
  });

  // ---------- Entrance animation: letters rise up one after another ----------
  const entranceTimeline = gsap.timeline({ delay: 0.3 });
  entranceTimeline
    .from(".entrance-label", { opacity: 0, y: 12, duration: 0.8, ease: "power2.out" })
    .from(".name-line .letter", {
      yPercent: 110,
      duration: 1.1,
      ease: "expo.out",
      stagger: 0.045,
    }, "-=0.4")
    .from([".entrance-hint", ".enter-button", ".enter-quiet"], {
      opacity: 0,
      y: 16,
      duration: 0.8,
      ease: "power2.out",
      stagger: 0.12,
    }, "-=0.5");

  // ---------- Showing the hero after Enter ----------
  function showHero() {
    const heroTimeline = gsap.timeline();
    heroTimeline
      .to(".top-bar", { opacity: 1, duration: 0.8, ease: "power2.out" })
      .to(".hero-role", { opacity: 1, duration: 0.6 }, "-=0.4")
      .to(".reveal-line > span", {
        y: 0,
        duration: 1.2,
        ease: "expo.out",
        stagger: 0.12,
      }, "-=0.3")
      .to([".hero-sub", ".scroll-hint"], {
        opacity: 1,
        duration: 0.8,
        stagger: 0.12,
      }, "-=0.7")
      .fromTo(".chip-card", { opacity: 0, x: 60 }, {
        opacity: 1,
        x: 0,
        duration: 1.2,
        ease: "expo.out",
      }, "-=0.9")
      .add(function () {
        scrollNudgeButton.classList.add("is-ready");
        document.getElementById("page-road").classList.add("is-visible");
      });
  }

  // Every "2026"-style year on the page follows the visitor's clock, so it never goes stale.
  document.querySelectorAll(".current-year").forEach(function (yearSlot) {
    yearSlot.textContent = new Date().getFullYear();
  });

  let hasEntered = false; // stops a double entry (a click and the Enter key together)

  function leaveEntrance(withSound, clickEvent) {
    if (hasEntered) {
      return;
    }
    hasEntered = true;

    // A ripple runs through the wafer dots from wherever the visitor clicked.
    const rippleX = clickEvent && clickEvent.clientX ? clickEvent.clientX : window.innerWidth / 2;
    const rippleY = clickEvent && clickEvent.clientY ? clickEvent.clientY : window.innerHeight / 2;
    Wafer.addRipple(rippleX, rippleY);

    if (withSound) {
      SiteSound.turnOn();
      SiteSound.playEnterBoom();
      updateSoundToggle();
    }

    // The page waits at the bottom behind the entrance screen; rewind it to the top
    // while the entrance slides away, and bring in the hero just before it lands.
    document.body.classList.remove("is-locked");
    SmoothScroll.rewindToTop();
    gsap.to(entrance, {
      yPercent: -100,
      duration: 1.1,
      ease: "expo.inOut",
      onComplete: function () {
        entrance.remove();
      },
    });
    // The hero animates in straight away, so it is ready by the time the page lands.
    gsap.delayedCall(0.3, showHero);
  }

  enterWithSoundButton.addEventListener("click", function (event) {
    leaveEntrance(true, event);
  });
  enterQuietlyButton.addEventListener("click", function (event) {
    leaveEntrance(false, event);
  });

  // The Enter key works like the big Enter button (with sound).
  document.addEventListener("keydown", function (event) {
    if (event.key === "Enter" && !hasEntered) {
      event.preventDefault(); // don't also "click" whichever button has focus
      leaveEntrance(true, null);
    }
  });

  // ---------- The chip card tilts in 3D towards the mouse ----------
  const chipBody = document.querySelector(".chip-body");
  const chipCard = document.getElementById("chip-card");
  chipCard.addEventListener("pointermove", function (event) {
    const box = chipCard.getBoundingClientRect();
    // -0.5 at the left / top edge of the card, 0.5 at the right / bottom edge.
    const across = (event.clientX - box.left) / box.width - 0.5;
    const down = (event.clientY - box.top) / box.height - 0.5;
    chipBody.style.transform = "rotateY(" + across * 10 + "deg) rotateX(" + -down * 10 + "deg)";
  });
  chipCard.addEventListener("pointerleave", function () {
    chipBody.style.transform = "";
  });

  // ---------- Flip the resume card to its back (LinkedIn QR code) and back again ----------
  const chipFlipper = document.getElementById("chip-flipper");
  document.getElementById("chip-flip-to-back").addEventListener("click", function () {
    chipFlipper.classList.add("is-flipped");
    SiteSound.playWhoosh();
  });
  document.getElementById("chip-flip-to-front").addEventListener("click", function () {
    chipFlipper.classList.remove("is-flipped");
    SiteSound.playWhoosh();
  });

  // ---------- The 3D wafer in the hero tilts a little with the mouse ----------
  const heroWafer = document.getElementById("hero-wafer");
  const tiltWaferX = gsap.quickTo(heroWafer, "rotationX", { duration: 0.8, ease: "power3.out" });
  const tiltWaferZ = gsap.quickTo(heroWafer, "rotationZ", { duration: 0.8, ease: "power3.out" });
  gsap.set(heroWafer, { rotationX: 62, rotationZ: -18 });
  window.addEventListener("pointermove", function (event) {
    if (window.scrollY > window.innerHeight) {
      return; // the hero is off screen, no need to move it
    }
    const across = event.clientX / window.innerWidth - 0.5; // -0.5 (left) to 0.5 (right)
    const down = event.clientY / window.innerHeight - 0.5;
    tiltWaferX(62 - down * 10);
    tiltWaferZ(-18 + across * 16);
  });

  // ---------- A pixel "S" writes itself on the wafer, fades, and comes back ----------
  // The S is drawn on a 7 x 9 patch in the middle of the 15 x 15 die grid.
  // Each pair is (column, row) inside that patch, listed in pen-stroke order.
  const LETTER_S_STROKE = [
    [6, 1], [5, 1], [5, 0], [4, 0], [3, 0], [2, 0], [1, 0], [0, 1], [1, 1],
    [0, 2], [1, 2], [1, 3], [2, 3], [2, 4], [3, 4], [4, 4], [4, 5], [5, 5],
    [5, 6], [6, 6], [5, 7], [6, 7], [5, 8], [4, 8], [3, 8], [2, 8], [1, 8], [0, 7], [1, 7],
  ];
  const WAFER_COLUMNS = 15;
  const PATCH_LEFT = 4;
  const PATCH_TOP = 3;
  const waferDies = heroWafer.children;
  const letterDies = LETTER_S_STROKE.map(function (cell) {
    const dieIndex = (PATCH_TOP + cell[1]) * WAFER_COLUMNS + (PATCH_LEFT + cell[0]);
    return waferDies[dieIndex];
  });

  if (!window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
    const letterTimeline = gsap.timeline({ repeat: -1, repeatDelay: 2.5, delay: 3 });
    letterDies.forEach(function (die, order) {
      letterTimeline.call(function () { die.classList.add("is-lit"); }, null, order * 0.05);
    });
    const fadeStart = letterDies.length * 0.05 + 1.6; // hold the full S for a moment
    letterDies.forEach(function (die, order) {
      letterTimeline.call(function () { die.classList.remove("is-lit"); }, null, fadeStart + order * 0.03);
    });
  }

  // ---------- Magnetic buttons: they lean a little towards the cursor ----------
  if (window.matchMedia("(pointer: fine)").matches) {
    document.querySelectorAll(".magnetic, .project-link").forEach(function (button) {
      const moveX = gsap.quickTo(button, "x", { duration: 0.4, ease: "power3.out" });
      const moveY = gsap.quickTo(button, "y", { duration: 0.4, ease: "power3.out" });
      button.addEventListener("pointermove", function (event) {
        const box = button.getBoundingClientRect();
        // 30% of the distance from the button's centre to the cursor
        moveX((event.clientX - (box.left + box.width / 2)) * 0.3);
        moveY((event.clientY - (box.top + box.height / 2)) * 0.3);
      });
      button.addEventListener("pointerleave", function () {
        moveX(0);
        moveY(0);
      });
    });
  }

  // ---------- Night sky on the mountain card (visitor's evening and night) ----------
  const visitorHour = new Date().getHours();
  if (visitorHour >= 19 || visitorHour < 6) {
    document.getElementById("mountain-card").classList.add("is-night");
  }

  // ---------- Gentle scroll nudge ----------
  // Scrolls down most of one screen, smoothly, so visitors see that the page continues.
  const scrollNudgeButton = document.getElementById("scroll-nudge");

  function nudgeScroll() {
    SmoothScroll.scrollBy(window.innerHeight * 0.85);
  }

  scrollNudgeButton.addEventListener("click", nudgeScroll);

  // After the resume download starts, wait a moment, then nudge the page too.
  document.getElementById("resume-button").addEventListener("click", function () {
    setTimeout(nudgeScroll, 900);
  });

  // Hide the little button once the visitor reaches the bottom of the page,
  // and give the top bar its frosted background once the page has scrolled.
  const topBar = document.querySelector(".top-bar");
  window.addEventListener("scroll", function () {
    topBar.classList.toggle("is-scrolled", window.scrollY > 40);
    const nearBottom = window.innerHeight + window.scrollY > document.body.scrollHeight - 80;
    scrollNudgeButton.classList.toggle("is-ready", !nearBottom);
  });

  // ---------- Bike card: click to rev the tachometer (silent, he disliked the engine sound) ----------
  const bikeCard = document.getElementById("bike-card");
  const tachNeedle = document.getElementById("tach-needle");
  bikeCard.addEventListener("click", function () {
    bikeCard.classList.remove("is-shaking");
    void bikeCard.offsetWidth; // restarts the shake animation if clicked again quickly
    bikeCard.classList.add("is-shaking");
    gsap.timeline()
      .to(tachNeedle, { rotation: 95, svgOrigin: "60 64", duration: 0.45, ease: "power2.out" })
      .to(tachNeedle, { rotation: -120, svgOrigin: "60 64", duration: 0.9, ease: "power2.inOut" });
  });
  gsap.set(tachNeedle, { rotation: -120, svgOrigin: "60 64" });

  // ---------- F1 start lights: hover the card, five lights, then lights out ----------
  const racingCard = document.getElementById("racing-card");
  const startLights = racingCard.querySelectorAll(".start-lights span");
  let lightsAreRunning = false;
  racingCard.addEventListener("pointerenter", function () {
    if (lightsAreRunning) {
      return;
    }
    lightsAreRunning = true;
    startLights.forEach(function (light, index) {
      setTimeout(function () {
        light.classList.add("is-on");
        SiteSound.playBeep(false);
      }, 350 + index * 550);
    });
    setTimeout(function () {
      startLights.forEach(function (light) {
        light.classList.remove("is-on");
      });
      SiteSound.playBeep(true);
      lightsAreRunning = false;
    }, 350 + startLights.length * 550 + 700);
  });

  // ---------- Sound on / off button in the top bar ----------
  function updateSoundToggle() {
    const isOn = SiteSound.isOn();
    document.body.classList.toggle("sound-is-on", isOn);
    soundToggle.classList.toggle("is-on", isOn);
    soundLabel.textContent = isOn ? "Sound on" : "Sound off";
  }

  soundToggle.addEventListener("click", function () {
    if (SiteSound.isOn()) {
      SiteSound.turnOff();
    } else {
      SiteSound.turnOn();
    }
    updateSoundToggle();
  });
})();
