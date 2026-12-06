/* ============================================================
   scroll-animations.js: everything that moves when you scroll.

   - Lenis: makes the mouse-wheel scroll smooth and silky.
   - GSAP ScrollTrigger: runs animations at the right scroll position.

   Laptops get the full show (pinned statements, sideways projects).
   Phones (760px wide or less) get a simpler, normal vertical page.
   ============================================================ */

const SmoothScroll = (function () {
  gsap.registerPlugin(ScrollTrigger);

  // ---------- Smooth scrolling ----------
  // Every visit starts at the very bottom of the page, blurred behind the entrance
  // screen (his idea). Enter then rewinds the whole page up to the top.
  if ("scrollRestoration" in history) {
    history.scrollRestoration = "manual";
  }

  const lenis = new Lenis({ duration: 1.15, smoothWheel: true });
  lenis.on("scroll", ScrollTrigger.update);
  gsap.ticker.add(function (timeInSeconds) {
    lenis.raf(timeInSeconds * 1000);
  });
  gsap.ticker.lagSmoothing(0);
  lenis.stop(); // stays still until the visitor clicks Enter

  // Section links in the top bar glide to their section instead of jumping.
  document.querySelectorAll('a[href^="#"]').forEach(function (link) {
    link.addEventListener("click", function (event) {
      const target = document.querySelector(link.getAttribute("href"));
      if (target) {
        event.preventDefault();
        lenis.scrollTo(target, { offset: 0, duration: 1.6 });
      }
    });
  });

  // ---------- Nav bar: a red pill slides to the link of the section you're reading ----------
  const navMarker = document.querySelector(".nav-marker");
  const navLinks = document.querySelectorAll(".nav-links a");

  function highlightNavLink(activeLink) {
    navLinks.forEach(function (link) {
      link.classList.toggle("is-current", link === activeLink);
    });
    if (!activeLink) {
      navMarker.style.opacity = 0;
      return;
    }
    navMarker.style.opacity = 1;
    navMarker.style.width = activeLink.offsetWidth + "px";
    navMarker.style.transform = "translateX(" + activeLink.offsetLeft + "px)";
  }

  // On every scroll: the current section is the last one whose top has passed
  // the middle of the screen (or 85% for the short last section, which can't reach the middle).
  function updateCurrentNavLink() {
    let currentLink = null;
    navLinks.forEach(function (link) {
      const section = document.querySelector(link.getAttribute("href"));
      if (!section) {
        return;
      }
      const lineToPass = section.id === "contact" ? 0.85 : 0.5;
      if (section.getBoundingClientRect().top < window.innerHeight * lineToPass) {
        currentLink = link;
      }
    });
    highlightNavLink(currentLink);
  }

  ScrollTrigger.create({ start: 0, end: "max", onUpdate: updateCurrentNavLink });

  // ---------- Music builds up as you scroll ----------
  // Each section says how much music it wants (data-music-level in index.html).
  document.querySelectorAll("[data-music-level]").forEach(function (section) {
    ScrollTrigger.create({
      trigger: section,
      start: "top 60%",
      end: "bottom 60%",
      onToggle: function (trigger) {
        if (trigger.isActive) {
          Music.setLevel(Number(section.dataset.musicLevel));
        }
      },
    });
  });
  // Back at the very top: only the calm pad.
  ScrollTrigger.create({
    trigger: ".hero",
    start: "top top",
    end: "bottom 60%",
    onEnterBack: function () {
      Music.setLevel(0);
    },
  });

  // ---------- The road: the red line fills and the bike rides down as you scroll ----------
  const roadFill = document.getElementById("road-fill");
  const roadBike = document.getElementById("road-bike");
  ScrollTrigger.create({
    start: 0,
    end: "max",
    onUpdate: function (trigger) {
      roadFill.style.transform = "scaleY(" + trigger.progress + ")";
      roadBike.style.top = trigger.progress * 100 + "%";
    },
  });

  // ---------- Headings "decode" like a terminal when they appear ----------
  const SCRAMBLE_CHARACTERS = "ABCDEFGHIJKLMNOPQRSTUVWXYZ#%&*<>/01";

  function decodeText(element) {
    const finalText = element.dataset.finalText;
    const totalFrames = 28;
    let frame = 0;
    function drawFrame() {
      frame++;
      // Letters before this position are already correct; the rest are random.
      const settledLetters = Math.floor((frame / totalFrames) * finalText.length);
      let shownText = "";
      for (let letterIndex = 0; letterIndex < finalText.length; letterIndex++) {
        const letter = finalText[letterIndex];
        if (letterIndex < settledLetters || letter === " ") {
          shownText += letter;
        } else {
          shownText += SCRAMBLE_CHARACTERS[Math.floor(Math.random() * SCRAMBLE_CHARACTERS.length)];
        }
      }
      element.textContent = shownText;
      if (frame < totalFrames) {
        requestAnimationFrame(drawFrame);
      } else {
        element.textContent = finalText;
      }
    }
    drawFrame();
  }

  document.querySelectorAll("[data-decode]").forEach(function (element) {
    element.dataset.finalText = element.textContent;
    ScrollTrigger.create({
      trigger: element,
      start: "top 90%",
      once: true,
      onEnter: function () {
        decodeText(element);
      },
    });
  });

  // ---------- Cards and text slide up as they come into view ----------
  ScrollTrigger.batch(".reveal-up", {
    start: "top 88%",
    once: true,
    onEnter: function (elements) {
      gsap.to(elements, {
        opacity: 1,
        y: 0,
        duration: 1,
        ease: "expo.out",
        stagger: 0.08,
      });
    },
  });

  // ---------- 4. How I work: swap statements as you scroll ----------
  const statements = document.querySelectorAll(".statement");
  const progressDies = document.querySelectorAll(".progress-die");
  let activeStatementIndex = -1;

  function showStatement(newIndex) {
    if (newIndex === activeStatementIndex) {
      return;
    }
    activeStatementIndex = newIndex;
    statements.forEach(function (statement, index) {
      statement.classList.toggle("is-active", index === newIndex);
      statement.classList.toggle("is-past", index < newIndex);
    });
    progressDies.forEach(function (die, index) {
      die.classList.toggle("is-active", index === newIndex);
    });
  }

  // Inside the current statement, fill its words and its bar as you scroll,
  // so even a tiny trackpad scroll visibly changes something.
  function fillStatement(statementIndex, progressInsideStatement) {
    const statement = statements[statementIndex];
    const words = statement.querySelectorAll(".word");
    // All words are filled by 70% of the way through, then the bar finishes.
    const wordsToFill = Math.ceil((progressInsideStatement / 0.7) * words.length);
    words.forEach(function (word, wordIndex) {
      word.classList.toggle("is-filled", wordIndex < wordsToFill);
    });
    statement.querySelector(".statement-bar-fill").style.transform =
      "scaleX(" + progressInsideStatement + ")";
  }

  ScrollTrigger.create({
    trigger: "#how-i-work",
    start: "top top",
    end: "bottom bottom",
    onUpdate: function (trigger) {
      const lastIndex = statements.length - 1;
      const position = Math.min(trigger.progress * statements.length, statements.length - 0.0001);
      const currentIndex = Math.min(lastIndex, Math.floor(position));
      showStatement(currentIndex);
      fillStatement(currentIndex, position - currentIndex);
    },
  });
  showStatement(0);

  // ---------- 5. Experience: the ownership line fills in, steps light up ----------
  const ownershipSteps = document.querySelectorAll(".ownership-step");
  const isPhone = window.matchMedia("(max-width: 760px)").matches;

  ScrollTrigger.create({
    trigger: ".ownership-track",
    start: "top 80%",
    end: isPhone ? "bottom 50%" : "top 35%",
    scrub: 0.6,
    onUpdate: function (trigger) {
      const fill = document.querySelector(".ownership-line-fill");
      fill.style.transform = (isPhone ? "scaleY(" : "scaleX(") + trigger.progress + ")";
      ownershipSteps.forEach(function (step, index) {
        const stepPosition = index / (ownershipSteps.length - 1);
        step.classList.toggle("is-lit", trigger.progress >= stepPosition - 0.01);
      });
    },
  });

  // The big counter: ticks from 40 down to 2 every time the card comes into view
  // (from above or below), so a visitor who scrolls fast still sees it happen.
  const counter = document.querySelector(".big-number-value");
  if (counter) {
    const startValue = Number(counter.dataset.from);
    const endValue = Number(counter.dataset.to);
    const countState = { value: startValue };
    let countTween = null;

    function playCountdown() {
      if (countTween) countTween.kill();
      countState.value = startValue;
      counter.textContent = startValue;
      countTween = gsap.to(countState, {
        value: endValue,
        duration: 1.8,
        delay: 0.35, // wait for the card's fade-in, so the 40 is seen first
        ease: "power2.out",
        onUpdate: function () {
          counter.textContent = Math.round(countState.value);
        },
      });
    }

    ScrollTrigger.create({
      trigger: ".win-card-counter",
      start: "top 70%",
      end: "bottom 15%",
      onEnter: playCountdown,
      onEnterBack: playCountdown,
    });
  }

  // The music minutes count up from 0 when the card comes into view.
  const minutesCounter = document.querySelector(".music-minutes");
  if (minutesCounter) {
    const minutesState = { value: 0 };
    ScrollTrigger.create({
      trigger: minutesCounter,
      start: "top 85%",
      once: true,
      onEnter: function () {
        gsap.to(minutesState, {
          value: Number(minutesCounter.dataset.countTo),
          duration: 2.4,
          ease: "power2.out",
          onUpdate: function () {
            minutesCounter.textContent = Math.round(minutesState.value).toLocaleString("en-IN");
          },
        });
      },
    });
  }

  // ---------- 6. Projects: sideways scroll on laptops ----------
  const sizeRules = gsap.matchMedia();
  sizeRules.add("(min-width: 761px)", function () {
    const track = document.querySelector(".projects-track");
    function distanceToSlide() {
      return Math.max(0, track.scrollWidth - window.innerWidth + 40);
    }
    gsap.to(track, {
      x: function () {
        return -distanceToSlide();
      },
      ease: "none",
      scrollTrigger: {
        trigger: ".projects-pin",
        start: "top top",
        end: function () {
          return "+=" + distanceToSlide();
        },
        pin: true,
        scrub: 0.8,
        invalidateOnRefresh: true,
        onEnter: function () {
          SiteSound.playWhoosh();
        },
      },
    });
  });

  // ---------- 8. Beyond work: the mountain path draws itself ----------
  const mountainPath = document.getElementById("mountain-path");
  if (mountainPath) {
    const pathLength = mountainPath.getTotalLength();
    mountainPath.style.strokeDasharray = pathLength;
    mountainPath.style.strokeDashoffset = pathLength;
    gsap.to(mountainPath, {
      strokeDashoffset: 0,
      ease: "none",
      scrollTrigger: { trigger: ".mountain-card", start: "top 85%", end: "bottom 45%", scrub: 0.8 },
      onComplete: function () {
        mountainPath.style.strokeDasharray = "5 6";
      },
    });
  }

  // The sideways Projects pin is created after "How I work" in this file, but sits
  // above it on the page. Sorting makes ScrollTrigger measure them top to bottom,
  // so the pin's extra scroll length is counted before "How I work" is measured.
  ScrollTrigger.sort();
  ScrollTrigger.refresh();

  // Fonts and images can change the page height after loading: re-measure.
  window.addEventListener("load", function () {
    ScrollTrigger.sort();
    ScrollTrigger.refresh();
    jumpToBottom();
  });

  let hasRewound = false;

  // Parks the page at the very bottom while the entrance screen is up. The page
  // can still grow (fonts, images), so this runs again whenever that may happen.
  function jumpToBottom() {
    if (hasRewound) {
      return;
    }
    // Only move the real page here. Asking Lenis to scroll as well used its old idea
    // of the page height, which could pull the page back up by a screen or so.
    lenis.resize();
    window.scrollTo(0, document.documentElement.scrollHeight);
    ScrollTrigger.update();
  }
  jumpToBottom();
  if (document.fonts) {
    document.fonts.ready.then(jumpToBottom);
  }
  document.querySelectorAll("img").forEach(function (image) {
    image.addEventListener("load", jumpToBottom);
  });
  window.addEventListener("resize", jumpToBottom);
  // ScrollTrigger re-measures the page (and adds pin space) on its own schedule.
  ScrollTrigger.addEventListener("refresh", jumpToBottom);
  // Belt and braces: keep re-parking twice a second until the visitor enters.
  const parkingTimer = setInterval(function () {
    if (hasRewound) {
      clearInterval(parkingTimer);
      return;
    }
    jumpToBottom();
  }, 500);

  const REWIND_SECONDS = 2.4;

  return {
    start: function () {
      lenis.start();
    },
    // Glides from wherever the page is (the bottom, at first) up to the top.
    // Returns how long the trip takes (0 if the page is already at the top).
    rewindToTop: function () {
      hasRewound = true;
      lenis.resize();
      lenis.start();
      if (window.scrollY < 50) {
        return 0;
      }
      lenis.scrollTo(0, {
        duration: REWIND_SECONDS,
        force: true,
        easing: function (progress) {
          // ease in and out, so the trip starts and lands softly
          return progress < 0.5
            ? 4 * progress * progress * progress
            : 1 - Math.pow(-2 * progress + 2, 3) / 2;
        },
      });
      return REWIND_SECONDS;
    },
    scrollBy: function (pixels) {
      lenis.scrollTo(window.scrollY + pixels, { duration: 1.4 });
    },
  };
})();
