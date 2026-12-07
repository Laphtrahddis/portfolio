/* ============================================================
   content.js: EVERY piece of text on the site (below the hero) lives here.

   To change wording, add a project, a skill or a hobby, edit this file only.
   sections.js reads this object and builds the HTML from it, so you never
   have to touch the layout code just to change content.

   Honesty rule: only write claims Siddharth can explain for 2 minutes.
   ============================================================ */

const SITE_CONTENT = {
  // ---------- Photo at the top (hero card). Leave empty to hide it. ----------
  // Put the image in /images and write its path here, e.g. "images/siddharth.jpg".
  photo: "",

  // ---------- Lines from films and music he loves, placed around the site ----------
  quotes: {
    entrance: {
      text: "Out beyond ideas of wrongdoing and rightdoing, there is a field. I'll meet you there.",
      source: "Rumi, as heard in Rockstar",
    },
    experience: { text: "Everything in its right place.", source: "Radiohead" },
    skills: { text: "Let it happen.", source: "Tame Impala" },
    projects: { text: "Here's to the ones who dream, foolish as they may seem.", source: "La La Land" },
    howIWork: { text: "Do not go gentle into that good night.", source: "Interstellar" },
    beyondWork: { text: "People love what other people are passionate about.", source: "La La Land" },
    mountain: { text: "We used to look up at the sky and wonder at our place in the stars.", source: "Interstellar" },
    music: { text: "We gon' be alright.", source: "Kendrick Lamar" },
    contact: { text: "We'll find a way. We always have.", source: "Interstellar" },
    // Shown in the browser console (DevTools) for curious engineers.
    console: { text: "Which would be worse: to live as a monster, or to die as a good man?", source: "Shutter Island" },
  },

  // ---------- "How I work": big statements that appear one by one ----------
  howIWork: {
    label: "How I work",
    statements: [
      {
        headline: "I learn whatever the job needs.",
        detail:
          "New stack, new domain, new tool: I go deep until I can explain it to someone else. That's how a Python backend engineer ended up writing Java fixes, MongoDB migrations and AI tools.",
      },
      {
        headline: "I write everything down.",
        detail:
          "I'm old school, and I work like pointers in C: I don't keep information in my head, I write it down and point to it. Call it a flaw or a superpower, but nothing gets lost, and nobody has to explain things to me twice.",
      },
      {
        headline: "I think through every scenario before I reply.",
        detail:
          "Edge cases first, answer second. You get one complete reply instead of five follow-ups.",
      },
      {
        headline: "I use AI to work far more efficiently.",
        detail:
          "AI-assisted workflows for scripting, debugging and documentation, always with backups and checks before anything touches production.",
      },
    ],
  },

  // ---------- Experience ----------
  experience: {
    label: "Experience",
    company: "Inovaare Cloud Solutions",
    place: "Bhubaneswar, India",
    summary:
      "A healthcare compliance (GRC) platform used by US health plans. I work on the implementation team, building and customising modules for each client with Python (FastAPI), MongoDB, Java, JavaScript and Angular.",
    roles: [
      { title: "Associate Product Engineer", dates: "Jul 2026 – now" },
      { title: "Trainee Product Engineer", dates: "Jul 2025 – Jul 2026" },
    ],
    ownershipTitle: "I own features end to end.",
    ownershipNote:
      "Even as an intern, I was the only one handling a client on my own: from the first meeting all the way to production.",
    ownershipSteps: [
      "Client meeting",
      "Requirements",
      "Design",
      "Build",
      "Test",
      "Deploy",
      "Demo to client",
    ],
    // The three highlights, shown in this order. The middle one is the big counter.
    highlights: [
      {
        type: "story",
        title: "Turned stalled demos into a go-live",
        text:
          "A US health-plan client had seen months of demos without accepting the module. I became the main voice on the calls, gathered requirements, built and demoed the changes, and the client gave production approval.",
      },
      {
        type: "counter",
        title: "Policy open time",
        from: 40,
        to: 2,
        unit: "s",
        text:
          "Down from ~20–40 seconds to ~1–2 seconds. Other teams couldn't trace the production slowdown; I found MongoDB documents bloated with obsolete fields and removed them with a backed-up migration.",
      },
      {
        type: "story",
        title: "1,800+ policies, migrated",
        text:
          "Two clients kept their policies in messy local folders. With one other engineer I owned the move into our module: cleaned and mapped the files, wrote the step-by-step Python and JavaScript scripts, and led a 4–5 person team checking every run.",
      },
    ],
  },

  // ---------- Projects (horizontal scroll on laptops) ----------
  projects: {
    label: "Projects",
    intro: "Things I built to learn.",
    hint: "Keep scrolling: they slide sideways →",
    items: [
      {
        name: "fab-ops-mcp",
        tagline: "AI tools for a chip fab's maintenance team",
        text:
          "An MCP server that lets Claude answer an engineer's questions about fab equipment: alarms per tool, the noisiest tools this week, and fixes from the equipment manuals. Manual answers use RAG with page citations, so the AI can't make things up.",
        stack: ["Python", "MCP", "PostgreSQL", "pgvector", "Docker"],
        link: "https://github.com/Laphtrahddis/fab-ops-mcp",
        picture: "wafer",
      },
      {
        name: "cashapp",
        tagline: "Matching payments to invoices, automatically",
        text:
          "A Spring Boot REST API for cash application: it matches customer payments to open invoices by reference, exact amount, then oldest first, and handles partial payments and overpayments. Covered by 14 JUnit and Mockito tests.",
        stack: ["Java 17", "Spring Boot", "JPA", "PostgreSQL", "Docker"],
        link: "https://github.com/Laphtrahddis/cashapp",
        picture: "coins",
      },
      {
        name: "LeetCode",
        tagline: "96 problems, sorted by topic",
        text:
          "Arrays, two pointers, hashing, strings and SQL, solved in Python 3 and kept public with a topic index. Practising a little, regularly.",
        stack: ["Python 3", "SQL", "DSA"],
        link: "https://github.com/Laphtrahddis/leetcode",
        picture: "brackets",
      },
    ],
    moreLink: "https://github.com/Laphtrahddis",
  },

  // ---------- Skills (shown as blocks on a chip die) ----------
  skills: {
    label: "Skills",
    title: "What's on the chip.",
    groups: [
      { name: "Languages", items: ["Python", "Java", "JavaScript", "SQL"] },
      { name: "Backend", items: ["FastAPI", "Spring Boot", "REST APIs", "Microservices"] },
      { name: "Data", items: ["MongoDB", "PostgreSQL", "pgvector"] },
      { name: "AI", items: ["MCP servers", "RAG", "Embeddings", "AI workflows"] },
      { name: "Tools", items: ["Git", "SVN", "Docker", "Linux", "Angular"] },
    ],
  },

  // ---------- Beyond work: personality ----------
  beyondWork: {
    label: "Beyond work",
    title: "Beyond the code.",
    intro:
      "Friends call me reliable, helpful and self-aware. I care a lot about my people, movies hit me hard, and I take my work personally.",
    bike: {
      title: "Hero XPulse. Red, obviously.",
      text: "The red on this whole site is my bike.",
    },
    mountain: {
      title: "I've never climbed a mountain. Yet.",
      text:
        "It's my dream. And when I do, I want to film it: my first movie, an inspirational one, about getting to the top.",
    },
    movies: {
      title: "Films that hit hard",
      // Each film is a small poster: the image if there is one, else a coloured card with its name.
      favourites: [
        { name: "Rockstar", year: 2011, colour: "#a5161c", poster: "images/films/rockstar.jpg" },
        { name: "La La Land", year: 2016, colour: "#1d2b4f", poster: "images/films/la-la-land.jpg" },
        { name: "Interstellar", year: 2014, colour: "#141414", poster: "images/films/interstellar.jpg" },
        { name: "Shutter Island", year: 2010, colour: "#46524b", poster: "images/films/shutter-island.jpg" },
      ],
      note: "I used to document my life on video, edited in HitFilm Express.",
    },
    pcBuild: {
      title: "The PC that never came home",
      intro:
        "Linus Tech Tips made me fall for PC building. At the end of 10th grade I ordered every part for my first build.",
      // Shown as a short spec sheet: [part, what it was]
      parts: [
        ["CPU", "AMD, AM4"],
        ["GPU", "Radeon RX 570"],
        ["Board", "AM4"],
        ["Power", "550 W Bronze"],
        ["Case", "A really nice one"],
      ],
      story: "Then COVID hit and the order never arrived. I still want to build it.",
    },
    watchlist: {
      title: "My YouTube",
      channels: [
        "Linus Tech Tips",
        "MKBHD",
        "Mark Rober",
        "Veritasium",
        "Casey Neistat",
        "Corridor Crew",
        "Dave2D",
        "Mrwhosetheboss",
        "Unbox Therapy",
        "JerryRigEverything",
        "PowerDrift",
        "Autocar India",
      ],
    },
    // From his Spotify Wrapped 2026.
    music: {
      title: "On repeat",
      subtitle: "My 2026 on Spotify",
      minutes: 57086,
      topGenre: "Pop Rap",
      topAlbum: { name: "Rockstar", by: "A.R. Rahman, Irshad Kamil", minutes: 1972 },
      topArtists: ["Radiohead", "Kanye West", "Kendrick Lamar", "RAYE", "Tame Impala"],
      topSongs: [
        { name: "Who Knows", by: "Daniel Caesar" },
        { name: "Tum Ho", by: "Mohit Chauhan" },
        { name: "Intro: Girl Under the Grey Cloud", by: "RAYE" },
        { name: "Human Nature", by: "Michael Jackson" },
        { name: "Saadda Haq", by: "Mohit Chauhan" },
      ],
    },
    tall: {
      title: "Yes, I'm tooo tall.",
      jokes: [
        "No, I don't play basketball.",
        "And please don't ask what the weather is like up here.",
        "Upside: in a crowd, you'll always find me.",
      ],
    },
    racing: {
      title: "Lights out.",
      text:
        "Big F1 fan. And as a kid: GTA, Minecraft, CS, Valorant, Fortnite, Rocket League.",
    },
    // Tiny looping clip, right of the tall card (no sound). Leave video empty to hide it.
    tinyClip: {
      video: "images/pikachu.mp4",
      videoWebm: "images/pikachu.webm",
      poster: "images/pikachu-poster.jpg",
      caption: "Me",
    },
  },

  // ---------- Video message (hidden until videoId is filled in) ----------
  video: {
    label: "A message from me",
    // Paste the ID of the unlisted YouTube video here, e.g. "dQw4w9WgXcQ".
    // While it is empty, the whole section stays hidden.
    youtubeVideoId: "",
  },

  // ---------- Contact ----------
  contact: {
    label: "Contact",
    title: "Let's build something.",
    text: "Someone who cares about your work as much as you do. That's what you get.",
    // The floating contact buttons. action: "copy" copies the value,
    // "link" opens it in a new tab, "download" downloads the file.
    buttons: [
      { icon: "email", label: "Copy email", action: "copy", value: "sidd260504@gmail.com" },
      { icon: "linkedin", label: "LinkedIn", action: "link", value: "https://www.linkedin.com/in/siddharth-pal-sp/" },
      { icon: "github", label: "GitHub", action: "link", value: "https://github.com/Laphtrahddis" },
      { icon: "resume", label: "Resume", action: "download", value: "resume/Siddharth_Pal_Resume.pdf" },
    ],
  },

  // ---------- Footer ----------
  footer: {
    // "photo"   = the Japan photo footer (page colour fades into the photo).
    // "classic" = the old plain footer (one thin line of text). Switch back any time.
    style: "photo",
    photo: "images/japan-footer.jpg",
    photoSmall: "images/japan-footer-small.jpg", // used on phones
    photoCaption: "This photo was taken in Japan.",
  },
};
