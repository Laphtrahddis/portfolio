/* ============================================================
   contact-dock.js: the floating contact buttons.

   While you read the site, the buttons float on the right edge as small
   round bubbles. When you reach the Contact section, they fly down and
   land in a row under "Let's build something." Scroll back up and they
   fly back. The flying is done with GSAP Flip: it remembers where each
   button was, moves it in the page, then animates the jump smoothly.
   ============================================================ */

(function () {
  gsap.registerPlugin(Flip);

  const dock = document.getElementById("contact-dock");
  const landingSlot = document.getElementById("contact-dock-slot");
  const buttons = Array.from(dock.querySelectorAll(".dock-button"));
  const isPhone = window.matchMedia("(max-width: 760px)").matches;

  // ---------- What each button does when clicked ----------
  buttons.forEach(function (button) {
    if (!button.dataset.copy) {
      return; // links and the download work on their own
    }
    const label = button.querySelector(".dock-label");
    button.addEventListener("click", function () {
      navigator.clipboard
        .writeText(button.dataset.copy)
        .then(function () {
          label.textContent = "Copied ✓";
          button.classList.add("is-copied");
        })
        .catch(function () {
          label.textContent = button.dataset.copy; // show the email if copying is blocked
        });
      setTimeout(function () {
        label.textContent = button.dataset.label;
        button.classList.remove("is-copied");
      }, 2200);
    });
  });

  // On phones there is no room for a floating dock: the buttons simply live in the Contact section.
  if (isPhone) {
    buttons.forEach(function (button) {
      landingSlot.appendChild(button);
    });
    landingSlot.classList.add("has-buttons");
    return;
  }

  // ---------- Fly the buttons between the dock and the landing slot ----------
  function moveButtons(destination, isLanding) {
    const startState = Flip.getState(buttons);
    buttons.forEach(function (button) {
      destination.appendChild(button);
    });
    landingSlot.classList.toggle("has-buttons", isLanding);
    Flip.from(startState, {
      duration: 0.9,
      ease: isLanding ? "back.out(1.3)" : "power3.inOut",
      stagger: 0.07,
      absolute: true,
      scale: true,
      onStart: function () {
        // While flying they are round "bubbles".
        buttons.forEach(function (button) {
          button.classList.add("is-flying");
        });
      },
      onComplete: function () {
        buttons.forEach(function (button) {
          button.classList.remove("is-flying");
        });
      },
    });
  }

  // The hero already has a resume card, so the dock only appears once the hero scrolls away.
  ScrollTrigger.create({
    trigger: ".hero",
    start: "bottom 70%",
    onEnter: function () {
      gsap.to(dock, { opacity: 1, x: 0, duration: 0.6, ease: "power3.out" });
    },
    onLeaveBack: function () {
      gsap.to(dock, { opacity: 0, x: 30, duration: 0.4, ease: "power2.in" });
    },
  });

  ScrollTrigger.create({
    trigger: "#projects",
    start: "top top",
    end: "bottom 90%",
    toggleClass: { targets: dock, className: "is-tucked" },
  });

  // Land when the slot itself comes into view (works for both footer styles).
  ScrollTrigger.create({
    trigger: landingSlot,
    start: "top 85%",
    onEnter: function () {
      moveButtons(landingSlot, true);
    },
    onLeaveBack: function () {
      moveButtons(dock, false);
    },
  });
})();
