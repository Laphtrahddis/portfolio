/* ============================================================
   easter-eggs.js: small hidden details that make the site feel alive.

   1. A message in the browser console for engineers who press F12.
   2. The tab title changes when you leave the tab, and greets you when you come back.
   3. A live clock in the footer showing Siddharth's time in India.
   4. Keyboard shortcuts: M = sound on/off, R = download resume, ? = show the list.
   5. Type "xpulse" anywhere: a tiny red motorbike rides across the screen.
   6. The entrance greets you by your time of day ("Good evening").
   ============================================================ */

(function () {
  // ---------- 1. Console message ----------
  console.log(
    "%cHey, you opened DevTools. We should talk.",
    "font: 700 20px 'Inter Tight', sans-serif; color: #d71920;"
  );
  console.log(
    "%cThis site is hand-built: plain HTML, CSS and JavaScript, GSAP, and music generated live with the Web Audio API.\nTry typing \"xpulse\" on the page.  →  github.com/Laphtrahddis",
    "font: 14px 'Inter Tight', sans-serif; color: #6b6862;"
  );

  const consoleQuote = SITE_CONTENT.quotes.console;
  console.log(
    "%c“" + consoleQuote.text + "” — " + consoleQuote.source,
    "font: italic 13px 'Inter Tight', sans-serif; color: #6b6862;"
  );

  // ---------- 2. Tab title ----------
  const normalTitle = document.title;
  let welcomeBackTimer = null;
  document.addEventListener("visibilitychange", function () {
    clearTimeout(welcomeBackTimer);
    if (document.hidden) {
      document.title = "Come back 👀";
    } else {
      document.title = "There you are.";
      welcomeBackTimer = setTimeout(function () {
        document.title = normalTitle;
      }, 2000);
    }
  });

  // ---------- 3. Live clock (India time) in the footer ----------
  const indiaClock = document.getElementById("india-clock");
  const indiaTimeFormat = new Intl.DateTimeFormat("en-IN", {
    timeZone: "Asia/Kolkata",
    hour: "numeric",
    minute: "2-digit",
    hour12: true,
  });
  function updateIndiaClock() {
    if (indiaClock) {
      indiaClock.textContent = "It's " + indiaTimeFormat.format(new Date()) + " here in India";
    }
  }
  updateIndiaClock();
  setInterval(updateIndiaClock, 20000);

  // ---------- 6. Greeting by the visitor's time of day ----------
  const entranceLabel = document.querySelector(".entrance-label");
  if (entranceLabel) {
    const hour = new Date().getHours();
    let greeting = "Good evening";
    if (hour >= 5 && hour < 12) greeting = "Good morning";
    else if (hour >= 12 && hour < 17) greeting = "Good afternoon";
    else if (hour >= 22 || hour < 5) greeting = "Up late? Me too";
    entranceLabel.textContent = greeting + " · Portfolio " + new Date().getFullYear();
  }

  // ---------- 5. The "xpulse" motorbike ----------
  const BIKE_DRAWING =
    '<svg viewBox="0 0 120 60" aria-hidden="true">' +
    '<circle cx="24" cy="44" r="13" class="bike-wheel"/>' +
    '<circle cx="96" cy="44" r="13" class="bike-wheel"/>' +
    '<path d="M24 44 L48 24 L78 24 L96 44" class="bike-frame"/>' +
    '<path d="M48 24 L60 44 L78 24" class="bike-frame"/>' +
    '<path d="M50 14 h26 l6 10 h-34 z" class="bike-tank"/>' +
    '<path d="M86 22 L82 8 L92 6" class="bike-frame"/>' +
    '<circle cx="70" cy="4" r="5" class="bike-rider-head"/>' +
    "</svg>";

  function rideTheBike() {
    const bike = document.createElement("div");
    bike.className = "xpulse-ride";
    bike.innerHTML = BIKE_DRAWING;
    document.body.appendChild(bike);
    SiteSound.playWhoosh();
    gsap.fromTo(
      bike,
      { x: -160 },
      {
        x: window.innerWidth + 160,
        duration: 3.2,
        ease: "power1.in",
        onComplete: function () {
          bike.remove();
        },
      }
    );
    // A little wheelie halfway across.
    gsap.to(bike, { rotation: -14, duration: 0.35, delay: 1.4, yoyo: true, repeat: 1, ease: "power2.out" });
  }

  // ---------- 4. Keyboard shortcuts (and listening for "xpulse") ----------
  const shortcutsPanel = document.getElementById("shortcuts-panel");
  let recentLetters = "";

  document.addEventListener("keydown", function (event) {
    if (event.ctrlKey || event.metaKey || event.altKey) {
      return; // leave normal browser shortcuts alone
    }
    const key = event.key.toLowerCase();

    // Remember the last 6 letters typed, to spot the word "xpulse".
    if (key.length === 1 && key >= "a" && key <= "z") {
      recentLetters = (recentLetters + key).slice(-6);
      if (recentLetters === "xpulse") {
        recentLetters = "";
        rideTheBike();
        return;
      }
    }

    const hasEntered = !document.getElementById("entrance");
    if (!hasEntered) {
      return;
    }
    if (key === "m") {
      document.getElementById("sound-toggle").click();
    } else if (key === "r") {
      document.getElementById("resume-button").click();
    } else if (key === "?" || (key === "/" && event.shiftKey)) {
      shortcutsPanel.classList.toggle("is-open");
    } else if (key === "escape") {
      shortcutsPanel.classList.remove("is-open");
    }
  });
})();
