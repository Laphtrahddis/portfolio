/* ============================================================
   sections.js: builds every section below the hero from SITE_CONTENT
   (js/content.js). Each section has one small "render" function.

   To add a new section:
     1. add its text to content.js,
     2. add an empty <section id="..."> in index.html,
     3. write a renderSomething() function here and call it at the bottom,
     4. style it in css/sections.css.
   ============================================================ */

const Sections = (function () {
  // Makes text safe to put inside HTML (turns < > & " ' into harmless codes).
  function safe(text) {
    return String(text)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  function sectionLabel(text) {
    return '<p class="section-label"><span class="label-die"></span>' + safe(text) + "</p>";
  }

  // ---------- Small hand-drawn pictures (SVG) used on the project cards ----------
  const PROJECT_PICTURES = {
    wafer:
      '<svg viewBox="0 0 120 120" aria-hidden="true">' +
      '<circle cx="60" cy="60" r="52" class="picture-outline"/>' +
      '<path d="M40 112 h40" class="picture-outline"/>' +
      [24, 40, 56, 72, 88]
        .map(function (column) {
          return [24, 40, 56, 72, 88]
            .map(function (row) {
              const insideWafer = Math.hypot(column + 5 - 60, row + 5 - 60) < 44;
              if (!insideWafer) return "";
              const isHot = column === 56 && row === 40;
              return '<rect x="' + column + '" y="' + row + '" width="11" height="11" rx="1.5" class="' +
                (isHot ? "picture-accent" : "picture-fill") + '"/>';
            })
            .join("");
        })
        .join("") +
      "</svg>",
    coins:
      '<svg viewBox="0 0 120 120" aria-hidden="true">' +
      '<rect x="14" y="30" width="56" height="70" rx="6" class="picture-outline"/>' +
      '<path d="M26 48 h32 M26 60 h32 M26 72 h20" class="picture-outline"/>' +
      '<circle cx="84" cy="70" r="22" class="picture-accent"/>' +
      '<path d="M76 70 l6 6 l12 -13" class="picture-check"/>' +
      "</svg>",
    brackets:
      '<svg viewBox="0 0 120 120" aria-hidden="true">' +
      '<path d="M44 30 L22 60 L44 90" class="picture-outline picture-thick"/>' +
      '<path d="M76 30 L98 60 L76 90" class="picture-outline picture-thick"/>' +
      '<path d="M66 26 L54 94" class="picture-accent-line picture-thick"/>' +
      "</svg>",
  };

  // ---------- 4. How I work ----------
  function renderHowIWork() {
    const content = SITE_CONTENT.howIWork;
    const statementsHtml = content.statements
      .map(function (statement, index) {
        return (
          '<article class="statement" data-statement-index="' + index + '">' +
          '<h3 class="statement-headline">' + safe(statement.headline) + "</h3>" +
          '<p class="statement-detail">' + safe(statement.detail) + "</p>" +
          "</article>"
        );
      })
      .join("");

    const progressDies = content.statements
      .map(function (statement, index) {
        return '<span class="progress-die" data-progress-index="' + index + '"></span>';
      })
      .join("");

    const section = document.getElementById("how-i-work");
    section.style.setProperty("--statement-count", content.statements.length);
    section.innerHTML =
      '<div class="statements-stage">' +
      sectionLabel(content.label) +
      '<div class="statements">' + statementsHtml + "</div>" +
      '<div class="statement-progress" aria-hidden="true">' + progressDies + "</div>" +
      "</div>";
  }

  // ---------- 5. Experience ----------
  function renderExperience() {
    const content = SITE_CONTENT.experience;

    const rolesHtml = content.roles
      .map(function (role) {
        return (
          '<li class="role"><span class="role-title">' + safe(role.title) + "</span>" +
          '<span class="role-dates">' + safe(role.dates) + "</span></li>"
        );
      })
      .join("");

    const stepsHtml = content.ownershipSteps
      .map(function (step, index) {
        return (
          '<li class="ownership-step" data-step-index="' + index + '">' +
          '<span class="step-node"></span><span class="step-name">' + safe(step) + "</span></li>"
        );
      })
      .join("");

    const winsHtml = content.wins
      .map(function (win) {
        return (
          '<article class="win-card reveal-up">' +
          '<h4 class="win-title">' + safe(win.title) + "</h4>" +
          '<p class="win-text">' + safe(win.text) + "</p>" +
          "</article>"
        );
      })
      .join("");

    const bigNumber = content.bigNumber;

    document.getElementById("experience").innerHTML =
      '<div class="section-inner">' +
      sectionLabel(content.label) +
      '<div class="experience-header reveal-up">' +
      "<div>" +
      '<h2 class="section-title">' + safe(content.company) + "</h2>" +
      '<p class="experience-place">' + safe(content.place) + "</p>" +
      "</div>" +
      '<ul class="roles">' + rolesHtml + "</ul>" +
      "</div>" +
      '<p class="experience-summary reveal-up">' + safe(content.summary) + "</p>" +

      '<div class="ownership">' +
      '<h3 class="ownership-title reveal-up">' + safe(content.ownershipTitle) + "</h3>" +
      '<div class="ownership-track">' +
      '<span class="ownership-line"><span class="ownership-line-fill"></span></span>' +
      '<ol class="ownership-steps">' + stepsHtml + "</ol>" +
      "</div>" +
      "</div>" +

      '<div class="big-number-block">' +
      '<p class="big-number" aria-label="' + safe(bigNumber.from + " seconds down to " + bigNumber.to + " seconds") + '">' +
      '<span class="big-number-value" data-from="' + bigNumber.from + '" data-to="' + bigNumber.to + '">' +
      bigNumber.from + "</span>" +
      '<span class="big-number-unit">' + safe(bigNumber.unit) + "</span>" +
      "</p>" +
      '<p class="big-number-caption">' + safe(bigNumber.caption) + "</p>" +
      "</div>" +

      '<div class="wins">' + winsHtml + "</div>" +
      "</div>";
  }

  // ---------- 6. Projects ----------
  function renderProjects() {
    const content = SITE_CONTENT.projects;

    const cardsHtml = content.items
      .map(function (project) {
        const stackHtml = project.stack
          .map(function (tool) {
            return "<li>" + safe(tool) + "</li>";
          })
          .join("");
        return (
          '<article class="project-card">' +
          '<div class="project-picture">' + (PROJECT_PICTURES[project.picture] || "") + "</div>" +
          '<h3 class="project-name">' + safe(project.name) + "</h3>" +
          '<p class="project-tagline">' + safe(project.tagline) + "</p>" +
          '<p class="project-text">' + safe(project.text) + "</p>" +
          '<ul class="project-stack">' + stackHtml + "</ul>" +
          '<a class="project-link" href="' + safe(project.link) + '" target="_blank" rel="noopener" data-hover-sound>' +
          "View on GitHub <span aria-hidden=\"true\">↗</span></a>" +
          "</article>"
        );
      })
      .join("");

    const moreCard =
      '<a class="project-card project-card-more" href="' + safe(content.moreLink) +
      '" target="_blank" rel="noopener" data-hover-sound>' +
      '<span class="more-text">More on GitHub</span><span class="more-arrow" aria-hidden="true">↗</span></a>';

    document.getElementById("projects").innerHTML =
      '<div class="projects-pin">' +
      '<div class="projects-heading">' +
      sectionLabel(content.label) +
      '<p class="projects-intro">' + safe(content.intro) + "</p>" +
      '<p class="projects-hint">' + safe(content.hint) + "</p>" +
      "</div>" +
      '<div class="projects-track">' + cardsHtml + moreCard + "</div>" +
      "</div>";
  }

  // ---------- 7. Skills ----------
  function renderSkills() {
    const content = SITE_CONTENT.skills;
    const groupsHtml = content.groups
      .map(function (group) {
        const tilesHtml = group.items
          .map(function (skill) {
            return '<li class="skill-tile" data-hover-sound>' + safe(skill) + "</li>";
          })
          .join("");
        return (
          '<div class="skill-group reveal-up">' +
          '<p class="skill-group-name">' + safe(group.name) + "</p>" +
          '<ul class="skill-tiles">' + tilesHtml + "</ul>" +
          "</div>"
        );
      })
      .join("");

    document.getElementById("skills").innerHTML =
      '<div class="section-inner">' +
      sectionLabel(content.label) +
      '<h2 class="section-title reveal-up">' + safe(content.title) + "</h2>" +
      '<div class="chip-die">' +
      '<span class="die-corner die-corner-top-left"></span>' +
      '<span class="die-corner die-corner-bottom-right"></span>' +
      groupsHtml +
      "</div>" +
      "</div>";
  }

  // ---------- 8. Beyond work ----------
  function renderBeyondWork() {
    const content = SITE_CONTENT.beyondWork;

    // Tachometer for the bike card: tick marks drawn around an arc.
    let tachometerTicks = "";
    for (let tickNumber = 0; tickNumber <= 10; tickNumber++) {
      const angle = (-120 + tickNumber * 24) * (Math.PI / 180);
      const innerRadius = tickNumber % 2 === 0 ? 34 : 38;
      const isRedline = tickNumber >= 8;
      tachometerTicks +=
        '<line x1="' + (60 + Math.sin(angle) * innerRadius).toFixed(1) +
        '" y1="' + (64 - Math.cos(angle) * innerRadius).toFixed(1) +
        '" x2="' + (60 + Math.sin(angle) * 44).toFixed(1) +
        '" y2="' + (64 - Math.cos(angle) * 44).toFixed(1) +
        '" class="' + (isRedline ? "tach-tick tach-redline" : "tach-tick") + '"/>';
    }

    const moviesHtml = content.movies.favourites
      .map(function (movie) {
        return '<li class="film-frame">' + safe(movie) + "</li>";
      })
      .join("");

    const partsHtml = content.pcBuild.parts
      .map(function (part) {
        return '<li><span>' + safe(part) + '</span><span class="receipt-check">✓</span></li>';
      })
      .join("");

    const channelsHtml = content.watchlist.channels
      .map(function (channel) {
        return '<li class="channel-chip">' + safe(channel) + "</li>";
      })
      .join("");

    document.getElementById("me").innerHTML =
      '<div class="section-inner">' +
      sectionLabel(content.label) +
      '<h2 class="section-title reveal-up">' + safe(content.title) + "</h2>" +
      '<p class="beyond-intro reveal-up">' + safe(content.intro) + "</p>" +

      '<div class="bento">' +

      // Bike: click to rev the engine
      '<button class="bento-card bike-card reveal-up" id="bike-card" aria-label="Rev the engine">' +
      '<svg class="tachometer" viewBox="0 0 120 100" aria-hidden="true">' +
      tachometerTicks +
      '<line x1="60" y1="64" x2="60" y2="26" class="tach-needle" id="tach-needle"/>' +
      '<circle cx="60" cy="64" r="5" class="tach-hub"/>' +
      '<text x="60" y="92" class="tach-label">x1000 rpm</text>' +
      "</svg>" +
      '<h3 class="bento-title">' + safe(content.bike.title) + "</h3>" +
      '<p class="bento-text">' + safe(content.bike.text) + "</p>" +
      "</button>" +

      // Mountain: the dream
      '<article class="bento-card mountain-card reveal-up">' +
      '<svg class="mountain" viewBox="0 0 300 150" preserveAspectRatio="xMidYMax meet" aria-hidden="true">' +
      '<path d="M0 150 L70 70 L105 100 L170 20 L240 95 L270 75 L300 110 L300 150 Z" class="mountain-back"/>' +
      '<path d="M0 150 L90 95 L130 120 L190 60 L300 150 Z" class="mountain-front"/>' +
      '<path d="M20 148 C70 140 80 120 120 118 S160 90 170 70 S168 40 170 22" class="mountain-path" id="mountain-path"/>' +
      '<path d="M170 20 L170 4 L184 9 L170 14" class="mountain-flag"/>' +
      "</svg>" +
      '<h3 class="bento-title">' + safe(content.mountain.title) + "</h3>" +
      '<p class="bento-text">' + safe(content.mountain.text) + "</p>" +
      "</article>" +

      // Movies
      '<article class="bento-card movies-card reveal-up">' +
      '<h3 class="bento-title">' + safe(content.movies.title) + "</h3>" +
      '<ul class="film-strip">' + moviesHtml + "</ul>" +
      '<p class="bento-text">' + safe(content.movies.director) + "</p>" +
      '<p class="bento-text bento-text-soft">' + safe(content.movies.note) + "</p>" +
      "</article>" +

      // PC build receipt
      '<article class="bento-card receipt-card reveal-up">' +
      '<p class="receipt-head">ORDER #2020 · PC BUILD</p>' +
      '<h3 class="bento-title">' + safe(content.pcBuild.title) + "</h3>" +
      '<ul class="receipt-parts">' + partsHtml + "</ul>" +
      '<p class="bento-text">' + safe(content.pcBuild.story) + "</p>" +
      '<span class="receipt-stamp">' + safe(content.pcBuild.stamp) + "</span>" +
      "</article>" +

      // YouTube watchlist
      '<article class="bento-card watchlist-card reveal-up">' +
      '<h3 class="bento-title"><span class="play-icon" aria-hidden="true"></span>' + safe(content.watchlist.title) + "</h3>" +
      '<ul class="channel-chips">' + channelsHtml + "</ul>" +
      "</article>" +

      // F1 start lights: hover to start the sequence
      '<article class="bento-card racing-card reveal-up" id="racing-card">' +
      '<div class="start-lights" aria-hidden="true">' +
      "<span></span><span></span><span></span><span></span><span></span>" +
      "</div>" +
      '<h3 class="bento-title">' + safe(content.racing.title) + "</h3>" +
      '<p class="bento-text">' + safe(content.racing.text) + "</p>" +
      "</article>" +

      "</div>" +
      "</div>";
  }

  // ---------- 9. Video (only shown once a YouTube ID is filled in) ----------
  function renderVideo() {
    const content = SITE_CONTENT.video;
    const section = document.getElementById("video");
    if (!content.youtubeVideoId) {
      section.remove();
      return;
    }
    section.innerHTML =
      '<div class="section-inner">' +
      sectionLabel(content.label) +
      '<div class="video-frame reveal-up">' +
      '<iframe src="https://www.youtube-nocookie.com/embed/' + safe(content.youtubeVideoId) +
      '?rel=0&modestbranding=1" title="' + safe(content.label) +
      '" allow="accelerometer; autoplay; encrypted-media; picture-in-picture" allowfullscreen></iframe>' +
      "</div>" +
      "</div>";
  }

  // ---------- 10. Contact ----------
  function renderContact() {
    const content = SITE_CONTENT.contact;
    const linksHtml = content.links
      .map(function (link) {
        return (
          '<a class="contact-link" href="' + safe(link.url) + '" target="_blank" rel="noopener" data-hover-sound>' +
          safe(link.name) + ' <span aria-hidden="true">↗</span></a>'
        );
      })
      .join("");

    document.getElementById("contact").innerHTML =
      '<div class="section-inner">' +
      sectionLabel(content.label) +
      '<h2 class="contact-title reveal-up">' + safe(content.title) + "</h2>" +
      '<p class="contact-text reveal-up">' + safe(content.text) + "</p>" +
      '<div class="contact-actions reveal-up">' +
      '<button class="copy-email" id="copy-email" data-email="' + safe(content.email) + '" data-hover-sound>' +
      '<span class="copy-email-address">' + safe(content.email) + "</span>" +
      '<span class="copy-email-action" id="copy-email-action">Copy email</span>' +
      "</button>" +
      linksHtml +
      '<a class="contact-link" href="resume/Siddharth_Pal_Resume.pdf" download data-hover-sound>Resume <span aria-hidden="true">↓</span></a>' +
      "</div>" +
      '<footer class="site-footer">' +
      "<span>© 2026 Siddharth Pal</span>" +
      "<span>Hand-built with HTML, CSS &amp; JavaScript. The sound is generated live in your browser.</span>" +
      "</footer>" +
      "</div>";
  }

  renderHowIWork();
  renderExperience();
  renderProjects();
  renderSkills();
  renderBeyondWork();
  renderVideo();
  renderContact();

  return { safe: safe };
})();
