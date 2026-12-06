/* ============================================================
   wafer.js: the background dots.

   A silicon wafer is a round disc cut into many small square "dies"
   (each die becomes one chip). Here every die is a 4 x 4 block of dots,
   the blocks sit inside a big circle, and the dots move away from the
   cursor, then spring back home when it leaves.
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

  function buildDots() {
    pixelRatio = Math.min(window.devicePixelRatio || 1, 2);
    screenWidth = window.innerWidth;
    screenHeight = window.innerHeight;
    canvas.width = screenWidth * pixelRatio;
    canvas.height = screenHeight * pixelRatio;
    context.setTransform(pixelRatio, 0, 0, pixelRatio, 0, 0);

    // The wafer: a huge circle whose centre sits low on the right,
    // so its curved edge sweeps across the bottom half of the hero.
    const waferCentreX = screenWidth * 0.7;
    const waferCentreY = screenHeight * 1.12;
    const waferRadius = screenHeight * 0.7;

    const dieSize = DOTS_PER_DIE_SIDE * DOT_SPACING + GAP_BETWEEN_DIES;
    dots = [];

    for (let dieTop = 0; dieTop < screenHeight + dieSize; dieTop += dieSize) {
      for (let dieLeft = 0; dieLeft < screenWidth + dieSize; dieLeft += dieSize) {
        // Only keep dies that are fully inside the wafer circle, like a real wafer.
        const dieCentreX = dieLeft + dieSize / 2;
        const dieCentreY = dieTop + dieSize / 2;
        const distanceFromCentre = Math.hypot(dieCentreX - waferCentreX, dieCentreY - waferCentreY);
        if (distanceFromCentre > waferRadius - dieSize) {
          continue;
        }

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

      // Move a small step towards the target every frame: this makes it feel springy.
      dot.x += (targetX - dot.x) * SPRING * 1.6;
      dot.y += (targetY - dot.y) * SPRING * 1.6;
      dot.heat += (targetHeat - dot.heat) * 0.12;

      // Mix grey (#bdb8af) into XPulse red (#d71920) depending on heat.
      const red = Math.round(189 + (215 - 189) * dot.heat);
      const green = Math.round(184 + (25 - 184) * dot.heat);
      const blue = Math.round(175 + (32 - 175) * dot.heat);
      const size = 1.6 + dot.heat * 1.6;

      context.fillStyle = "rgb(" + red + "," + green + "," + blue + ")";
      context.fillRect(dot.x - size / 2, dot.y - size / 2, size, size);
    }

    requestAnimationFrame(drawFrame);
  }

  function rememberPointer(event) {
    pointerX = event.clientX;
    pointerY = event.clientY;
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
