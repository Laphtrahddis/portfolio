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
      .to([".hero-sub", ".hero-actions", ".scroll-hint"], {
        opacity: 1,
        duration: 0.8,
        stagger: 0.12,
      }, "-=0.7");
  }

  function leaveEntrance(withSound, clickEvent) {
    // A ripple runs through the wafer dots from wherever the visitor clicked.
    const rippleX = clickEvent && clickEvent.clientX ? clickEvent.clientX : window.innerWidth / 2;
    const rippleY = clickEvent && clickEvent.clientY ? clickEvent.clientY : window.innerHeight / 2;
    Wafer.addRipple(rippleX, rippleY);

    if (withSound) {
      SiteSound.turnOn();
      SiteSound.playEnterBoom();
      updateSoundToggle();
    }

    gsap.to(entrance, {
      yPercent: -100,
      duration: 1.1,
      ease: "expo.inOut",
      onComplete: function () {
        entrance.remove();
        document.body.classList.remove("is-locked");
      },
    });
    gsap.delayedCall(0.6, showHero);
  }

  enterWithSoundButton.addEventListener("click", function (event) {
    leaveEntrance(true, event);
  });
  enterQuietlyButton.addEventListener("click", function (event) {
    leaveEntrance(false, event);
  });

  // ---------- Sound on / off button in the top bar ----------
  function updateSoundToggle() {
    const isOn = SiteSound.isOn();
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
