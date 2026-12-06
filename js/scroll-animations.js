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

  ScrollTrigger.create({
    trigger: "#how-i-work",
    start: "top top",
    end: "bottom bottom",
    onUpdate: function (trigger) {
      const lastIndex = statements.length - 1;
      showStatement(Math.min(lastIndex, Math.floor(trigger.progress * statements.length)));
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

  // The big counter: ticks from 40 down to 2 once it comes into view.
  const counter = document.querySelector(".big-number-value");
  if (counter) {
    const countState = { value: Number(counter.dataset.from) };
    ScrollTrigger.create({
      trigger: ".big-number-block",
      start: "top 75%",
      once: true,
      onEnter: function () {
        gsap.to(countState, {
          value: Number(counter.dataset.to),
          duration: 2.2,
          ease: "power3.inOut",
          onUpdate: function () {
            counter.textContent = Math.round(countState.value);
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

  // Fonts and images can change the page height after loading: re-measure.
  window.addEventListener("load", function () {
    ScrollTrigger.refresh();
  });

  return {
    start: function () {
      lenis.start();
    },
    scrollBy: function (pixels) {
      lenis.scrollTo(window.scrollY + pixels, { duration: 1.4 });
    },
  };
})();
