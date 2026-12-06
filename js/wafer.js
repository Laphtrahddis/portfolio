/* ============================================================
   wafer.js: the background dots.

   A silicon wafer is cut into many small square "dies" (each die becomes
   one chip). Here every die is a 4 x 4 block of dots, the blocks cover
   the whole screen, and the dots move away from the cursor, lifting up
   with a small shadow, then spring back home when it leaves.
   ============================================================ */

const Wafer = (function () {
  const canvas = document.getElementById("wafer");
  const context = canvas.getContext("2d");

  const DOT_SPACING = 13;        // pixels between dots inside one die
  const DOTS_PER_DIE_SIDE = 4;   // each die is 4 x 4 dots
  const GAP_BETWEEN_DIES = 13;   // empty space between dies
  const PUSH_RADIUS = 150;       // how far from the cursor dots feel the push
  const PUSH_STRENGTH = 26;      // how far a dot right under the cursor moves
  const SPRING = 0.09;           // how quickly dots return home

  let dots = [];
  let screenWidth = 0;
  let screenHeight = 0;
  let pixelRatio = 1;
  let pointerX = -9999;
  let pointerY = -9999;
  let ripples = []; // expanding rings, e.g. when Enter is clicked

  // Idle "inspection laser": when nobody moves the mouse for a few seconds,
  // a soft red line sweeps across the wafer, like a machine scanning chips.
  const IDLE_BEFORE_SCAN_MS = 3500;
  let lastPointerMoveTime = performance.now();
  let scanLineX = null; // null = no scan running

  function buildDots() {
    pixelRatio = Math.min(window.devicePixelRatio || 1, 2);
    screenWidth = window.innerWidth;
    screenHeight = window.innerHeight;
    canvas.width = screenWidth * pixelRatio;
    canvas.height = screenHeight * pixelRatio;
    context.setTransform(pixelRatio, 0, 0, pixelRatio, 0, 0);

    const dieSize = DOTS_PER_DIE_SIDE * DOT_SPACING + GAP_BETWEEN_DIES;
    dots = [];

    for (let dieTop = 0; dieTop < screenHeight + dieSize; dieTop += dieSize) {
      for (let dieLeft = 0; dieLeft < screenWidth + dieSize; dieLeft += dieSize) {
        for (let row = 0; row < DOTS_PER_DIE_SIDE; row++) {
          for (let column = 0; column < DOTS_PER_DIE_SIDE; column++) {
            const homeX = dieLeft + column * DOT_SPACING;
            const homeY = dieTop + row * DOT_SPACING;
            dots.push({
              homeX: homeX,
              homeY: homeY,
              x: homeX,
              y: homeY,
              heat: 0, // 0 = grey, 1 = fully red
            });
          }
        }
      }
    }
  }

  function addRipple(centreX, centreY) {
    ripples.push({ x: centreX, y: centreY, radius: 0 });
  }

  function drawFrame() {
    context.clearRect(0, 0, screenWidth, screenHeight);

    // Grow every ripple; forget the ones that have left the screen.
    ripples.forEach(function (ripple) {
      ripple.radius += 22;
    });
    ripples = ripples.filter(function (ripple) {
      return ripple.radius < Math.max(screenWidth, screenHeight) * 1.6;
    });

    // Start a new scan after some idle time; move it a little every frame.
    const isIdle = performance.now() - lastPointerMoveTime > IDLE_BEFORE_SCAN_MS;
    if (scanLineX === null && isIdle) {
      scanLineX = -120;
    }
    if (scanLineX !== null) {
      scanLineX += 6;
      if (scanLineX > screenWidth + 120) {
        scanLineX = null;
        lastPointerMoveTime = performance.now(); // wait again before the next sweep
      }
    }

    for (let dotIndex = 0; dotIndex < dots.length; dotIndex++) {
      const dot = dots[dotIndex];
      let targetX = dot.homeX;
      let targetY = dot.homeY;
      let targetHeat = 0;

      // 1. Push away from the cursor.
      const fromPointerX = dot.homeX - pointerX;
      const fromPointerY = dot.homeY - pointerY;
      const pointerDistance = Math.hypot(fromPointerX, fromPointerY);
      if (pointerDistance < PUSH_RADIUS && pointerDistance > 0.01) {
        const closeness = 1 - pointerDistance / PUSH_RADIUS; // 1 right under the cursor, 0 at the edge
        const push = closeness * closeness * PUSH_STRENGTH;
        targetX += (fromPointerX / pointerDistance) * push;
        targetY += (fromPointerY / pointerDistance) * push;
        targetHeat = closeness;
      }

      // 2. Ripples: dots on the ring of a ripple jump outwards and flash red.
      ripples.forEach(function (ripple) {
        const fromRippleX = dot.homeX - ripple.x;
        const fromRippleY = dot.homeY - ripple.y;
        const rippleDistance = Math.hypot(fromRippleX, fromRippleY);
        const distanceFromRing = Math.abs(rippleDistance - ripple.radius);
        if (distanceFromRing < 60 && rippleDistance > 0.01) {
          const strength = 1 - distanceFromRing / 60;
          targetX += (fromRippleX / rippleDistance) * strength * 14;
          targetY += (fromRippleY / rippleDistance) * strength * 14;
          targetHeat = Math.max(targetHeat, strength);
        }
      });

      // 3. The idle scan line warms up the dots it passes over.
      if (scanLineX !== null) {
        const distanceFromScan = Math.abs(dot.homeX - scanLineX);
        if (distanceFromScan < 70) {
          targetHeat = Math.max(targetHeat, (1 - distanceFromScan / 70) * 0.55);
        }
      }

      // Move a small step towards the target every frame: this makes it feel springy.
      dot.x += (targetX - dot.x) * SPRING * 1.6;
      dot.y += (targetY - dot.y) * SPRING * 1.6;
      dot.heat += (targetHeat - dot.heat) * 0.12;

      // Mix grey (#a8a399) into XPulse red (#d71920) depending on heat.
      const red = Math.round(168 + (215 - 168) * dot.heat);
      const green = Math.round(163 + (25 - 163) * dot.heat);
      const blue = Math.round(153 + (32 - 153) * dot.heat);
      const size = 1.9 + dot.heat * 1.8;

      // Every dot has a faint shadow. When a dot is pushed it "lifts",
      // so its shadow falls further away, which gives a 3D feel.
      const lift = 0.8 + dot.heat * 3;
      context.fillStyle = "rgba(60, 50, 40, " + (0.12 + dot.heat * 0.18) + ")";
      context.fillRect(dot.x - size / 2 + lift, dot.y - size / 2 + lift, size, size);

      context.fillStyle = "rgb(" + red + "," + green + "," + blue + ")";
      context.fillRect(dot.x - size / 2, dot.y - size / 2, size, size);
    }

    requestAnimationFrame(drawFrame);
  }

  function rememberPointer(event) {
    pointerX = event.clientX;
    pointerY = event.clientY;
    lastPointerMoveTime = performance.now();
  }

  window.addEventListener("pointermove", rememberPointer);
  window.addEventListener("pointerdown", rememberPointer);
  function forgetPointer() {
    pointerX = -9999;
    pointerY = -9999;
  }
  document.addEventListener("mouseleave", forgetPointer);
  // On phones the finger lifts off the screen, so the dots should settle back.
  window.addEventListener("pointerup", function (event) {
    if (event.pointerType !== "mouse") {
      forgetPointer();
    }
  });

  let resizeTimer = null;
  window.addEventListener("resize", function () {
    clearTimeout(resizeTimer);
    resizeTimer = setTimeout(buildDots, 150);
  });

  buildDots();
  requestAnimationFrame(drawFrame);

  return { addRipple: addRipple };
})();
