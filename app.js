(function () {
  "use strict";

  const data = window.ZEN_DATA || {};
  const LANG_KEY = "zen_site_lang";
  const MEDIA_BASE = document.documentElement.dataset.mediaBase || "";
  const prefersReducedMotion =
    typeof window.matchMedia === "function" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const FOCUSABLE =
    'button:not([disabled]), [href], input:not([disabled]), select:not([disabled]), textarea:not([disabled]), iframe, video, [tabindex]:not([tabindex="-1"])';

  const LANGS = {
    fa: { htmlLang: "fa-AF", dir: "rtl", locale: "fa-AF" },
    ps: { htmlLang: "ps", dir: "rtl", locale: "ps-AF" },
    en: { htmlLang: "en", dir: "ltr", locale: "en-US" }
  };

  let currentLang = getSavedLang();
  let activeTeam = (data.teams || []).length > 1 ? "all" : (data.teams && data.teams[0] && data.teams[0].id) || "";
  let workFilter = "all";
  let statsAnimated = false;
  let lastFocusedEl = null;
  let toastTimer = null;
  let revealObserver = null;
  const pointer = { active: false, x: 0, y: 0 };
  const ambientState = { shift: 0, px: 0, py: 0 };

  /* ------------------------------------------------------------------
     Text
     ------------------------------------------------------------------ */
  const I18N = {
    fa: {
      skipLink: "پرش به محتوا",
      navServices: "خدمات",
      navTeam: "تیم ما",
      navWork: "نمونه‌کارها",
      navProcess: "روند کار",
      navPricing: "تعرفه‌ها",
      navContact: "تماس",
      headerCta: "سفارش پروژه",
      menuOpen: "باز کردن منو",
      menuClose: "بستن منو",
      heroEyebrow: "استودیوی خلاق هوش مصنوعی",
      heroBtnWork: "مشاهده نمونه‌کارها",
      heroBtnPricing: "تعرفه‌ها و پکیج‌ها",
      phoneEditors: "تدوین با ریتم سریع",
      statTeams: "تیم تخصصی",
      statMembers: "عضو تیم",
      statProjects: "نمونه‌کار",
      statPlans: "پکیج",
      servicesEyebrow: "خدمات ما",
      servicesHeading: "دو تیم تخصصی، یک استودیو",
      servicesDesc:
        "از تدوین ریلز و موشن‌گرافیک تا طراحی و ساخت وب‌سایت؛ هر کاری که برای دیده‌شدن برند شما لازم است، زیر یک سقف.",
      tileLink: "آشنایی با تیم",
      ctaTileTitle: "پروژه‌ای در ذهن دارید؟",
      ctaTileText: "بگویید چه می‌خواهید؛ بهترین ترکیب از تیم‌های ما را برایتان پیشنهاد می‌دهیم.",
      ctaTileBtn: "شروع گفتگو",
      teamEyebrow: "تیم ما",
      teamHeading: "آدم‌هایی که پشت هر پروژه هستند",
      tabEditors: "تیم تدوین",
      tabDevelopers: "تیم وب",
      foundersLabel: "بنیان‌گذاران تیم",
      workEyebrow: "نمونه‌کارها",
      workHeading: "کارهایی که ساخته‌ایم",
      formatLabel: "قالب خروجی",
      faqEyebrow: "پرسش‌های رایج",
      faqHeading: "پاسخ پرسش‌های رایج مشتریان",
      filterAll: "همه",
      playVideo: "پخش ویدیو",
      openLink: "مشاهده لینک ↗",
      processEyebrow: "روند همکاری",
      processHeading: "از ایده تا تحویل، در چهار قدم",
      processDesc: "هر پروژه با یک گفتگوی کوتاه شروع می‌شود و تا تحویل نهایی، در هر مرحله در جریان کار هستید.",
      pricingEyebrow: "تعرفه‌ها",
      pricingHeading: "پکیج مناسب خود را انتخاب کنید",
      pricingSubheading: "پلنی که همراه کسب‌وکار شما رشد می‌کند",
      pricingNote:
        "همه‌ی قیمت‌ها ماهانه و به دلار آمریکا ($) است. در هر سه پکیج، هاست و دامین بر عهده‌ی مشتری است. برای ثبت سفارش یا پرسش با ما در تماس باشید.",
      priceOnRequest: "استعلام قیمت",
      recommended: "پیشنهادی",
      choosePlan: "انتخاب {name}",
      included: "شامل",
      notIncluded: "در این پکیج نیست",
      totalLabel: "جمع کل",
      seeSamples: "نمونه‌های {name} را ببینید",
      samplesTitle: "نمونه خروجی هر پکیج",
      samplesDesc: "ویدیوها بر اساس پکیجی که در آن ساخته می‌شوند دسته‌بندی شده‌اند.",
      sampleOutput: "نمونه خروجی حالت {name}",
      sampleFits: "این ویدیو در حالت {name} ساخته می‌شود",
      samplesPrev: "ویدیوهای قبلی",
      samplesNext: "ویدیوهای بعدی",
      viewDemo: "مشاهده نمونه",
      viewDesktop: "دسکتاپ",
      viewMobile: "موبایل",
      siteError: "این نمونه باز نشد.",
      planLabel: "پکیج {name}",
      ctaHeading: "پروژه بعدی‌تان را با هم بسازیم",
      ctaDesc: "ریلز، موشن یا وب‌سایت؛ ایده‌تان را بگویید تا بهترین مسیر و قیمت را پیشنهاد بدهیم.",
      ctaBtn: "شروع گفتگو",
      contactEyebrow: "ارتباط با ما",
      contactHeading: "سفارش پروژه و همکاری با تیم ZEN",
      contactDesc: "برای سفارش پروژه، استعلام قیمت یا همکاری پیام بفرستید، یا ما را در اینستاگرام دنبال کنید.",
      nameLabel: "نام شما",
      namePlaceholder: "مثلاً علی محمدی",
      planLabelField: "پکیج یا خدمت",
      planGeneral: "مشاوره / هنوز مطمئن نیستم",
      messageLabel: "پیام شما",
      messagePlaceholder: "درباره پروژه، زمان‌بندی یا هر سوالی که دارید بنویسید...",
      sendWhatsapp: "ارسال در واتس‌اپ",
      sendEmail: "ارسال با ایمیل",
      formError: "لطفاً نام و پیام خود را وارد کنید.",
      waName: "نام",
      waPlan: "پکیج",
      waMessage: "پیام",
      emailSubject: "پیام از طرف {name}",
      contactUnavailable: "اطلاعات این مسیر ارتباطی هنوز تنظیم نشده است.",
      footerTagline: "تدوین ویدیو، موشن‌گرافیک و طراحی وب — در یک تیم.",
      footerRights: "تمامی حقوق محفوظ است.",
      backToTop: "بازگشت به بالا ↑",
      modalClose: "بستن",
      videoError: "فایل ویدیو پیدا نشد. مطمئن شوید فایل در پوشه media قرار دارد."
    },
    en: {
      skipLink: "Skip to content",
      navServices: "Services",
      navTeam: "Team",
      navWork: "Work",
      navProcess: "Process",
      navPricing: "Pricing",
      navContact: "Contact",
      headerCta: "Start a project",
      menuOpen: "Open menu",
      menuClose: "Close menu",
      heroEyebrow: "AI-first creative studio",
      heroBtnWork: "See our work",
      heroBtnPricing: "Plans & pricing",
      phoneEditors: "Fast-paced edit",
      statTeams: "Specialist teams",
      statMembers: "Team members",
      statProjects: "Portfolio pieces",
      statPlans: "Plans",
      servicesEyebrow: "What we do",
      servicesHeading: "Two specialist teams, one studio",
      servicesDesc:
        "From reels and motion graphics to designing and building websites — everything your brand needs to be seen, under one roof.",
      tileLink: "Meet the team",
      ctaTileTitle: "Have a project in mind?",
      ctaTileText: "Tell us what you need and we'll suggest the right mix of our teams.",
      ctaTileBtn: "Let's talk",
      teamEyebrow: "Our team",
      teamHeading: "The people behind every project",
      tabEditors: "Editing Team",
      tabDevelopers: "Web Team",
      foundersLabel: "Team Founders",
      workEyebrow: "Portfolio",
      workHeading: "Things we've made",
      formatLabel: "Output format",
      faqEyebrow: "FAQ",
      faqHeading: "Answers to common client questions",
      filterAll: "All",
      playVideo: "Play video",
      openLink: "Open link ↗",
      processEyebrow: "How we work",
      processHeading: "From idea to delivery in four steps",
      processDesc:
        "Every project starts with a short conversation, and you stay in the loop at every step until final delivery.",
      pricingEyebrow: "Pricing",
      pricingHeading: "Choose the right plan to start",
      pricingSubheading: "A plan that grows with your business",
      pricingNote: "All prices are monthly, in US dollars ($). In all three plans, hosting and domain are provided by the client. Get in touch to order or ask a question.",
      priceOnRequest: "Price on request",
      recommended: "Recommended",
      choosePlan: "Choose {name}",
      included: "Included",
      notIncluded: "not included",
      totalLabel: "Total",
      seeSamples: "See {name} samples",
      samplesTitle: "Sample output for each plan",
      samplesDesc: "Videos are grouped by the plan they are made with.",
      sampleOutput: "Sample {name} output",
      sampleFits: "This video is made with the {name} plan",
      samplesPrev: "Previous videos",
      samplesNext: "Next videos",
      viewDemo: "View demo",
      viewDesktop: "Desktop",
      viewMobile: "Mobile",
      siteError: "This demo could not be opened.",
      planLabel: "{name} plan",
      ctaHeading: "Let's build your next project together",
      ctaDesc: "Reels, motion, or a website — tell us your idea and we'll suggest the best route and price.",
      ctaBtn: "Start the conversation",
      contactEyebrow: "Contact",
      contactHeading: "Order a project or work with ZEN Team",
      contactDesc: "Send us a message to order a project, request a quote, or collaborate — or follow us on Instagram.",
      nameLabel: "Your name",
      namePlaceholder: "e.g. Alex Morgan",
      planLabelField: "Plan or service",
      planGeneral: "Consultation / not sure yet",
      messageLabel: "Your message",
      messagePlaceholder: "Tell us about the project, timeline, or any questions...",
      sendWhatsapp: "Send on WhatsApp",
      sendEmail: "Send by email",
      formError: "Please enter your name and message.",
      waName: "Name",
      waPlan: "Plan",
      waMessage: "Message",
      emailSubject: "Message from {name}",
      contactUnavailable: "This contact channel is not configured yet.",
      footerTagline: "Video editing, motion graphics, and web design — in one team.",
      footerRights: "All rights reserved.",
      backToTop: "Back to top ↑",
      modalClose: "Close",
      videoError: "Video file not found. Make sure it's in the media folder."
    },
    ps: {
      skipLink: "منځپانګې ته ورشئ",
      navServices: "خدمتونه",
      navTeam: "زموږ ټیم",
      navWork: "نمونه کارونه",
      navProcess: "د کار بهیر",
      navPricing: "تعرفې",
      navContact: "اړیکه",
      headerCta: "د پروژې فرمایش",
      menuOpen: "مینو پرانیستل",
      menuClose: "مینو تړل",
      heroEyebrow: "د مصنوعي ځیرکتیا خلاق سټوډیو",
      heroBtnWork: "نمونه کارونه وګورئ",
      heroBtnPricing: "تعرفې او کڅوړې",
      phoneEditors: "په چټک ریتم ایډیټ",
      statTeams: "مسلکي ټیمونه",
      statMembers: "د ټیم غړي",
      statProjects: "نمونه کارونه",
      statPlans: "کڅوړې",
      servicesEyebrow: "زموږ خدمتونه",
      servicesHeading: "دوه مسلکي ټیمونه، یو سټوډیو",
      servicesDesc:
        "د ریلز او موشن ګرافیک له ایډیټ نیولې د ویب پاڼې تر ډیزاین او جوړولو پورې؛ هر هغه څه چې ستاسو برنډ ته د لیدل کېدو لپاره اړین دي، د یوه چت لاندې.",
      tileLink: "له ټیم سره پېژندنه",
      ctaTileTitle: "په ذهن کې مو کومه پروژه شته؟",
      ctaTileText: "ووایاست څه غواړئ؛ موږ به ستاسو لپاره زموږ د ټیمونو غوره ترکیب وړاندیز کړو.",
      ctaTileBtn: "خبرې پیل کړئ",
      teamEyebrow: "زموږ ټیم",
      teamHeading: "هغه کسان چې د هرې پروژې تر شا دي",
      tabEditors: "د ایډیټ ټیم",
      tabDevelopers: "د ویب ټیم",
      foundersLabel: "د ټیم بنسټګر",
      workEyebrow: "نمونه کارونه",
      workHeading: "هغه کارونه چې موږ جوړ کړي",
      formatLabel: "د پایلې بڼه",
      faqEyebrow: "عامې پوښتنې",
      faqHeading: "د پېرودونکو عامو پوښتنو ته ځوابونه",
      filterAll: "ټول",
      playVideo: "ویډیو پلی کړئ",
      openLink: "لینک وګورئ ↗",
      processEyebrow: "د همکارۍ بهیر",
      processHeading: "له مفکورې تر سپارلو، په څلورو ګامونو کې",
      processDesc: "هره پروژه په یوې لنډې خبرې پیلېږي او تر وروستي سپارلو پورې په هر پړاو کې خبر یاست.",
      pricingEyebrow: "تعرفې",
      pricingHeading: "خپله مناسبه کڅوړه وټاکئ",
      pricingSubheading: "هغه پلان چې ستاسو له سوداګرۍ سره وده کوي",
      pricingNote: "ټولې بیې میاشتنۍ او په امریکايي ډالرو ($) دي. په درې واړو کڅوړو کې هاسټ او ډومین د پېرودونکي په غاړه دی. د فرمایش یا پوښتنې لپاره له موږ سره اړیکه ونیسئ.",
      priceOnRequest: "د بیې پوښتنه",
      recommended: "وړاندیز شوی",
      choosePlan: "{name} وټاکئ",
      included: "شامل",
      notIncluded: "په دې کڅوړه کې نشته",
      totalLabel: "ټولټال",
      seeSamples: "د {name} بېلګې وګورئ",
      samplesTitle: "د هرې کڅوړې د پایلې بېلګې",
      samplesDesc: "ویډیوګانې د هغې کڅوړې له مخې ډلبندي شوې چې پکې جوړېږي.",
      sampleOutput: "د {name} حالت د پایلې بېلګه",
      sampleFits: "دا ویډیو د {name} په حالت کې جوړېږي",
      samplesPrev: "مخکینۍ ویډیوګانې",
      samplesNext: "راتلونکې ویډیوګانې",
      viewDemo: "بېلګه وګورئ",
      viewDesktop: "ډیسکټاپ",
      viewMobile: "موبایل",
      siteError: "دا بېلګه پرانیستل نه شوه.",
      planLabel: "د {name} کڅوړه",
      ctaHeading: "راځئ خپله بله پروژه یوځای جوړه کړو",
      ctaDesc: "ریلز، موشن یا ویب پاڼه؛ خپله مفکوره ووایاست څو غوره لاره او بیه وړاندیز کړو.",
      ctaBtn: "خبرې پیل کړئ",
      contactEyebrow: "له موږ سره اړیکه",
      contactHeading: "د پروژې فرمایش او له ZEN ټیم سره همکاري",
      contactDesc: "د پروژې فرمایش، د بیې پوښتنې یا همکارۍ لپاره پیغام راولېږئ، یا موږ په انسټاګرام کې تعقیب کړئ.",
      nameLabel: "ستاسو نوم",
      namePlaceholder: "د بېلګې په توګه احمد کریمي",
      planLabelField: "کڅوړه یا خدمت",
      planGeneral: "مشوره / لا ډاډه نه یم",
      messageLabel: "ستاسو پیغام",
      messagePlaceholder: "د پروژې، مهالوېش یا هرې پوښتنې په اړه ولیکئ...",
      sendWhatsapp: "په واټساپ کې لېږل",
      sendEmail: "د برېښنالیک له لارې لېږل",
      formError: "مهرباني وکړئ خپل نوم او پیغام ولیکئ.",
      waName: "نوم",
      waPlan: "کڅوړه",
      waMessage: "پیغام",
      emailSubject: "د {name} لخوا پیغام",
      contactUnavailable: "د دې اړیکې لاره لا نه ده تنظیم شوې.",
      footerTagline: "د ویډیو ایډیټ، موشن ګرافیک او ویب ډیزاین — په یوه ټیم کې.",
      footerRights: "ټول حقونه خوندي دي.",
      backToTop: "بېرته پورته ↑",
      modalClose: "تړل",
      videoError: "د ویډیو فایل ونه موندل شو. ډاډ ترلاسه کړئ چې فایل د media په فولډر کې دی."
    }
  };


  const TEAM_TAB_KEY = { editors: "tabEditors", developers: "tabDevelopers" };
  const TEAM_GLYPH = { editors: "EDIT", developers: "</>" };

  const ICONS = {
    email: [["rect", { x: "3", y: "5", width: "18", height: "14", rx: "2" }], ["path", { d: "m3 7 9 6 9-6" }]],
    instagram: [
      ["rect", { x: "3", y: "3", width: "18", height: "18", rx: "5" }],
      ["circle", { cx: "12", cy: "12", r: "4" }],
      ["circle", { cx: "17.5", cy: "6.5", r: "1", fill: "currentColor", stroke: "none" }]
    ],
    whatsapp: [["path", { d: "M20 11.5a8.5 8.5 0 0 1-12.5 7.5L3 20l1.1-4.3A8.5 8.5 0 1 1 20 11.5Z" }]],
    github: [
      [
        "path",
        {
          d: "M9 19c-4 1.2-4-2-6-2.5m12 4.5v-3.5a3 3 0 0 0-.9-2.3c3-.3 6.2-1.5 6.2-6.6a5.2 5.2 0 0 0-1.4-3.6 4.8 4.8 0 0 0-.1-3.5s-1.1-.4-3.7 1.4a12.8 12.8 0 0 0-6.7 0C5.8 1.5 4.7 1.9 4.7 1.9a4.8 4.8 0 0 0-.1 3.5A5.2 5.2 0 0 0 3.2 9c0 5.1 3.2 6.3 6.2 6.6a3 3 0 0 0-.9 2.3V21"
        }
      ]
    ],
    tick: [["path", { d: "m5 12.5 4.5 4.5L19 7.5" }]],
    dash: [["path", { d: "M6 12h12" }]],
    sparkle: [["path", { d: "M12 3v4M12 17v4M3 12h4M17 12h4M6.3 6.3l2.4 2.4M15.3 15.3l2.4 2.4M6.3 17.7l2.4-2.4M15.3 8.7l2.4-2.4" }]],
    check: [["circle", { cx: "12", cy: "12", r: "9" }], ["path", { d: "m8.5 12.2 2.4 2.4 4.6-4.8" }]],
    layers: [["path", { d: "m12 3 9 5-9 5-9-5 9-5Z" }], ["path", { d: "m3 13 9 5 9-5" }]],
    chat: [
      ["path", { d: "M20 12a8 8 0 0 1-11.6 7.1L4 20l1-4.1A8 8 0 1 1 20 12Z" }],
      ["path", { d: "M8.5 12h.01M12 12h.01M15.5 12h.01", "stroke-width": "2.6", "stroke-linecap": "round" }]
    ],
    person: [["circle", { cx: "12", cy: "8.5", r: "3.8" }], ["path", { d: "M4.5 20a7.5 7.5 0 0 1 15 0" }]],
    play: [["path", { d: "M7 4.5v15l12-7.5-12-7.5Z", fill: "currentColor", stroke: "none" }]],
    arrow: [["path", { d: "M19 12H5M11 6l-6 6 6 6" }]],
    server: [
      ["rect", { x: "3", y: "4", width: "18", height: "7", rx: "2" }],
      ["rect", { x: "3", y: "13", width: "18", height: "7", rx: "2" }],
      ["path", { d: "M7 7.5h.01M7 16.5h.01", "stroke-width": "2.6", "stroke-linecap": "round" }]
    ]
  };

  /* ------------------------------------------------------------------
     Helpers
     ------------------------------------------------------------------ */
  const $ = (id) => document.getElementById(id);

  const els = {
    headerWrap: $("header-wrap"),
    nav: $("nav"),
    menuToggle: $("menu-toggle"),
    langSwitch: $("lang-switch"),
    progress: $("scroll-progress"),
    heroTitle: $("hero-title"),
    heroSubtitle: $("hero-subtitle"),
    heroStats: $("hero-stats"),
    heroVisual: $("hero-visual"),
    bento: $("services-bento"),
    teamFounders: $("team-founders"),
    teamTabs: $("team-tabs"),
    teamPanels: $("team-panels"),
    workFilters: $("work-filters"),
    workGrid: $("work-grid"),
    processList: $("process-list"),
    pricingHighlights: $("pricing-highlights"),
    pricingGrid: $("pricing-grid"),
    faqList: $("faq-list"),
    planSamples: $("plan-samples"),
    ctaInstagram: $("cta-instagram"),
    contactLinks: $("contact-links"),
    footerSocial: $("footer-social"),
    contactForm: $("contact-form"),
    contactName: $("contact-name"),
    contactPlan: $("contact-plan"),
    contactMessage: $("contact-message"),
    sendWhatsapp: $("send-whatsapp-btn"),
    sendEmail: $("send-email-btn"),
    footerYear: $("footer-year"),
    videoModal: $("video-modal"),
    videoModalTitle: $("video-modal-title"),
    videoContainer: $("video-container"),
    closeVideoModal: $("close-video-modal"),
    toast: $("toast"),
    ambient: $("ambient"),
    heroInner: document.querySelector(".hero-inner")
  };

  function getSavedLang() {
    try {
      const saved = localStorage.getItem(LANG_KEY);
      return saved && Object.prototype.hasOwnProperty.call(LANGS, saved) ? saved : "fa";
    } catch {
      return "fa";
    }
  }

  function saveLang(lang) {
    try {
      localStorage.setItem(LANG_KEY, lang);
    } catch {}
  }

  const dict = () => I18N[currentLang] || I18N.fa;
  const isRtl = () => LANGS[currentLang].dir === "rtl";

  function t(val) {
    if (val && typeof val === "object") return val[currentLang] || val.fa || val.en || "";
    return val ?? "";
  }

  function fill(template, name) {
    return String(template).replace("{name}", name);
  }

  function el(tag, className, text) {
    const node = document.createElement(tag);
    if (className) node.className = className;
    if (text !== undefined && text !== null) node.textContent = text;
    return node;
  }

  function icon(type) {
    const ns = "http://www.w3.org/2000/svg";
    const svg = document.createElementNS(ns, "svg");
    svg.setAttribute("viewBox", "0 0 24 24");
    svg.setAttribute("fill", "none");
    svg.setAttribute("stroke", "currentColor");
    svg.setAttribute("stroke-width", "1.8");
    svg.setAttribute("stroke-linecap", "round");
    svg.setAttribute("stroke-linejoin", "round");
    svg.setAttribute("aria-hidden", "true");
    (ICONS[type] || []).forEach(([tag, attrs]) => {
      const shape = document.createElementNS(ns, tag);
      Object.entries(attrs).forEach(([k, v]) => shape.setAttribute(k, v));
      svg.appendChild(shape);
    });
    return svg;
  }

  function arrowIcon() {
    const svg = icon("arrow");
    svg.classList.add("btn-arrow");
    return svg;
  }

  function formatNumber(value) {
    return value.toLocaleString(LANGS[currentLang].locale);
  }

  function sanitizeUrl(rawUrl, allowMailto = false) {
    if (typeof rawUrl !== "string") return null;
    const clean = rawUrl.trim().replace(/[\u0000-\u001F\u007F]/g, "");
    if (!clean || clean.startsWith("//")) return null;
    if (/^[a-zA-Z][a-zA-Z0-9+.-]*:/.test(clean)) {
      try {
        const parsed = new URL(clean);
        const allowed = allowMailto ? ["http:", "https:", "mailto:"] : ["http:", "https:"];
        return allowed.includes(parsed.protocol) ? parsed.href : null;
      } catch {
        return null;
      }
    }
    return clean;
  }

  // Media paths in data.js are relative to the site root.
  function mediaUrl(path) {
    const safe = sanitizeUrl(path);
    if (!safe) return null;
    if (/^[a-zA-Z][a-zA-Z0-9+.-]*:/.test(safe) || safe.startsWith("/") || safe.startsWith("../")) return safe;
    return MEDIA_BASE + safe;
  }

  function toEmbedUrl(rawUrl) {
    if (typeof rawUrl !== "string") return null;
    let parsed;
    try {
      parsed = new URL(rawUrl.trim());
    } catch {
      return null;
    }
    if (parsed.protocol !== "https:" && parsed.protocol !== "http:") return null;
    const host = parsed.hostname.replace(/^www\./, "").toLowerCase();
    const okId = (id) => id && /^[A-Za-z0-9_-]{6,}$/.test(id);

    if (host === "youtu.be") {
      const id = parsed.pathname.split("/").filter(Boolean)[0];
      if (okId(id)) return `https://www.youtube.com/embed/${encodeURIComponent(id)}?autoplay=1&rel=0`;
    }
    if (["youtube.com", "m.youtube.com", "youtube-nocookie.com"].includes(host)) {
      let id = parsed.searchParams.get("v");
      const parts = parsed.pathname.split("/").filter(Boolean);
      if (!id && parts.length >= 2 && ["shorts", "embed", "live"].includes(parts[0])) id = parts[1];
      if (okId(id)) return `https://www.youtube.com/embed/${encodeURIComponent(id)}?autoplay=1&rel=0`;
    }
    if (host === "aparat.com") {
      const parts = parsed.pathname.split("/").filter(Boolean);
      if (parts.length >= 2 && parts[0] === "v" && /^[A-Za-z0-9]+$/.test(parts[1])) {
        return `https://www.aparat.com/video/video/embed/videohash/${encodeURIComponent(parts[1])}/vt/frame`;
      }
    }
    return null;
  }

  function lazyImage(src, alt) {
    const url = mediaUrl(src);
    if (!url) return null;
    const img = el("img");
    img.alt = alt || "";
    img.loading = "lazy";
    img.decoding = "async";
    img.addEventListener("load", () => img.classList.add("is-loaded"));
    img.addEventListener("error", () => img.remove());
    img.src = url;
    return img;
  }

  const previewObserver =
    "IntersectionObserver" in window
      ? new IntersectionObserver(
          (entries) => {
            entries.forEach((entry) => {
              const video = entry.target;
              if (!video.isConnected) {
                previewObserver.unobserve(video);
                return;
              }
              if (entry.isIntersecting) {
                if (!video.getAttribute("src")) video.src = video.dataset.src;
                const playing = video.play();
                if (playing && playing.catch) playing.catch(() => {});
              } else if (!video.paused) {
                video.pause();
              }
            });
          },
          { rootMargin: "200px 0px" }
        )
      : null;

  // Silent looping preview, loaded and played only near the viewport; removed if the file is missing.
  function previewVideo(src) {
    const url = mediaUrl(src);
    if (!url || toEmbedUrl(src) || prefersReducedMotion) return null;
    const video = el("video");
    video.muted = true;
    video.loop = true;
    video.playsInline = true;
    video.setAttribute("aria-hidden", "true");
    video.addEventListener("loadeddata", () => video.classList.add("is-loaded"));
    video.addEventListener("error", () => video.remove());
    if (previewObserver) {
      video.preload = "none";
      video.dataset.src = url;
      previewObserver.observe(video);
    } else {
      video.autoplay = true;
      video.preload = "metadata";
      video.src = url;
    }
    return video;
  }

  function showToast(message) {
    if (!els.toast) return;
    els.toast.textContent = message;
    els.toast.classList.add("show");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => els.toast.classList.remove("show"), 3200);
  }

  function smoothScrollTo(id) {
    $(id)?.scrollIntoView({ behavior: prefersReducedMotion ? "auto" : "smooth" });
  }

  /* ------------------------------------------------------------------
     Static text
     ------------------------------------------------------------------ */
  function applyStaticText() {
    const d = dict();
    document.documentElement.lang = LANGS[currentLang].htmlLang;
    document.documentElement.dir = LANGS[currentLang].dir;
    document.querySelectorAll("[data-i18n]").forEach((node) => {
      const value = d[node.dataset.i18n];
      if (value) node.textContent = value;
    });
    els.langSwitch?.querySelectorAll(".lang-btn").forEach((btn) => {
      btn.setAttribute("aria-pressed", String(btn.dataset.lang === currentLang));
    });
    if (els.contactName) els.contactName.placeholder = d.namePlaceholder;
    if (els.contactMessage) els.contactMessage.placeholder = d.messagePlaceholder;
    els.closeVideoModal?.setAttribute("aria-label", d.modalClose);
    const open = els.nav?.classList.contains("open");
    els.menuToggle?.setAttribute("aria-label", open ? d.menuClose : d.menuOpen);
  }

  /* ------------------------------------------------------------------
     Hero
     ------------------------------------------------------------------ */
  function renderHero() {
    const brand = data.brand || {};
    const title = t(brand.heroTitle);
    if (els.heroTitle) {
      const match = title.match(/^(.*?[؛—:–-])\s*(.+)$/);
      if (match) {
        els.heroTitle.replaceChildren(document.createTextNode(match[1] + " "), el("em", "", match[2]));
      } else {
        els.heroTitle.textContent = title;
      }
    }
    if (els.heroSubtitle) els.heroSubtitle.textContent = t(brand.heroSubtitle);
    renderStats();
  }

  function renderStats() {
    if (!els.heroStats) return;
    const d = dict();
    const teams = data.teams || [];
    const stats = [
      { value: teams.length, label: d.statTeams },
      { value: teams.reduce((s, tm) => s + (tm.members || []).length, 0), label: d.statMembers },
      { value: teams.reduce((s, tm) => s + (tm.projects || []).length, 0), label: d.statProjects },
      { value: (data.pricing || []).length, label: d.statPlans }
    ].filter((s) => s.value > 0);

    const frag = document.createDocumentFragment();
    const counters = [];
    stats.forEach((s) => {
      const item = el("div", "hero-stat");
      const num = el("dd", "", formatNumber(statsAnimated ? s.value : 0));
      item.append(el("dt", "", s.label), num);
      counters.push({ node: num, value: s.value });
      frag.appendChild(item);
    });
    els.heroStats.replaceChildren(frag);

    if (statsAnimated) return;
    statsAnimated = true;
    if (prefersReducedMotion) {
      counters.forEach((c) => (c.node.textContent = formatNumber(c.value)));
      return;
    }
    const start = performance.now() + 600;
    const duration = 1400;
    const tick = (now) => {
      const p = Math.min(1, Math.max(0, (now - start) / duration));
      const eased = 1 - Math.pow(1 - p, 3);
      counters.forEach((c) => {
        if (c.node.isConnected) c.node.textContent = formatNumber(Math.round(c.value * eased));
      });
      if (p < 1) requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
  }

  // Once media files exist, the hero phones play the first reel of each team.
  function setupHeroMedia() {
    if (!els.heroVisual) return;
    els.heroVisual.querySelectorAll("[data-hero-media][data-team]").forEach((screen) => {
      const team = (data.teams || []).find((tm) => tm.id === screen.dataset.team);
      const project = team && (team.projects || []).find((p) => p.video);
      const video = project && previewVideo(project.video);
      if (video) screen.prepend(video);
    });
  }

  function setupParallax() {
    const visual = els.heroVisual;
    if (!visual || prefersReducedMotion) return;
    const layers = Array.from(visual.querySelectorAll(".layer"));
    const hero = visual.closest(".hero");
    hero?.addEventListener(
      "pointermove",
      (e) => {
        if (e.pointerType !== "mouse") return;
        const rect = hero.getBoundingClientRect();
        const x = (e.clientX - rect.left) / rect.width - 0.5;
        const y = (e.clientY - rect.top) / rect.height - 0.5;
        layers.forEach((layer) => {
          const depth = parseFloat(layer.dataset.depth || "1");
          layer.style.setProperty("--px", (x * 22 * depth).toFixed(2));
          layer.style.setProperty("--py", (y * 18 * depth).toFixed(2));
        });
      },
      { passive: true }
    );
    hero?.addEventListener("pointerleave", () => {
      layers.forEach((layer) => {
        layer.style.setProperty("--px", "0");
        layer.style.setProperty("--py", "0");
      });
    });
  }

  /* ------------------------------------------------------------------
     Ambient background
     ------------------------------------------------------------------ */
  function ribbonLayer(name, opts) {
    const ns = "http://www.w3.org/2000/svg";
    const svg = document.createElementNS(ns, "svg");
    svg.setAttribute("class", `ambient-layer ambient-${name}`);
    svg.setAttribute("viewBox", "0 0 1600 1000");
    svg.setAttribute("preserveAspectRatio", "xMidYMid slice");
    svg.setAttribute("focusable", "false");

    const defs = document.createElementNS(ns, "defs");
    const grad = document.createElementNS(ns, "linearGradient");
    const gradId = `ambient-grad-${name}`;
    grad.setAttribute("id", gradId);
    grad.setAttribute("x1", "0");
    grad.setAttribute("y1", "1");
    grad.setAttribute("x2", "1");
    grad.setAttribute("y2", "0");
    [[0, 0], [0.45, opts.peak], [0.7, opts.peak * 0.6], [1, 0]].forEach(([offset, alpha]) => {
      const stop = document.createElementNS(ns, "stop");
      stop.setAttribute("offset", String(offset));
      stop.setAttribute("stop-color", opts.color);
      stop.setAttribute("stop-opacity", String(alpha));
      grad.appendChild(stop);
    });
    defs.appendChild(grad);

    const group = document.createElementNS(ns, "g");
    group.setAttribute("fill", "none");
    group.setAttribute("stroke", `url(#${gradId})`);
    group.setAttribute("stroke-width", String(opts.width));
    group.setAttribute("stroke-linecap", "round");
    if (opts.blur) {
      const filter = document.createElementNS(ns, "filter");
      const filterId = `ambient-blur-${name}`;
      filter.setAttribute("id", filterId);
      filter.setAttribute("x", "-20%");
      filter.setAttribute("y", "-20%");
      filter.setAttribute("width", "140%");
      filter.setAttribute("height", "140%");
      const blur = document.createElementNS(ns, "feGaussianBlur");
      blur.setAttribute("stdDeviation", String(opts.blur));
      filter.appendChild(blur);
      defs.appendChild(filter);
      group.setAttribute("filter", `url(#${filterId})`);
    }
    svg.appendChild(defs);

    for (let k = 0; k < opts.count; k++) {
      const s = k * opts.spread;
      const path = document.createElementNS(ns, "path");
      path.setAttribute(
        "d",
        `M -200 ${1000 - s * 0.3} C 380 ${900 - s}, 760 ${260 + s * 0.8}, 1800 ${40 + s * 1.2}`
      );
      group.appendChild(path);
    }
    svg.appendChild(group);
    return svg;
  }

  function buildAmbient() {
    if (!els.ambient) return;
    els.ambient.replaceChildren(
      ribbonLayer("glow", { count: 3, spread: 46, width: 70, blur: 30, color: "#1E6B4F", peak: 0.7 }),
      ribbonLayer("strands", { count: 9, spread: 15, width: 1.2, color: "#7FC7A1", peak: 0.3 })
    );
  }

  /* ------------------------------------------------------------------
     Services (bento)
     ------------------------------------------------------------------ */
  function vizOrbit() {
    const wrap = el("div", "tile-visual viz-orbit");
    const r1 = el("div", "ring r1");
    r1.appendChild(el("b"));
    const r2 = el("div", "ring r2");
    r2.appendChild(el("b"));
    wrap.append(r2, r1, el("div", "core", "✦"));
    return wrap;
  }

  function vizTimeline() {
    const wrap = el("div", "tile-visual viz-timeline");
    const wave = el("div", "viz-wave");
    for (let i = 0; i < 28; i++) {
      const bar = el("i");
      bar.style.height = `${30 + ((i * 37) % 70)}%`;
      bar.style.animationDelay = `${(i % 7) * 0.12}s`;
      wave.appendChild(bar);
    }
    const clips = el("div", "viz-clips");
    for (let i = 0; i < 4; i++) clips.appendChild(el("i"));
    const track = el("div");
    track.style.position = "relative";
    track.append(wave, clips, el("div", "viz-playhead"));
    wrap.appendChild(track);
    return wrap;
  }

  function vizCode() {
    const code = el("div", "tile-visual viz-code");
    const lines = [
      [["k", "const "], ["", "site = "], ["k", "build"], ["", "({"]],
      [["", "  design: "], ["s", '"responsive"'], ["", ","]],
      [["", "  api: "], ["s", '"ready"'], ["", " });"]],
      [["k", "launch"], ["", "(site) "]]
    ];
    lines.forEach((parts, idx) => {
      const line = el("div");
      parts.forEach(([cls, text]) => line.appendChild(el("span", cls, text)));
      if (idx === lines.length - 1) line.appendChild(el("span", "caret"));
      code.appendChild(line);
    });
    return code;
  }

  function renderServices() {
    if (!els.bento) return;
    const d = dict();
    const cards = data.aboutCards || [];
    const teams = data.teams || [];
    const layout = {
      editors: { cls: "tile tile-wide", viz: vizTimeline, lead: false },
      developers: { cls: "tile tile-tall", viz: vizCode, lead: false }
    };
    const fallback = { cls: "tile", viz: vizOrbit, lead: true };
    const frag = document.createDocumentFragment();

    cards.slice(0, 3).forEach((card, i) => {
      const teamId = teams[i] && teams[i].id;
      const spec = layout[teamId] || fallback;
      const tile = el("article", spec.cls);
      if (teamId) tile.dataset.team = teamId;
      const visual = spec.viz();
      tile.appendChild(el("span", "tile-num", String(i + 1).padStart(2, "0")));
      if (spec.lead) tile.appendChild(visual);
      tile.append(el("h3", "", t(card.title)), el("p", "", t(card.text)));
      if (!spec.lead) tile.appendChild(visual);

      if (teamId) {
        const link = el("a", "tile-link", d.tileLink);
        link.href = "#team";
        link.appendChild(arrowIcon());
        link.addEventListener("click", (e) => {
          e.preventDefault();
          selectTeam(teamId, false);
          smoothScrollTo("team");
        });
        tile.appendChild(link);
      }
      frag.appendChild(tile);
    });

    const cta = el("article", cards.length % 2 === 0 ? "tile tile-cta tile-wide" : "tile tile-cta");
    const copy = el("div");
    copy.append(el("h3", "", d.ctaTileTitle), el("p", "", d.ctaTileText));
    const btn = el("a", "btn btn-dark", d.ctaTileBtn);
    btn.href = "#contact";
    cta.append(copy, btn);
    frag.appendChild(cta);

    els.bento.replaceChildren(frag);
  }

  /* ------------------------------------------------------------------
     Team tabs
     ------------------------------------------------------------------ */
  function memberCard(member, teamId) {
    const name = t(member.name).trim();
    const role = t(member.role);
    const card = el("article", "member");
    if (teamId) card.dataset.team = teamId;
    const avatar = el("div", "member-avatar");
    const initials = member.initials || (name ? name.slice(0, 2) : "");
    if (initials) avatar.textContent = initials;
    else avatar.appendChild(icon("person"));
    card.appendChild(avatar);
    const img = lazyImage(member.photo, name || role);
    if (img) card.appendChild(img);
    const info = el("div", "member-info");
    // Until real names are added, the role is shown as the heading.
    if (name) info.append(el("h3", "", name), el("p", "", role));
    else info.appendChild(el("h3", "", role));
    const experience = t(member.experience);
    if (experience) info.appendChild(el("span", "member-exp", experience));
    const skills = (member.skills || []).map((skill) => t(skill)).filter(Boolean);
    if (skills.length) {
      const list = el("ul", "member-skills");
      skills.forEach((skill) => list.appendChild(el("li", "", skill)));
      info.appendChild(list);
    }
    card.appendChild(info);
    return card;
  }

  function founderCard(founder) {
    const name = t(founder.name).trim();
    const role = t(founder.role);
    const card = el("article", "founder");
    const media = el("div", "founder-media");
    media.appendChild(icon("person"));
    const img = lazyImage(founder.photo, name || role);
    if (img) media.appendChild(img);
    card.appendChild(media);
    const info = el("div", "founder-info");
    info.appendChild(el("span", "founder-tag", "FOUNDER"));
    if (name) info.append(el("h3", "", name), el("p", "founder-role", role));
    else info.appendChild(el("h3", "", role));
    const bio = t(founder.bio);
    if (bio) info.appendChild(el("p", "founder-bio", bio));
    card.appendChild(info);
    return card;
  }

  function renderFounders() {
    if (!els.teamFounders) return;
    const founders = data.founders || [];
    els.teamFounders.hidden = !founders.length;
    if (!founders.length) return els.teamFounders.replaceChildren();
    const label = el("p", "founders-label", dict().foundersLabel);
    const grid = el("div", "founders-grid");
    founders.forEach((founder) => grid.appendChild(founderCard(founder)));
    els.teamFounders.replaceChildren(label, grid);
  }

  function renderTeams() {
    if (!els.teamTabs || !els.teamPanels) return;
    const d = dict();
    const teams = data.teams || [];
    const tabsFrag = document.createDocumentFragment();
    const panelsFrag = document.createDocumentFragment();

    const groups = teams.map((team) => ({
      id: team.id,
      label: d[TEAM_TAB_KEY[team.id]] || t(team.title),
      team,
      members: (team.members || []).map((member) => ({ member, teamId: team.id }))
    }));
    if (groups.length > 1) {
      groups.unshift({ id: "all", label: d.filterAll, team: null, members: groups.flatMap((g) => g.members) });
    }
    if (!groups.some((g) => g.id === activeTeam) && groups.length) activeTeam = groups[0].id;

    groups.forEach((group) => {
      const selected = group.id === activeTeam;
      const tab = el("button", "tab", group.label);
      tab.type = "button";
      tab.id = `tab-${group.id}`;
      tab.setAttribute("role", "tab");
      tab.setAttribute("aria-selected", String(selected));
      tab.setAttribute("aria-controls", `panel-${group.id}`);
      tab.tabIndex = selected ? 0 : -1;
      tab.dataset.team = group.id;
      tab.addEventListener("click", () => selectTeam(group.id, false));
      tabsFrag.appendChild(tab);

      const panel = el("div", "team-panel");
      panel.id = `panel-${group.id}`;
      panel.dataset.team = group.id;
      panel.setAttribute("role", "tabpanel");
      panel.setAttribute("aria-labelledby", tab.id);
      panel.hidden = !selected;

      if (group.team) {
        const intro = el("div", "team-intro");
        const introText = el("div");
        introText.append(el("span", "team-badge", t(group.team.badge)), el("p", "", t(group.team.subtitle)));
        intro.appendChild(introText);
        panel.appendChild(intro);
      }

      const grid = el("div", "members");
      group.members.forEach(({ member, teamId }) => grid.appendChild(memberCard(member, teamId)));
      panel.appendChild(grid);
      panelsFrag.appendChild(panel);
    });

    els.teamTabs.replaceChildren(tabsFrag);
    els.teamPanels.replaceChildren(panelsFrag);
  }

  function selectTeam(teamId, focusTab) {
    if (!els.teamTabs) return;
    activeTeam = teamId;
    els.teamTabs.querySelectorAll(".tab").forEach((tab) => {
      const selected = tab.dataset.team === teamId;
      tab.setAttribute("aria-selected", String(selected));
      tab.tabIndex = selected ? 0 : -1;
      if (selected && focusTab) tab.focus();
    });
    els.teamPanels?.querySelectorAll(".team-panel").forEach((panel) => {
      panel.hidden = panel.id !== `panel-${teamId}`;
    });
    requestAnimationFrame(revealPassed);
  }

  function setupTabKeys() {
    els.teamTabs?.addEventListener("keydown", (e) => {
      const tabs = Array.from(els.teamTabs.querySelectorAll(".tab"));
      const index = tabs.findIndex((tab) => tab.dataset.team === activeTeam);
      if (index < 0) return;
      const rtl = isRtl();
      let next = null;
      if (e.key === (rtl ? "ArrowLeft" : "ArrowRight")) next = (index + 1) % tabs.length;
      else if (e.key === (rtl ? "ArrowRight" : "ArrowLeft")) next = (index - 1 + tabs.length) % tabs.length;
      else if (e.key === "Home") next = 0;
      else if (e.key === "End") next = tabs.length - 1;
      if (next === null) return;
      e.preventDefault();
      selectTeam(tabs[next].dataset.team, true);
    });
  }

  /* ------------------------------------------------------------------
     Work
     ------------------------------------------------------------------ */
  function renderWork() {
    if (!els.workGrid) return;
    const d = dict();
    const teams = data.teams || [];

    if (els.workFilters) {
      const groups = [{ key: "all", label: d.filterAll }].concat(
        teams.map((tm) => ({ key: tm.id, label: d[TEAM_TAB_KEY[tm.id]] || t(tm.title) }))
      );
      const frag = document.createDocumentFragment();
      groups.forEach((g) => {
        const chip = el("button", "chip", g.label);
        chip.type = "button";
        chip.dataset.filter = g.key;
        chip.setAttribute("aria-pressed", String(g.key === workFilter));
        chip.addEventListener("click", () => setWorkFilter(g.key));
        frag.appendChild(chip);
      });
      els.workFilters.replaceChildren(frag);
    }

    const frag = document.createDocumentFragment();
    let featured = false;
    teams.forEach((team) => {
      (team.projects || []).forEach((proj) => {
        const card = workCard(team, proj, d);
        // The first video project is shown large to anchor the grid.
        if (!featured && card.classList.contains("is-tall")) {
          card.classList.add("is-feature");
          featured = true;
        }
        frag.appendChild(card);
      });
    });
    els.workGrid.replaceChildren(frag);
    applyWorkFilter(false);
  }

  function workCard(team, proj, d) {
    const title = t(proj.title);
    const hasVideo = typeof proj.video === "string" && proj.video.trim() !== "";
    const card = el("article", hasVideo ? "work-card is-tall" : "work-card");
    card.dataset.team = team.id;

    const media = el("div", `work-media t-${team.id}`);
    media.appendChild(el("span", "work-glyph", TEAM_GLYPH[team.id] || "ZEN"));
    const demo = typeof proj.demo === "string" && proj.demo.trim() !== "" ? mediaUrl(proj.demo) : "";
    const img = lazyImage(proj.image, title);
    if (img) media.appendChild(img);
    else if (hasVideo) {
      const preview = previewVideo(proj.video);
      if (preview) media.appendChild(preview);
    } else if (demo) {
      media.appendChild(siteThumb(demo));
    }
    card.appendChild(media);

    if (hasVideo) {
      const play = el("button", "play-btn");
      play.type = "button";
      play.setAttribute("aria-label", `${d.playVideo}: ${title}`);
      play.appendChild(icon("play"));
      play.addEventListener("click", () => openVideo(title, proj.video));
      card.appendChild(play);
    }

    const body = el("div", "work-body");
    const cat = t(proj.category);
    if (cat) body.appendChild(el("span", "work-cat", cat));
    body.append(el("h3", "", title), el("p", "", t(proj.description)));

    const tags = (proj.tags || []).map((key) => t((data.formatTags || {})[key])).filter(Boolean);
    if (tags.length) {
      const tagList = el("ul", "work-tags");
      tagList.setAttribute("aria-label", d.formatLabel);
      tags.forEach((tag) => tagList.appendChild(el("li", "", tag)));
      body.appendChild(tagList);
    }

    const url = sanitizeUrl(proj.websiteUrl);
    if (demo || url) {
      const actions = el("div", "work-actions");
      if (demo) {
        const view = el("button", "btn btn-cream btn-sm", d.viewDemo);
        view.type = "button";
        view.addEventListener("click", () => openSite(title, proj.demo));
        actions.appendChild(view);
      }
      if (url) {
        const link = el("a", "btn btn-ghost btn-sm", t(proj.linkLabel) || d.openLink);
        link.href = url;
        link.target = "_blank";
        link.rel = "noopener noreferrer";
        actions.appendChild(link);
      }
      body.appendChild(actions);
    }
    card.appendChild(body);
    return card;
  }

  const SITE_SANDBOX = "allow-scripts allow-same-origin allow-forms allow-modals";

  function siteThumb(url) {
    const wrap = el("div", "site-thumb");
    const frame = el("iframe");
    frame.loading = "lazy";
    frame.tabIndex = -1;
    frame.title = "";
    frame.setAttribute("aria-hidden", "true");
    frame.setAttribute("sandbox", SITE_SANDBOX);
    frame.src = url;
    wrap.appendChild(frame);
    return wrap;
  }

  function setWorkFilter(key) {
    if (key === workFilter) return;
    workFilter = key;
    els.workFilters?.querySelectorAll(".chip").forEach((chip) => {
      chip.setAttribute("aria-pressed", String(chip.dataset.filter === workFilter));
    });
    applyWorkFilter(true);
  }

  function applyWorkFilter(animate) {
    els.workGrid?.querySelectorAll(".work-card").forEach((card) => {
      const show = workFilter === "all" || card.dataset.team === workFilter;
      card.hidden = !show;
      if (show && animate && !prefersReducedMotion) {
        card.classList.remove("pop-in");
        void card.offsetWidth;
        card.classList.add("pop-in");
        card.classList.add("is-visible");
      }
    });
  }

  /* ------------------------------------------------------------------
     Process
     ------------------------------------------------------------------ */
  function renderProcess() {
    if (!els.processList) return;
    const frag = document.createDocumentFragment();
    (data.process || []).forEach((step, i) => {
      const li = el("li", "step");
      li.append(
        el("span", "step-dot", formatNumber(i + 1).padStart(2, formatNumber(0))),
        el("h3", "", t(step.title)),
        el("p", "", t(step.text))
      );
      frag.appendChild(li);
    });
    els.processList.replaceChildren(frag);
  }

  function setupTimelineDraw() {
    const list = els.processList;
    if (!list) return;
    if (prefersReducedMotion || !("IntersectionObserver" in window)) {
      list.classList.add("is-drawn");
      return;
    }
    const io = new IntersectionObserver(
      (entries) => {
        if (entries.some((e) => e.isIntersecting)) {
          list.classList.add("is-drawn");
          io.disconnect();
        }
      },
      { threshold: 0.4 }
    );
    io.observe(list);
  }

  /* ------------------------------------------------------------------
     Pricing
     ------------------------------------------------------------------ */
  function planDisplayName(plan) {
    return fill(dict().planLabel, t(plan.name));
  }

  function renderPricing() {
    const d = dict();
    if (els.pricingHighlights) {
      const frag = document.createDocumentFragment();
      (data.pricingHighlights || []).forEach((h) => {
        const li = el("li", "highlight");
        li.append(icon(h.icon), el("span", "", t(h.text)));
        frag.appendChild(li);
      });
      els.pricingHighlights.replaceChildren(frag);
    }

    if (!els.pricingGrid) return;
    const frag = document.createDocumentFragment();
    (data.pricing || []).forEach((plan) => {
      const name = t(plan.name);
      const card = el("article", plan.featured ? "price-card is-featured" : "price-card");

      const head = el("div", "price-head");
      const title = el("h3", "price-name", name);
      if (plan.featured) title.appendChild(icon("sparkle"));
      head.appendChild(title);
      if (plan.featured) head.appendChild(el("span", "price-badge", d.recommended));
      card.appendChild(head);

      const tagline = t(plan.tagline);
      if (tagline) card.appendChild(el("p", "price-tagline", tagline));

      const total = planTotal(plan);
      const row = el("div", "price-row");
      if (total) {
        row.appendChild(el("span", "price-total-label", d.totalLabel));
        const line = el("div", "price-total");
        const amount = el("span", "price-amount", formatUsd(total));
        amount.dir = "ltr";
        line.appendChild(amount);
        const unit = t(plan.unit);
        if (unit) line.appendChild(el("span", "price-unit", unit));
        row.appendChild(line);
      } else {
        row.appendChild(el("span", "price-amount is-request", d.priceOnRequest));
      }
      card.appendChild(row);

      const parts = planParts(plan);
      if (parts.length) {
        const partList = el("ul", "price-parts");
        parts.forEach((part) => {
          const li = el("li");
          const value = el("span", "price-part-amount", formatUsd(part.amount));
          value.dir = "ltr";
          li.append(el("span", "", t(part.label)), value);
          partList.appendChild(li);
        });
        card.appendChild(partList);
      }

      const btn = el("button", plan.featured ? "btn btn-cream price-order" : "btn btn-ghost price-order", fill(d.choosePlan, name));
      btn.type = "button";
      btn.addEventListener("click", () => startOrder(plan.id));
      card.appendChild(btn);

      const features = plan.features || [];
      if (features.length) {
        card.appendChild(el("p", "price-included", d.included));
        const list = el("ul", "price-features");
        features.forEach((f) => {
          const ok = f.included !== false;
          const li = el("li", f.note ? "is-note" : ok ? "" : "is-excluded");
          li.append(icon(f.note ? "server" : ok ? "tick" : "dash"), el("span", "", t(f.text)));
          if (!ok) li.appendChild(el("span", "sr-only", ` (${d.notIncluded})`));
          list.appendChild(li);
        });
        card.appendChild(list);
      }

      if (planSamples().some((s) => s.plan === plan.id)) {
        const more = el("button", "price-samples-link", fill(d.seeSamples, name));
        more.type = "button";
        more.addEventListener("click", () => {
          setSampleFilter(plan.id);
          smoothScrollTo("plan-samples");
        });
        card.appendChild(more);
      }
      frag.appendChild(card);
    });
    els.pricingGrid.replaceChildren(frag);
  }

  function formatUsd(amount) {
    return `$${Number(amount).toLocaleString("en-US")}`;
  }

  function planParts(plan) {
    return (plan.parts || []).filter((part) => Number(part.amount) > 0);
  }

  function planTotal(plan) {
    return planParts(plan).reduce((sum, part) => sum + Number(part.amount), 0);
  }

  /* ------------------------------------------------------------------
     Plan samples
     ------------------------------------------------------------------ */
  let sampleFilter = "all";

  function planSamples() {
    const order = (data.pricing || []).map((p) => p.id);
    const list = [];
    (data.teams || []).forEach((team) => {
      (team.projects || []).forEach((proj) => {
        const hasVideo = typeof proj.video === "string" && proj.video.trim() !== "";
        if (hasVideo && order.includes(proj.plan)) list.push(proj);
      });
    });
    return list.sort((a, b) => order.indexOf(a.plan) - order.indexOf(b.plan));
  }

  function setSampleFilter(key) {
    sampleFilter = key;
    renderSamples();
  }

  function sampleCard(proj, plan, d) {
    const name = t(plan.name);
    const title = t(proj.title);
    const card = el("article", `sample-card is-${plan.id}`);

    const media = el("div", "sample-media");
    const preview = previewVideo(proj.video);
    if (preview) media.appendChild(preview);
    media.appendChild(el("span", "sample-badge", name));
    const play = el("button", "sample-play");
    play.type = "button";
    play.setAttribute("aria-label", `${d.playVideo}: ${title}`);
    play.appendChild(icon("play"));
    play.addEventListener("click", () => openVideo(title, proj.video));
    media.appendChild(play);
    card.appendChild(media);

    const body = el("div", "sample-body");
    body.append(
      el("p", "sample-tier", fill(d.sampleOutput, name)),
      el("h4", "sample-title", title),
      el("p", "sample-fit", fill(d.sampleFits, name))
    );
    card.appendChild(body);
    return card;
  }

  function updateSampleNav(viewport, track, prev, next) {
    const max = track.scrollWidth - track.clientWidth;
    const pos = Math.abs(track.scrollLeft);
    viewport.classList.toggle("is-static", max <= 2);
    prev.disabled = pos <= 2;
    next.disabled = pos >= max - 2;
  }

  function renderSamples() {
    const root = els.planSamples;
    if (!root) return;
    const d = dict();
    const plans = data.pricing || [];
    const samples = planSamples();
    root.hidden = samples.length === 0;
    if (!samples.length) {
      root.replaceChildren();
      return;
    }

    const used = plans.filter((p) => samples.some((s) => s.plan === p.id));
    if (sampleFilter !== "all" && !used.some((p) => p.id === sampleFilter)) sampleFilter = "all";
    const current = used.find((p) => p.id === sampleFilter);

    const head = el("div", "samples-head");
    head.appendChild(el("h3", "samples-title", d.samplesTitle));
    const filter = el("div", "samples-filter");
    filter.setAttribute("role", "group");
    filter.setAttribute("aria-label", d.samplesTitle);
    [{ id: "all", label: d.filterAll }, ...used.map((p) => ({ id: p.id, label: t(p.name) }))].forEach((f) => {
      const chip = el("button", "samples-chip", f.label);
      chip.type = "button";
      chip.dataset.plan = f.id;
      chip.setAttribute("aria-pressed", String(f.id === sampleFilter));
      chip.addEventListener("click", () => {
        if (f.id !== sampleFilter) setSampleFilter(f.id);
      });
      filter.appendChild(chip);
    });
    head.appendChild(filter);

    const desc = el("p", "samples-desc", (current && t(current.sampleNote)) || d.samplesDesc);

    const viewport = el("div", "samples-viewport");
    const track = el("div", "samples-track");
    track.tabIndex = 0;
    track.setAttribute("role", "region");
    track.setAttribute("aria-label", current ? fill(d.sampleOutput, t(current.name)) : d.samplesTitle);
    samples
      .filter((s) => sampleFilter === "all" || s.plan === sampleFilter)
      .forEach((s) => track.appendChild(sampleCard(s, used.find((p) => p.id === s.plan), d)));

    const prev = el("button", "samples-nav prev");
    const next = el("button", "samples-nav next");
    [
      [prev, d.samplesPrev, -1],
      [next, d.samplesNext, 1]
    ].forEach(([btn, label, step]) => {
      btn.type = "button";
      btn.setAttribute("aria-label", label);
      btn.appendChild(icon("arrow"));
      btn.addEventListener("click", () => {
        const sign = getComputedStyle(track).direction === "rtl" ? -1 : 1;
        track.scrollBy({ left: step * sign * track.clientWidth * 0.8, behavior: prefersReducedMotion ? "auto" : "smooth" });
      });
    });
    viewport.append(prev, track, next);
    root.replaceChildren(head, desc, viewport);

    const sync = () => updateSampleNav(viewport, track, prev, next);
    track.addEventListener("scroll", sync, { passive: true });
    if ("ResizeObserver" in window) new ResizeObserver(sync).observe(track);
    sync();
  }

  /* ------------------------------------------------------------------
     FAQ
     ------------------------------------------------------------------ */
  function renderFaq() {
    if (!els.faqList) return;
    const items = data.faq || [];
    const section = els.faqList.closest("section");
    if (section) section.hidden = items.length === 0;
    const frag = document.createDocumentFragment();
    items.forEach((item) => {
      const details = el("details", "faq-item");
      details.setAttribute("name", "faq");
      const summary = el("summary");
      const icon = el("span", "faq-icon");
      icon.setAttribute("aria-hidden", "true");
      summary.append(el("span", "faq-q", t(item.q)), icon);
      const answer = el("div", "faq-answer");
      answer.appendChild(el("p", "", t(item.a)));
      details.append(summary, answer);
      frag.appendChild(details);
    });
    els.faqList.replaceChildren(frag);
  }

  function startOrder(planId) {
    if (els.contactPlan) els.contactPlan.value = planId;
    smoothScrollTo("contact");
    els.contactName?.focus({ preventScroll: true });
  }

  /* ------------------------------------------------------------------
     Contact
     ------------------------------------------------------------------ */
  function contactChannels() {
    const c = data.contact || {};
    const wa = String(c.whatsappNumber || "").replace(/\D/g, "");
    const email = typeof c.email === "string" ? c.email.trim() : "";
    return {
      waUrl: wa ? `https://wa.me/${wa}` : null,
      waDisplay: wa ? `+${wa}` : "",
      mailUrl: email ? sanitizeUrl(`mailto:${email}`, true) : null,
      email,
      instagram: sanitizeUrl(c.instagram),
      github: sanitizeUrl(c.github)
    };
  }

  function handleFromUrl(url) {
    try {
      const parts = new URL(url).pathname.split("/").filter(Boolean);
      return parts.length ? `@${parts[0]}` : url;
    } catch {
      return url;
    }
  }

  function renderPlanOptions() {
    if (!els.contactPlan) return;
    const d = dict();
    const current = els.contactPlan.value;
    const frag = document.createDocumentFragment();
    const general = el("option", "", d.planGeneral);
    general.value = "general";
    frag.appendChild(general);
    (data.pricing || []).forEach((plan) => {
      const opt = el("option", "", planDisplayName(plan));
      opt.value = plan.id;
      frag.appendChild(opt);
    });
    els.contactPlan.replaceChildren(frag);
    els.contactPlan.value = current && els.contactPlan.querySelector(`option[value="${CSS.escape(current)}"]`) ? current : "general";
  }

  function renderContact() {
    const ch = contactChannels();
    const links = [
      { label: "WhatsApp", sub: ch.waDisplay, url: ch.waUrl, icon: "whatsapp", external: true },
      { label: "Instagram", sub: ch.instagram ? handleFromUrl(ch.instagram) : "", url: ch.instagram, icon: "instagram", external: true },
      { label: "Email", sub: ch.email, url: ch.mailUrl, icon: "email", external: false },
      { label: "GitHub", sub: ch.github ? handleFromUrl(ch.github) : "", url: ch.github, icon: "github", external: true }
    ].filter((l) => l.url);

    const makeLink = (item, cls) => {
      const a = el("a", cls);
      a.href = item.url;
      if (item.external) {
        a.target = "_blank";
        a.rel = "noopener noreferrer";
      }
      return a;
    };

    if (els.contactLinks) {
      const frag = document.createDocumentFragment();
      links.forEach((item) => {
        const a = makeLink(item, "contact-link");
        const ic = el("span", "contact-link-icon");
        ic.appendChild(icon(item.icon));
        const text = el("span");
        text.append(el("b", "", item.label), el("small", "", item.sub));
        a.append(ic, text);
        frag.appendChild(a);
      });
      els.contactLinks.replaceChildren(frag);
    }

    if (els.footerSocial) {
      const frag = document.createDocumentFragment();
      links.forEach((item) => {
        const a = makeLink(item, "social-btn");
        a.setAttribute("aria-label", item.label);
        a.title = item.label;
        a.appendChild(icon(item.icon));
        frag.appendChild(a);
      });
      els.footerSocial.replaceChildren(frag);
    }

    if (els.ctaInstagram) {
      if (ch.instagram) els.ctaInstagram.href = ch.instagram;
      else els.ctaInstagram.hidden = true;
    }
  }

  function readForm() {
    const name = (els.contactName?.value || "").trim();
    const message = (els.contactMessage?.value || "").trim();
    const nameField = els.contactName?.closest(".field");
    const msgField = els.contactMessage?.closest(".field");
    nameField?.classList.toggle("has-error", !name);
    msgField?.classList.toggle("has-error", !message);
    if (!name || !message) {
      showToast(dict().formError);
      (!name ? els.contactName : els.contactMessage)?.focus();
      return null;
    }
    const planId = els.contactPlan?.value || "general";
    const plan = (data.pricing || []).find((p) => p.id === planId);
    return { name, message, plan: plan ? planDisplayName(plan) : dict().planGeneral };
  }


  function setupContactForm() {
    const ch = contactChannels();

    els.sendWhatsapp?.addEventListener("click", () => {
      const d = dict();
      if (!ch.waUrl) return showToast(d.contactUnavailable);
      const p = readForm();
      if (!p) return;
      const text = `${d.waName}: ${p.name}\n${d.waPlan}: ${p.plan}\n${d.waMessage}: ${p.message}`;
      window.open(`${ch.waUrl}?text=${encodeURIComponent(text)}`, "_blank", "noopener,noreferrer");
    });

    els.sendEmail?.addEventListener("click", () => {
      const d = dict();
      if (!ch.mailUrl) return showToast(d.contactUnavailable);
      const p = readForm();
      if (!p) return;
      const subject = `${fill(d.emailSubject, p.name)} — ${p.plan}`;
      window.location.href = `${ch.mailUrl}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(p.message)}`;
    });

    [els.contactName, els.contactMessage].forEach((input) => {
      input?.addEventListener("input", () => {
        if (input.value.trim()) input.closest(".field")?.classList.remove("has-error");
      });
    });

    els.contactForm?.addEventListener("submit", (e) => e.preventDefault());
  }

  /* ------------------------------------------------------------------
     Video modal
     ------------------------------------------------------------------ */
  function openVideo(title, src) {
    if (!els.videoModal || !els.videoContainer) return;
    const d = dict();
    const embed = toEmbedUrl(src);
    const url = embed ? null : mediaUrl(src);
    if (!embed && !url) return showToast(d.videoError);

    lastFocusedEl = document.activeElement instanceof HTMLElement ? document.activeElement : null;
    const modal = els.videoModal.querySelector(".modal");
    modal?.classList.remove("is-vertical", "is-site");
    els.videoModalTitle.textContent = title || "";

    if (embed) {
      const iframe = el("iframe");
      iframe.src = embed;
      iframe.title = title || "Video";
      iframe.allow = "autoplay; fullscreen; picture-in-picture";
      iframe.allowFullscreen = true;
      if (/shorts\//.test(src)) modal?.classList.add("is-vertical");
      els.videoContainer.replaceChildren(iframe);
    } else {
      const video = el("video");
      video.src = url;
      video.controls = true;
      video.autoplay = true;
      video.playsInline = true;
      video.addEventListener("loadedmetadata", () => {
        modal?.classList.toggle("is-vertical", video.videoHeight > video.videoWidth);
      });
      video.addEventListener("error", () => {
        els.videoContainer.replaceChildren(el("div", "video-error", dict().videoError));
      });
      els.videoContainer.replaceChildren(video);
    }

    els.videoModal.classList.add("open");
    els.videoModal.setAttribute("aria-hidden", "false");
    document.body.classList.add("modal-open");
    els.closeVideoModal?.focus();
  }

  function openSite(title, src) {
    if (!els.videoModal || !els.videoContainer) return;
    const d = dict();
    const url = mediaUrl(src);
    if (!url) return showToast(d.siteError);

    lastFocusedEl = document.activeElement instanceof HTMLElement ? document.activeElement : null;
    const modal = els.videoModal.querySelector(".modal");
    modal?.classList.remove("is-vertical");
    modal?.classList.add("is-site");
    els.videoModalTitle.textContent = title || "";

    const bar = el("div", "site-bar");
    const dots = el("div", "site-dots");
    dots.append(el("i"), el("i"), el("i"));
    const modes = el("div", "site-modes");
    modes.setAttribute("role", "group");
    const view = el("div", "site-view");
    [
      ["desktop", d.viewDesktop],
      ["mobile", d.viewMobile]
    ].forEach(([mode, label]) => {
      const btn = el("button", "site-mode", label);
      btn.type = "button";
      btn.dataset.mode = mode;
      btn.setAttribute("aria-pressed", String(mode === "desktop"));
      btn.addEventListener("click", () => {
        view.classList.toggle("is-mobile", mode === "mobile");
        modes.querySelectorAll(".site-mode").forEach((b) => b.setAttribute("aria-pressed", String(b === btn)));
      });
      modes.appendChild(btn);
    });
    bar.append(dots, modes);

    const frame = el("iframe");
    frame.title = title || "Demo";
    frame.setAttribute("sandbox", SITE_SANDBOX);
    frame.src = url;
    view.appendChild(frame);
    els.videoContainer.replaceChildren(bar, view);

    els.videoModal.classList.add("open");
    els.videoModal.setAttribute("aria-hidden", "false");
    document.body.classList.add("modal-open");
    els.closeVideoModal?.focus();
  }

  function closeVideo() {
    if (!els.videoModal?.classList.contains("open")) return;
    els.videoModal.querySelector(".modal")?.classList.remove("is-site");
    els.videoModal.classList.remove("open");
    els.videoModal.setAttribute("aria-hidden", "true");
    document.body.classList.remove("modal-open");
    els.videoContainer?.replaceChildren();
    if (lastFocusedEl?.isConnected) lastFocusedEl.focus();
    lastFocusedEl = null;
  }

  function trapFocus(e) {
    if (e.key !== "Tab" || !els.videoModal?.classList.contains("open")) return;
    const nodes = Array.from(els.videoModal.querySelectorAll(FOCUSABLE)).filter((n) => n.offsetParent !== null);
    if (!nodes.length) return;
    const first = nodes[0];
    const last = nodes[nodes.length - 1];
    if (e.shiftKey && document.activeElement === first) {
      e.preventDefault();
      last.focus();
    } else if (!e.shiftKey && document.activeElement === last) {
      e.preventDefault();
      first.focus();
    }
  }

  /* ------------------------------------------------------------------
     Navigation, scroll, reveal
     ------------------------------------------------------------------ */
  function setMenuOpen(open) {
    if (!els.nav || !els.menuToggle) return;
    els.nav.classList.toggle("open", open);
    els.menuToggle.setAttribute("aria-expanded", String(open));
    els.menuToggle.setAttribute("aria-label", open ? dict().menuClose : dict().menuOpen);
  }

  function setupNav() {
    els.menuToggle?.addEventListener("click", () => setMenuOpen(!els.nav?.classList.contains("open")));
    els.nav?.querySelectorAll("a").forEach((a) => a.addEventListener("click", () => setMenuOpen(false)));
    document.addEventListener("click", (e) => {
      if (!els.nav?.classList.contains("open")) return;
      const header = els.headerWrap;
      if (header && e.target instanceof Node && !header.contains(e.target)) setMenuOpen(false);
    });
    window.matchMedia("(min-width: 961px)").addEventListener?.("change", (e) => {
      if (e.matches) setMenuOpen(false);
    });
  }

  function setupScroll() {
    const anchors = els.nav ? Array.from(els.nav.querySelectorAll('a[href^="#"]')) : [];
    let ticking = false;
    let active = "";
    let heroProgress = -1;

    const update = () => {
      ticking = false;
      const y = window.scrollY;
      const max = document.documentElement.scrollHeight - window.innerHeight;
      if (els.progress) els.progress.style.transform = `scaleX(${max > 0 ? Math.min(1, y / max) : 0})`;
      els.headerWrap?.classList.toggle("is-scrolled", y > 20);
      revealPassed();
      updateSpotlight();

      if (!prefersReducedMotion) {
        if (els.ambient) {
          const shift = max > 0 ? (y / max) * window.innerHeight * 0.08 : 0;
          ambientState.shift = shift;
          applyAmbient();
        }
        const hero = els.heroInner;
        if (hero) {
          const p = Math.min(1, Math.max(0, y / Math.max(1, hero.parentElement.offsetHeight)));
          if (p !== heroProgress) {
            heroProgress = p;
            hero.style.transform = p > 0 ? `translate3d(0, ${(p * 60).toFixed(1)}px, 0)` : "";
            hero.style.opacity = p > 0 ? String(+(1 - p * 0.55).toFixed(3)) : "";
          }
        }
      }

      let current = "";
      anchors.forEach((a) => {
        const target = document.getElementById(a.getAttribute("href").slice(1));
        if (target && target.getBoundingClientRect().top - 160 <= 0) current = a.getAttribute("href");
      });
      if (y + window.innerHeight >= document.documentElement.scrollHeight - 4 && anchors.length) {
        current = anchors[anchors.length - 1].getAttribute("href");
      }
      if (current !== active) {
        active = current;
        anchors.forEach((a) => {
          const on = a.getAttribute("href") === current;
          a.classList.toggle("is-active", on);
          if (on) a.setAttribute("aria-current", "true");
          else a.removeAttribute("aria-current");
        });
      }
    };

    const request = () => {
      if (ticking) return;
      ticking = true;
      requestAnimationFrame(update);
    };
    window.addEventListener("scroll", request, { passive: true });
    window.addEventListener("resize", request, { passive: true });
    update();
  }

  const REVEAL_SELECTOR =
    ".section-head, .tile, .tabs, .team-intro, .member, .work-card, .step, .price-card, .faq-item, .cta-card, .contact-info, .contact-form, .footer-top";
  const REVEAL_OFFSET = 40;

  function inView(node) {
    if (!node.getClientRects().length) return false;
    return node.getBoundingClientRect().top < window.innerHeight - REVEAL_OFFSET;
  }

  function showReveal(node) {
    node.classList.add("is-visible");
    revealObserver?.unobserve(node);
  }

  // Catches elements the observer missed, e.g. after a fast jump or a late scroll event.
  function revealPassed() {
    if (!revealObserver) return;
    document.querySelectorAll(".reveal:not(.is-visible)").forEach((node) => {
      if (inView(node)) showReveal(node);
    });
  }

  function registerReveal(skipInView) {
    if (!revealObserver) return;
    document.querySelectorAll(REVEAL_SELECTOR).forEach((node) => {
      if (node.classList.contains("reveal")) return;
      if (skipInView && inView(node)) return;
      const siblings = node.parentElement ? Array.from(node.parentElement.children) : [];
      const index = Math.max(0, siblings.indexOf(node));
      node.style.setProperty("--reveal-delay", `${Math.min(index, 5) * 90}ms`);
      node.classList.add("reveal");
      revealObserver.observe(node);
    });
  }

  function setupReveal() {
    if (prefersReducedMotion || !("IntersectionObserver" in window)) return;
    revealObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) showReveal(entry.target);
        });
      },
      { threshold: 0.12, rootMargin: `0px 0px -${REVEAL_OFFSET}px 0px` }
    );
    registerReveal(false);
    splitWords();
    window.addEventListener("load", revealPassed);
    window.addEventListener("hashchange", () => requestAnimationFrame(revealPassed));
  }

  const SPLIT_SELECTOR =
    ".section-head h2[data-i18n], .pricing-heading > [data-i18n], .cta-copy h2[data-i18n], .contact-info h2[data-i18n]";

  // Wraps heading words so they can rise in sequence; the full text stays available to screen readers.
  function splitWords() {
    if (!revealObserver) return;
    document.querySelectorAll(SPLIT_SELECTOR).forEach((node) => {
      const text = node.textContent.trim();
      if (!text) return;
      const frag = document.createDocumentFragment();
      text.split(/\s+/).forEach((word, i) => {
        if (i) frag.appendChild(document.createTextNode(" "));
        const span = el("span", "word", word);
        span.style.setProperty("--i", String(i));
        span.setAttribute("aria-hidden", "true");
        frag.appendChild(span);
      });
      frag.appendChild(el("span", "sr-only", text));
      node.replaceChildren(frag);
    });
  }

  const SPOTLIGHT_SELECTOR = ".tile, .price-card, .member, .work-card, .cta-card, .contact-form";

  function applyAmbient() {
    if (!els.ambient) return;
    const x = ambientState.px * -16;
    const y = ambientState.py * -12 - ambientState.shift;
    els.ambient.style.transform = `translate3d(${x.toFixed(1)}px, ${y.toFixed(1)}px, 0)`;
  }

  // Re-reads the card under a resting cursor so the glow stays aligned while the page scrolls.
  function updateSpotlight() {
    if (!pointer.active) return;
    const target = document.elementFromPoint(pointer.x, pointer.y);
    const card = target ? target.closest(SPOTLIGHT_SELECTOR) : null;
    if (!card) return;
    const r = card.getBoundingClientRect();
    card.style.setProperty("--mx", `${(pointer.x - r.left).toFixed(1)}px`);
    card.style.setProperty("--my", `${(pointer.y - r.top).toFixed(1)}px`);
  }

  function setupSpotlight() {
    let queued = false;
    const frame = () => {
      queued = false;
      updateSpotlight();
      if (!prefersReducedMotion) {
        ambientState.px = pointer.x / window.innerWidth - 0.5;
        ambientState.py = pointer.y / window.innerHeight - 0.5;
        applyAmbient();
      }
    };
    document.addEventListener(
      "pointermove",
      (e) => {
        if (e.pointerType !== "mouse") return;
        pointer.active = true;
        pointer.x = e.clientX;
        pointer.y = e.clientY;
        if (queued) return;
        queued = true;
        requestAnimationFrame(frame);
      },
      { passive: true }
    );
    document.documentElement.addEventListener("pointerleave", () => {
      pointer.active = false;
    });
  }

  /* ------------------------------------------------------------------
     Init
     ------------------------------------------------------------------ */
  function renderAll() {
    applyStaticText();
    renderHero();
    renderServices();
    renderFounders();
    renderTeams();
    renderWork();
    renderProcess();
    renderPricing();
    renderSamples();
    renderFaq();
    renderPlanOptions();
  }

  function init() {
    if (els.footerYear) els.footerYear.textContent = String(new Date().getFullYear());

    els.langSwitch?.addEventListener("click", (e) => {
      const btn = e.target instanceof Element ? e.target.closest(".lang-btn") : null;
      const lang = btn?.dataset.lang;
      if (!lang || lang === currentLang || !LANGS[lang]) return;
      currentLang = lang;
      saveLang(currentLang);
      renderAll();
      registerReveal(true);
      splitWords();
      els.processList?.classList.add("is-drawn");
    });

    els.closeVideoModal?.addEventListener("click", closeVideo);
    els.videoModal?.addEventListener("click", (e) => {
      if (e.target === els.videoModal) closeVideo();
    });
    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape") {
        if (els.videoModal?.classList.contains("open")) closeVideo();
        else if (els.nav?.classList.contains("open")) {
          setMenuOpen(false);
          els.menuToggle?.focus();
        }
      } else {
        trapFocus(e);
      }
    });

    renderAll();
    buildAmbient();
    renderContact();
    setupContactForm();
    setupHeroMedia();
    setupParallax();
    setupTabKeys();
    setupNav();
    setupScroll();
    setupSpotlight();
    setupReveal();
    setupTimelineDraw();
  }

  init();
})();
