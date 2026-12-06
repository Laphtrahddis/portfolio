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
    return '<p class="section-label"><span class="label-die"></span><span class="label-text" data-decode>' +
      safe(text) + "</span></p>";
  }

  // A small line from a film or song, with its source. place = a key of SITE_CONTENT.quotes.
  function quoteHtml(place, extraClass) {
    const quote = SITE_CONTENT.quotes[place];
    if (!quote) {
      return "";
    }
    return (
      '<figure class="site-quote ' + (extraClass || "") + '">' +
      "<blockquote>“" + safe(quote.text) + "”</blockquote>" +
      "<figcaption>" + safe(quote.source) + "</figcaption>" +
      "</figure>"
    );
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
        // Each word gets its own span, so words can fill in one by one while you scroll.
        const wordsHtml = statement.headline
          .split(" ")
          .map(function (word) {
            return '<span class="word">' + safe(word) + "</span>";
          })
          .join(" ");
        return (
          '<article class="statement" data-statement-index="' + index + '">' +
          '<h3 class="statement-headline">' + wordsHtml + "</h3>" +
          '<p class="statement-detail">' + safe(statement.detail) + "</p>" +
          '<span class="statement-bar"><span class="statement-bar-fill"></span></span>' +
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
      quoteHtml("howIWork", "stage-quote") +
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

    const highlightsHtml = content.highlights
      .map(function (highlight) {
        if (highlight.type === "counter") {
          return (
            '<article class="win-card win-card-counter reveal-up">' +
            '<h4 class="win-title">' + safe(highlight.title) + "</h4>" +
            '<p class="big-number" aria-label="' + safe(highlight.from + " seconds down to " + highlight.to + " seconds") + '">' +
            '<span class="big-number-value" data-from="' + highlight.from + '" data-to="' + highlight.to + '">' +
            highlight.from + "</span>" +
            '<span class="big-number-unit">' + safe(highlight.unit) + "</span>" +
            "</p>" +
            '<p class="win-text">' + safe(highlight.text) + "</p>" +
            "</article>"
          );
        }
        return (
          '<article class="win-card reveal-up">' +
          '<h4 class="win-title">' + safe(highlight.title) + "</h4>" +
          '<p class="win-text">' + safe(highlight.text) + "</p>" +
          "</article>"
        );
      })
      .join("");


    document.getElementById("experience").innerHTML =
      '<div class="section-inner">' +
      sectionLabel(content.label) +
      '<div class="experience-header reveal-up">' +
      "<div>" +
      '<h2 class="section-title" data-decode>' + safe(content.company) + "</h2>" +
      '<p class="experience-place">' + safe(content.place) + "</p>" +
      "</div>" +
      '<ul class="roles">' + rolesHtml + "</ul>" +
      "</div>" +
      '<p class="experience-summary reveal-up">' + safe(content.summary) + "</p>" +

      '<div class="wins">' + highlightsHtml + "</div>" +
      '<div class="ownership">' +
      '<h3 class="ownership-title reveal-up">' + safe(content.ownershipTitle) + "</h3>" +
      (content.ownershipNote ? '<p class="ownership-note reveal-up">' + safe(content.ownershipNote) + "</p>" : "") +
      '<div class="ownership-track">' +
      '<span class="ownership-line"><span class="ownership-line-fill"></span></span>' +
      '<ol class="ownership-steps">' + stepsHtml + "</ol>" +
      "</div>" +
      "</div>" +
      quoteHtml("experience", "reveal-up") +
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
      quoteHtml("projects", "projects-quote") +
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
      '<h2 class="section-title reveal-up" data-decode>' + safe(content.title) + "</h2>" +
      '<div class="chip-die">' +
      '<span class="die-corner die-corner-top-left"></span>' +
      '<span class="die-corner die-corner-bottom-right"></span>' +
      groupsHtml +
      "</div>" +
      quoteHtml("skills", "reveal-up") +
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
        if (movie.poster) {
          return (
            '<li class="film-poster has-image" style="--poster-colour:' + safe(movie.colour) + '">' +
            '<img src="' + safe(movie.poster) + '" alt="' + safe(movie.name + " (" + movie.year + ")") + '" loading="lazy">' +
            "</li>"
          );
        }
        return (
          '<li class="film-poster" style="--poster-colour:' + safe(movie.colour) + '">' +
          '<span class="film-year">' + safe(movie.year) + "</span>" +
          '<span class="film-name">' + safe(movie.name) + "</span>" +
          "</li>"
        );
      })
      .join("");

    const partsHtml = content.pcBuild.parts
      .map(function (part) {
        return '<li><span class="receipt-part">' + safe(part[0]) + "</span><span>" + safe(part[1]) + "</span></li>";
      })
      .join("");

    // Random-looking but fixed star positions for the night sky (same every visit).
    let nightStars = "";
    for (let starIndex = 0; starIndex < 28; starIndex++) {
      const starX = (starIndex * 97) % 300;
      const starY = (starIndex * 53) % 70 + 4;
      const starSize = starIndex % 4 === 0 ? 1.4 : 0.8;
      nightStars += '<circle cx="' + starX + '" cy="' + starY + '" r="' + starSize +
        '" class="star" style="--twinkle-delay:' + (starIndex % 7) * 0.4 + 's"/>';
    }

    const music = content.music;
    const topArtistsHtml = music.topArtists
      .map(function (artist) {
        return "<li>" + safe(artist) + "</li>";
      })
      .join("");
    const topSongsHtml = music.topSongs
      .map(function (song) {
        return "<li><span class=\"song-name\">" + safe(song.name) + "</span>" +
          "<span class=\"song-by\">" + safe(song.by) + "</span></li>";
      })
      .join("");
    // 24 thin bars for the equaliser; their heights are animated in CSS.
    let equaliserBars = "";
    for (let barIndex = 0; barIndex < 24; barIndex++) {
      equaliserBars += '<span style="--bar-delay:' + (-(barIndex * 0.37) % 1.3).toFixed(2) + 's"></span>';
    }

    const channelsHtml = content.watchlist.channels
      .map(function (channel) {
        return '<li class="channel-chip">' + safe(channel) + "</li>";
      })
      .join("");

    document.getElementById("me").innerHTML =
      '<div class="section-inner">' +
      sectionLabel(content.label) +
      '<h2 class="section-title reveal-up" data-decode>' + safe(content.title) + "</h2>" +
      '<p class="beyond-intro reveal-up">' + safe(content.intro) + "</p>" +

      '<div class="bento">' +

      // Bike: click to rev the engine
      '<button class="bento-card bike-card reveal-up" id="bike-card" aria-label="Rev the tachometer">' +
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
      '<article class="bento-card mountain-card reveal-up" id="mountain-card">' +
      '<svg class="mountain" viewBox="0 0 300 150" preserveAspectRatio="xMidYMax meet" aria-hidden="true">' +
      // Stars and a moon, only visible at night (visitor's local time), see main.js.
      '<g class="night-sky">' + nightStars + '<circle cx="262" cy="26" r="9" class="moon"/></g>' +
      '<path d="M0 150 L70 70 L105 100 L170 20 L240 95 L270 75 L300 110 L300 150 Z" class="mountain-back"/>' +
      '<path d="M0 150 L90 95 L130 120 L190 60 L300 150 Z" class="mountain-front"/>' +
      '<path d="M20 148 C70 140 80 120 120 118 S160 90 170 70 S168 40 170 22" class="mountain-path" id="mountain-path"/>' +
      '<path d="M170 20 L170 4 L184 9 L170 14" class="mountain-flag"/>' +
      "</svg>" +
      '<h3 class="bento-title">' + safe(content.mountain.title) + "</h3>" +
      '<p class="bento-text">' + safe(content.mountain.text) + "</p>" +
      quoteHtml("mountain", "card-quote") +
      "</article>" +

      // Movies
      '<article class="bento-card movies-card reveal-up">' +
      '<h3 class="bento-title">' + safe(content.movies.title) + "</h3>" +
      '<ul class="film-posters">' + moviesHtml + "</ul>" +
      '<p class="bento-text bento-text-soft">' + safe(content.movies.note) + "</p>" +
      "</article>" +

      // PC build receipt
      '<article class="bento-card receipt-card reveal-up">' +
      '<p class="receipt-head">ORDER #2020 · PC BUILD</p>' +
      '<h3 class="bento-title">' + safe(content.pcBuild.title) + "</h3>" +
      '<p class="bento-text">' + safe(content.pcBuild.intro) + "</p>" +
      '<ul class="receipt-parts">' + partsHtml + "</ul>" +
      '<p class="bento-text">' + safe(content.pcBuild.story) + "</p>" +
      "</article>" +

      // YouTube watchlist
      '<article class="bento-card watchlist-card reveal-up">' +
      '<h3 class="bento-title"><span class="play-icon" aria-hidden="true"></span>' + safe(content.watchlist.title) + "</h3>" +
      '<ul class="channel-chips">' + channelsHtml + "</ul>" +
      "</article>" +

      // Music: Spotify Wrapped stats
      '<article class="bento-card music-card reveal-up">' +
      '<div class="music-headline">' +
      '<div>' +
      '<h3 class="bento-title">' + safe(music.title) + "</h3>" +
      '<p class="bento-text">' + safe(music.subtitle) + "</p>" +
      "</div>" +
      '<div class="music-headline-right">' +
      '<div class="equaliser" aria-hidden="true">' + equaliserBars + "</div>" +
      // A vinyl record: spins slowly, and faster while the site's sound is on.
      '<svg class="vinyl" viewBox="0 0 100 100" aria-hidden="true">' +
      '<circle cx="50" cy="50" r="49" class="vinyl-disc"/>' +
      '<circle cx="50" cy="50" r="40" class="vinyl-groove"/>' +
      '<circle cx="50" cy="50" r="33" class="vinyl-groove"/>' +
      '<circle cx="50" cy="50" r="26" class="vinyl-groove"/>' +
      '<circle cx="50" cy="50" r="17" class="vinyl-label"/>' +
      '<text x="50" y="54" class="vinyl-text">SP</text>' +
      '<circle cx="50" cy="50" r="2" class="vinyl-hole"/>' +
      '<path d="M50 3 A47 47 0 0 1 90 26" class="vinyl-shine"/>' +
      "</svg>" +
      "</div>" +
      "</div>" +
      '<div class="music-grid">' +
      '<div class="music-stat">' +
      '<p class="music-minutes" data-count-to="' + music.minutes + '">0</p>' +
      '<p class="music-label">minutes listened · that\'s about ' + Math.round(music.minutes / 60 / 24) + " days</p>" +
      '<p class="music-label">Top genre: <strong>' + safe(music.topGenre) + "</strong></p>" +
      '<p class="music-label">Top album: <strong>' + safe(music.topAlbum.name) + "</strong> (" +
      safe(music.topAlbum.by) + "), " + music.topAlbum.minutes.toLocaleString("en-IN") + " minutes</p>" +
      "</div>" +
      '<div><p class="music-list-title">Top artists</p><ol class="music-list">' + topArtistsHtml + "</ol></div>" +
      '<div><p class="music-list-title">Top songs</p><ol class="music-list music-songs">' + topSongsHtml + "</ol></div>" +
      "</div>" +
      quoteHtml("music", "card-quote") +
      "</article>" +

      // Tall card: a height bar from 5 ft to 7 ft with a red marker at his height
      // Tall card and, to its right, the tiny clip share one full-width row.
      '<div class="tall-row">' +
      '<article class="bento-card tall-card reveal-up">' +
      '<h3 class="bento-title">' + safe(content.tall.title) + "</h3>" +
      '<div class="height-bar" style="--height-position:' +
      ((content.tall.heightInInches - 60) / 24 * 100).toFixed(1) + '%">' +
      '<span class="height-fill"></span>' +
      '<span class="height-marker"><span class="height-marker-label">me</span></span>' +
      '<span class="height-tick" style="left:0%">5′</span>' +
      '<span class="height-tick" style="left:50%">6′</span>' +
      '<span class="height-tick" style="left:100%">7′</span>' +
      "</div>" +
      '<ul class="tall-jokes">' +
      content.tall.jokes
        .map(function (joke) {
          return "<li>" + safe(joke) + "</li>";
        })
        .join("") +
      "</ul>" +
      "</article>" +
      tinyClipHtml(content.tinyClip) +
      "</div>" +

      // F1 start lights: hover to start the sequence
      '<article class="bento-card racing-card reveal-up" id="racing-card">' +
      '<div class="start-lights" aria-hidden="true">' +
      "<span></span><span></span><span></span><span></span><span></span>" +
      "</div>" +
      '<h3 class="bento-title">' + safe(content.racing.title) + "</h3>" +
      '<p class="bento-text">' + safe(content.racing.text) + "</p>" +
      "</article>" +

      "</div>" +
      quoteHtml("beyondWork", "reveal-up") +
      "</div>";
  }

  // A thumb-sized looping clip (muted, so browsers allow autoplay).
  function tinyClipHtml(clip) {
    if (!clip || !clip.video) return "";
    return (
      '<figure class="tiny-clip reveal-up">' +
      '<video class="tiny-clip-video" autoplay muted loop playsinline preload="metadata" poster="' +
      safe(clip.poster) + '">' +
      (clip.videoWebm ? '<source src="' + safe(clip.videoWebm) + '" type="video/webm">' : "") +
      '<source src="' + safe(clip.video) + '" type="video/mp4">' +
      "</video>" +
      "<figcaption>" + safe(clip.caption) + "</figcaption>" +
      "</figure>"
    );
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
  // Small icons for the contact buttons (simple SVG drawings).
  const CONTACT_ICONS = {
    email:
      '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3" y="5" width="18" height="14" rx="2.5"/>' +
      '<path d="M4 7l8 6 8-6"/></svg>',
    linkedin:
      '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3" y="3" width="18" height="18" rx="4"/>' +
      '<path d="M8 10.5V17M8 7.5v.01M12 17v-6.5M12 13.2c0-1.6 1-2.7 2.4-2.7S16.5 11.5 16.5 13v4"/></svg>',
    github:
      '<svg viewBox="0 0 16 16" aria-hidden="true" class="icon-filled"><path d="M8 0C3.58 0 0 3.58 0 8c0 3.54 2.29 6.53 5.47 7.59.4.07.55-.17.55-.38 0-.19-.01-.82-.01-1.49-2.01.37-2.53-.49-2.69-.94-.09-.23-.48-.94-.82-1.13-.28-.15-.68-.52-.01-.53.63-.01 1.08.58 1.23.82.72 1.21 1.87.87 2.33.66.07-.52.28-.87.51-1.07-1.78-.2-3.64-.89-3.64-3.95 0-.87.31-1.59.82-2.15-.08-.2-.36-1.02.08-2.12 0 0 .67-.21 2.2.82.64-.18 1.32-.27 2-.27.68 0 1.36.09 2 .27 1.53-1.04 2.2-.82 2.2-.82.44 1.1.16 1.92.08 2.12.51.56.82 1.27.82 2.15 0 3.07-1.87 3.75-3.65 3.95.29.25.54.73.54 1.48 0 1.07-.01 1.93-.01 2.2 0 .21.15.46.55.38A8.013 8.013 0 0016 8c0-4.42-3.58-8-8-8z"/></svg>',
    resume:
      '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 4v11M7 10.5l5 5 5-5M5 20h14"/></svg>',
  };

  // The floating contact buttons (right side of the screen).
  function renderContactDock() {
    const content = SITE_CONTENT.contact;
    const buttonsHtml = content.buttons
      .map(function (button) {
        const inner =
          '<span class="dock-icon">' + (CONTACT_ICONS[button.icon] || "") + "</span>" +
          '<span class="dock-label">' + safe(button.label) + "</span>";
        if (button.action === "copy") {
          return (
            '<button class="dock-button" data-flip-id="' + safe(button.icon) + '" data-copy="' + safe(button.value) +
            '" data-label="' + safe(button.label) + '" data-hover-sound>' + inner + "</button>"
          );
        }
        const isDownload = button.action === "download";
        return (
          '<a class="dock-button" data-flip-id="' + safe(button.icon) + '" href="' + safe(button.value) + '"' +
          (isDownload ? " download" : ' target="_blank" rel="noopener"') +
          " data-hover-sound>" + inner + "</a>"
        );
      })
      .join("");
    document.getElementById("contact-dock").innerHTML = buttonsHtml;
  }

  // Tiny Indian flag (saffron, white with the navy chakra, green).
  const INDIAN_FLAG =
    '<svg class="indian-flag" viewBox="0 0 30 20" aria-label="India">' +
    '<rect width="30" height="20" rx="2" fill="#fff"/>' +
    '<rect width="30" height="6.67" rx="2" fill="#ff9933"/>' +
    '<rect y="6.66" width="30" height="0.5" fill="#ff9933"/>' +
    '<rect y="13.33" width="30" height="6.67" rx="2" fill="#138808"/>' +
    '<rect y="12.84" width="30" height="0.5" fill="#138808"/>' +
    '<circle cx="15" cy="10" r="2.6" fill="none" stroke="#000080" stroke-width="0.6"/>' +
    '<circle cx="15" cy="10" r="0.6" fill="#000080"/>' +
    "</svg>";

  function renderContact() {
    const content = SITE_CONTENT.contact;
    const footer = SITE_CONTENT.footer;
    const usePhotoFooter = footer.style === "photo" && footer.photo;
    const currentYear = new Date().getFullYear();

    // The small print, shared by both footer styles.
    const footerDetails =
      '<span class="footer-copyright">© ' + currentYear + " Siddharth Pal</span>" +
      '<span class="india-clock" id="india-clock"></span>' +
      '<span class="footer-shortcut-hint">Press <kbd>?</kbd> for shortcuts</span>' +
      '<span class="footer-made-in">Made in ' + INDIAN_FLAG + "</span>";

    // The floating buttons land in this slot at the end of the page.
    const dockSlot = '<div class="contact-dock-slot" id="contact-dock-slot"></div>';

    const introHtml =
      quoteHtml("contact", "contact-quote reveal-up") +
      sectionLabel(content.label) +
      '<h2 class="contact-title reveal-up">' + safe(content.title) + "</h2>" +
      '<p class="contact-text reveal-up">' + safe(content.text) + "</p>";

    if (!usePhotoFooter) {
      // Classic footer: buttons under the text, then one thin line of small print.
      document.getElementById("contact").innerHTML =
        '<div class="section-inner">' +
        introHtml +
        dockSlot +
        '<footer class="site-footer">' + footerDetails + "</footer>" +
        "</div>";
      return;
    }

    // Photo footer: the page colour fades into the Japan photo; buttons sit above
    // his head on the plain wall, and the small print runs along the bottom.
    document.getElementById("contact").classList.add("has-photo-footer");
    document.getElementById("contact").innerHTML =
      '<div class="section-inner">' + introHtml + "</div>" +
      '<footer class="photo-footer">' +
      '<div class="photo-footer-buttons">' + dockSlot + "</div>" +
      '<div class="photo-footer-stage">' +
      "<picture>" +
      '<source media="(max-width: 760px)" srcset="' + safe(footer.photoSmall || footer.photo) + '">' +
      '<img class="photo-footer-image" src="' + safe(footer.photo) +
      '" alt="Siddharth in Japan, next to samurai armour" loading="lazy">' +
      "</picture>" +
      "</div>" +
      '<div class="photo-footer-details">' +
      footerDetails +
      '<span class="photo-footer-caption">' + safe(footer.photoCaption) + "</span>" +
      "</div>" +
      "</footer>";
  }

  // ---------- Hero extras: entrance quote, photo, and the dies of the 3D wafer ----------
  function renderHeroExtras() {
    const entranceQuote = SITE_CONTENT.quotes.entrance;
    document.getElementById("entrance-quote").innerHTML =
      "<blockquote>“" + safe(entranceQuote.text) + "”</blockquote>" +
      "<figcaption>" + safe(entranceQuote.source) + "</figcaption>";

    if (SITE_CONTENT.photo) {
      document.getElementById("chip-photo-slot").innerHTML =
        '<img class="chip-photo" src="' + safe(SITE_CONTENT.photo) + '" alt="Siddharth Pal">';
    }

    // The wafer is a 15 x 15 grid of dies; the round shape comes from CSS (border-radius).
    let diesHtml = "";
    for (let dieIndex = 0; dieIndex < 15 * 15; dieIndex++) {
      diesHtml += '<span class="wafer-die"></span>';
    }
    document.getElementById("hero-wafer").innerHTML = diesHtml;
  }

  renderHeroExtras();
  renderHowIWork();
  renderExperience();
  renderProjects();
  renderSkills();
  renderBeyondWork();
  renderVideo();
  renderContact();
  renderContactDock();

  return { safe: safe };
})();
