/* ============================================================
   cursor.js: the custom cursor (laptops and desktops only).

   A small red dot sits exactly on the mouse. A ring follows it
   a little late, which feels smooth. Over a link or button the ring
   grows and turns red. It also tells the surround sound where the mouse is.
   ============================================================ */

(function () {
  const dot = document.querySelector(".cursor-dot");
  const ring = document.querySelector(".cursor-ring");
  const hasMouse = window.matchMedia("(pointer: fine)").matches;

  let mouseX = window.innerWidth / 2;
  let mouseY = window.innerHeight / 2;
  let ringX = mouseX;
  let ringY = mouseY;

  window.addEventListener("pointermove", function (event) {
    mouseX = event.clientX;
    mouseY = event.clientY;

    if (hasMouse) {
      dot.classList.add("is-visible");
      ring.classList.add("is-visible");
      dot.style.transform = "translate(" + mouseX + "px, " + mouseY + "px)";
    }

    // Turn the mouse position into numbers from -1 (left / top) to 1 (right / bottom)
    // and hand them to the surround sound.
    const horizontal = (mouseX / window.innerWidth) * 2 - 1;
    const vertical = (mouseY / window.innerHeight) * 2 - 1;
    SiteSound.followCursor(horizontal, vertical);
  });

  // Hide the custom cursor when the mouse leaves the window.
  document.addEventListener("mouseleave", function () {
    dot.classList.remove("is-visible");
    ring.classList.remove("is-visible");
  });

  // Grow the ring over every link and button.
  // Only elements marked data-hover-sound also play the soft tick.
  document.querySelectorAll("a, button, [data-hover-sound]").forEach(function (element) {
    element.addEventListener("pointerenter", function () {
      ring.classList.add("is-hovering");
      if (element.hasAttribute("data-hover-sound")) {
        SiteSound.playHoverTick();
      }
    });
    element.addEventListener("pointerleave", function () {
      ring.classList.remove("is-hovering");
    });
  });

  // Every frame, move the ring 18% of the way to the mouse: that is the "lag".
  function moveRing() {
    ringX += (mouseX - ringX) * 0.18;
    ringY += (mouseY - ringY) * 0.18;
    ring.style.transform = "translate(" + ringX + "px, " + ringY + "px)";
    requestAnimationFrame(moveRing);
  }

  if (hasMouse) {
    requestAnimationFrame(moveRing);
  }
})();
