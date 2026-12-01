import {
  translations,
  productTranslationsEn,
  reviewTranslationsEn,
  type Lang,
} from "../data/i18n";

const WHATSAPP = "393472662754";

// ── Utils ──────────────────────────────────────────────
const $ = <T extends HTMLElement = HTMLElement>(
  sel: string,
  ctx: ParentNode = document,
) => ctx.querySelector<T>(sel);
const $$ = <T extends HTMLElement = HTMLElement>(
  sel: string,
  ctx: ParentNode = document,
): T[] => Array.from(ctx.querySelectorAll<T>(sel));

// ── State ──────────────────────────────────────────────
let currentLang: Lang = "it";

// ── Language Detection & i18n ──────────────────────────
export function detectLanguage(): Lang {
  // 1. Saved preference takes precedence
  try {
    const saved = localStorage.getItem("amart_user_lang") as Lang | null;
    if (saved === "it" || saved === "en") return saved;
  } catch { }

  // 2. Check if device is smartphone / mobile
  const isMobile =
    window.innerWidth <= 768 ||
    /Android|webOS|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini/i.test(
      navigator.userAgent,
    ) ||
    (navigator.maxTouchPoints > 0 && window.innerWidth <= 1024);

  // 3. Check browser language (non-Italian)
  const navLang = (
    navigator.language ||
    (navigator as any).userLanguage ||
    ""
  ).toLowerCase();
  const isItalian = navLang.startsWith("it");

  // If viewed from a non-Italian smartphone -> English!
  if (isMobile && !isItalian) {
    return "en";
  }

  return "it";
}

function translateBadge(origBadge: string, lang: Lang): string {
  const lower = origBadge.toLowerCase();
  if (lower.includes("novit")) {
    return translations[lang]["badge.new"] || origBadge;
  }
  if (lower.includes("continuat")) {
    return translations[lang]["badge.classic"] || origBadge;
  }
  if (lower.includes("must have")) {
    return translations[lang]["badge.musthave"] || origBadge;
  }
  return origBadge;
}

export function setLanguage(lang: Lang, animate = true): void {
  currentLang = lang;
  try {
    localStorage.setItem("amart_user_lang", lang);
  } catch { }

  document.documentElement.lang = lang;

  // 1. Text elements with data-i18n
  $$("[data-i18n]").forEach((el) => {
    const key = el.dataset.i18n;
    if (key && translations[lang][key]) {
      el.textContent = translations[lang][key];
    }
  });

  // 2. HTML elements with data-i18n-html
  $$("[data-i18n-html]").forEach((el) => {
    const key = el.dataset.i18nHtml;
    if (key && translations[lang][key]) {
      el.innerHTML = translations[lang][key];
    }
  });

  // 3. Product Cards (Categories, Names, Sizes, Badges)
  $$(".product-card").forEach((card) => {
    const pid = card.dataset.productId;
    const origName = card.dataset.origName || "";
    const origSizes = card.dataset.origSizes || "";

    const nameEl = $(".product-name", card);
    const sizesEl = $(".product-sizes", card);
    const catEl = $(".product-category-label", card);
    const badgeEl = $(".product-badge", card);
    const orderBtn = $("[data-order-product]", card);

    if (lang === "en" && pid && productTranslationsEn[pid]) {
      const en = productTranslationsEn[pid];
      if (nameEl) nameEl.textContent = en.name;
      if (sizesEl) sizesEl.textContent = en.sizes ?? origSizes;
      if (orderBtn) orderBtn.dataset.orderProduct = en.name;
    } else {
      if (nameEl) nameEl.textContent = origName;
      if (sizesEl) sizesEl.textContent = origSizes;
      if (orderBtn) orderBtn.dataset.orderProduct = origName;
    }

    // Category
    if (catEl && catEl.dataset.category) {
      const catKey = `category.${catEl.dataset.category}`;
      if (translations[lang][catKey]) {
        catEl.innerHTML = `<span class="w-1.5 h-1.5 rounded-full bg-gold inline-block"></span> ${translations[lang][catKey]}`;
      }
    }

    // Badge
    if (badgeEl) {
      const origBadge =
        badgeEl.dataset.origBadge || badgeEl.textContent?.trim() || "";
      badgeEl.textContent = translateBadge(origBadge, lang);
    }
  });

  // 4. Reviews
  $$(".review-card").forEach((card) => {
    const author = card.dataset.author || "";
    const origBody = card.dataset.origBody || "";
    const origCity = card.dataset.origCity || "";

    const bodyEl = $(".review-body", card);
    const cityEl = $(".review-city", card);

    if (lang === "en" && reviewTranslationsEn[author]) {
      const en = reviewTranslationsEn[author];
      if (bodyEl) bodyEl.textContent = en.body;
      if (cityEl) cityEl.textContent = en.city;
    } else {
      if (bodyEl) bodyEl.textContent = origBody;
      if (cityEl) cityEl.textContent = origCity;
    }
  });

  // 5. Update Language Switcher bubble
  updateLangBubble(lang, animate);

  // 6. Refresh Store Status with localized labels
  initStoreStatus();

  // 7. Update 404 WhatsApp link query if on 404 page
  const btn404Wa = document.getElementById("btn-404-wa");
  if (btn404Wa && translations[lang]["404.wa_query"]) {
    const text = encodeURIComponent(translations[lang]["404.wa_query"]);
    btn404Wa.setAttribute("href", `https://wa.me/${WHATSAPP}?text=${text}`);
  }
}

function updateLangBubble(lang: Lang, animate = true): void {
  const switcher = document.getElementById("lang-switcher");
  const bubble = document.getElementById("lang-bubble");
  const btn = document.querySelector<HTMLElement>(`[data-lang-btn="${lang}"]`);
  if (!switcher || !bubble || !btn) return;

  const left = btn.offsetLeft;
  const width = btn.offsetWidth;
  const top = btn.offsetTop;
  const height = btn.offsetHeight;

  if (!animate) {
    const prevTransition = bubble.style.transition;
    bubble.style.transition = "none";
    bubble.style.left = `${left}px`;
    bubble.style.top = `${top}px`;
    bubble.style.width = `${width}px`;
    bubble.style.height = `${height}px`;
    bubble.style.opacity = "1";
    void bubble.offsetHeight;
    bubble.style.transition = prevTransition;
  } else {
    bubble.style.left = `${left}px`;
    bubble.style.top = `${top}px`;
    bubble.style.width = `${width}px`;
    bubble.style.height = `${height}px`;
    bubble.style.opacity = "1";

    bubble.classList.remove("animate-lang-switch");
    void bubble.offsetWidth;
    bubble.classList.add("animate-lang-switch");
  }

  $$("[data-lang-btn]").forEach((b) => {
    const isTarget = b.dataset.langBtn === lang;
    b.classList.toggle("lang-active", isTarget);
    if (isTarget) {
      b.classList.add("text-gold-light", "font-bold");
      b.classList.remove(
        "text-white/50",
        "hover:text-white",
        "text-navy-dark",
        "font-extrabold",
        "drop-shadow-sm",
      );
    } else {
      b.classList.remove(
        "text-gold-light",
        "text-navy-dark",
        "font-extrabold",
        "drop-shadow-sm",
      );
      b.classList.add("text-white/50", "hover:text-white");
    }
  });
}

function initI18n(): void {
  currentLang = detectLanguage();
  setLanguage(currentLang, false);

  $$("[data-lang-btn]").forEach((btn) => {
    btn.addEventListener("click", (e) => {
      e.preventDefault();
      const target = (btn as HTMLElement).dataset.langBtn as Lang;
      if (target && target !== currentLang) {
        setLanguage(target, true);
      }
    });
  });

  window.addEventListener(
    "resize",
    () => {
      updateLangBubble(currentLang, false);
    },
    { passive: true },
  );
}


// ── Header Auto-Hide & Reading Progress on Scroll ───────
function initHeaderScroll(): void {
  const header = document.querySelector<HTMLElement>(".site-header");
  const filterBar = document.querySelector<HTMLElement>(
    ".collection-filter-bar",
  );
  const progressBar = document.getElementById("scroll-progress");
  if (!header) return;

  let lastY = window.scrollY;
  let ticking = false;
  const THRESHOLD = 8;

  const setHeaderHidden = (hidden: boolean) => {
    if (hidden) {
      header.classList.add("header-hidden");
      filterBar?.classList.add("filter-bar-floated");
    } else {
      header.classList.remove("header-hidden");
      filterBar?.classList.remove("filter-bar-floated");
    }
  };

  window.addEventListener(
    "scroll",
    () => {
      if (ticking) return;
      ticking = true;
      requestAnimationFrame(() => {
        const y = window.scrollY;

        // 1. Reading Progress Bar
        if (progressBar) {
          const docHeight =
            document.documentElement.scrollHeight - window.innerHeight;
          const progress =
            docHeight > 0 ? Math.min(100, (y / docHeight) * 100) : 0;
          progressBar.style.width = `${progress}%`;
        }

        // 2. Header Auto-Hide
        if (y <= 20) {
          setHeaderHidden(false);
        } else if (y > lastY + THRESHOLD) {
          setHeaderHidden(true);
        } else if (y < lastY - THRESHOLD) {
          setHeaderHidden(false);
        }
        lastY = y;
        ticking = false;
      });
    },
    { passive: true },
  );
}

// ── Fade-in on Scroll ──────────────────────────────────
function initFadeIn(): void {
  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        entry.target.classList.add("is-visible");
        observer.unobserve(entry.target);
      });
    },
    { threshold: 0.12, rootMargin: "0px 0px -50px 0px" },
  );

  $$(".fade-in").forEach((el) => observer.observe(el));
}

// ── Modals ─────────────────────────────────────────────
function initModals(): void {
  const closeModal = (modal: HTMLElement) => {
    modal.classList.remove("is-open");
    document.body.style.overflow = "";
  };

  $$("[data-modal-open]").forEach((trigger) => {
    trigger.addEventListener("click", () => {
      const modal = $(`#${(trigger as HTMLElement).dataset.modalOpen}`);
      if (!modal) return;
      modal.classList.add("is-open");
      document.body.style.overflow = "hidden";
    });
  });

  $$("[data-modal-close]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const modal = btn.closest<HTMLElement>(".modal-backdrop");
      if (modal) closeModal(modal);
    });
  });

  $$(".modal-backdrop").forEach((modal) => {
    modal.addEventListener("click", (e) => {
      if (e.target === modal) closeModal(modal);
    });
  });

  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape")
      $$(".modal-backdrop.is-open").forEach((modal) => closeModal(modal));
  });
}

// ── Store Hours & Status ───────────────────────────────
// Orari Amart Store:
// Lun-Ven: 10:00 - 20:30 [10, 20.5]
// Sab: 10:00 - 00:00 [10, 24]
// Dom: 10:00 - 22:00 [10, 22]
type DayHours = [number, number];
const STORE_HOURS: (DayHours | null)[] = [
  [10, 22], // 0 = Dom: 10:00 - 22:00
  [10, 20.5], // 1 = Lun: 10:00 - 20:30
  [10, 20.5], // 2 = Mar: 10:00 - 20:30
  [10, 20.5], // 3 = Mer: 10:00 - 20:30
  [10, 20.5], // 4 = Gio: 10:00 - 20:30
  [10, 20.5], // 5 = Ven: 10:00 - 20:30
  [10, 24], // 6 = Sab: 10:00 - 00:00
];

const DAY_KEYS = [
  "sunday",
  "monday",
  "tuesday",
  "wednesday",
  "thursday",
  "friday",
  "saturday",
];
const DAY_ATTRS = [
  "domenica",
  "lunedi",
  "martedi",
  "mercoledi",
  "giovedi",
  "venerdi",
  "sabato",
];

function initStoreStatus(): void {
  const el = $("#store-status");
  if (!el) return;

  const now = new Date();
  const hours = STORE_HOURS[now.getDay()];
  const h = now.getHours() + now.getMinutes() / 60;
  const open = !!hours && h >= hours[0] && h < hours[1];

  const openLabel = translations[currentLang]["modal.hours_open_now"];
  const closedLabel = translations[currentLang]["modal.hours_closed_now"];

  el.innerHTML = `
    <span class="status-dot ${open ? "open" : "closed"}"></span>
    <span>${open ? openLabel : closedLabel}</span>
  `;

  // Update day rows in modal
  DAY_ATTRS.forEach((dayAttr, index) => {
    const row = $(`[data-day="${dayAttr}"]`);
    if (!row) return;
    const dayLabel = row.querySelector<HTMLElement>(".orari-day");
    const dayKey = `modal.day_${DAY_KEYS[index]}`;

    if (dayLabel) {
      let text = translations[currentLang][dayKey] || dayAttr;
      if (now.getDay() === index) {
        text += ` <span class="today-mark">${translations[currentLang]["modal.hours_today"]}</span>`;
      }
      dayLabel.innerHTML = text;
    }
  });
}

// ── Product Filter & Category Bubble ───────────────────
function initProductFilter(): void {
  const tabBar = document.getElementById("filter-tabs");
  const grid = document.getElementById("products-grid");
  const bubble = document.getElementById("filter-bubble");
  if (!tabBar || !grid) return;

  const tabs = $$(".tab-btn", tabBar);
  const cards = $$(".product-item-wrap", grid);

  const updateBubble = (activeTab: HTMLElement, animate = true) => {
    if (!bubble) return;
    if (!animate) {
      const prevTransition = bubble.style.transition;
      bubble.style.transition = "none";
      bubble.style.left = `${activeTab.offsetLeft}px`;
      bubble.style.width = `${activeTab.offsetWidth}px`;
      bubble.style.opacity = "1";
      void bubble.offsetHeight;
      bubble.style.transition = prevTransition;
    } else {
      bubble.style.left = `${activeTab.offsetLeft}px`;
      bubble.style.width = `${activeTab.offsetWidth}px`;
      bubble.style.opacity = "1";
    }

    activeTab.scrollIntoView({
      behavior: "smooth",
      inline: "center",
      block: "nearest",
    });
  };

  const applyFilter = (
    filter: string,
    tabElement?: HTMLElement,
    smoothScroll = false,
  ) => {
    const activeTab =
      tabElement || tabs.find((t) => t.dataset.filter === filter) || tabs[0];
    if (!activeTab) return;

    tabs.forEach((t) => {
      const isTarget = t === activeTab;
      t.classList.toggle("active", isTarget);
      t.classList.toggle("text-white", isTarget);
      t.classList.toggle("text-slate-600", !isTarget);
      t.setAttribute("aria-selected", isTarget ? "true" : "false");
    });

    updateBubble(activeTab, true);

    const newHash = filter === "tutti" ? "" : `#${filter}`;
    if (window.location.hash !== newHash) {
      history.replaceState(null, "", newHash || window.location.pathname);
    }

    let visible = 0;
    let animIndex = 0;

    cards.forEach((card) => {
      const match =
        filter === "tutti" || (card as HTMLElement).dataset.category === filter;
      const el = card as HTMLElement;

      if (match) {
        visible++;
        el.hidden = false;
        el.classList.remove("filtering-out");
        el.classList.remove("filtering-in");
        void el.offsetWidth;
        el.style.animationDelay = `${animIndex * 40}ms`;
        el.classList.add("filtering-in");
        animIndex++;
      } else {
        el.classList.add("filtering-out");
        setTimeout(() => {
          if (el.classList.contains("filtering-out")) {
            el.hidden = true;
            el.classList.remove("filtering-out");
          }
        }, 180);
      }
    });

    const existingEmpty = document.getElementById("empty-state");
    if (visible === 0 && !existingEmpty) {
      const empty = document.createElement("div");
      empty.id = "empty-state";
      empty.className =
        "col-span-full py-16 text-center flex flex-col items-center justify-center gap-4 bg-white/60 backdrop-blur-sm border border-gold/25 rounded-3xl p-8 shadow-sm fade-in is-visible";
      empty.innerHTML = `
        <div class="w-12 h-12 rounded-full bg-gold/15 text-gold-dark flex items-center justify-center text-xl">✨</div>
        <p class="text-[0.85rem] font-medium text-slate-600 max-w-sm" data-i18n="collezione.empty_state">${translations[currentLang]["collezione.empty_state"]}</p>
        <button type="button" class="reset-filter-btn px-6 py-2.5 bg-navy text-white text-[0.72rem] font-bold tracking-[0.1em] uppercase rounded-full shadow-sm hover:bg-navy-light hover:scale-105 transition-all cursor-pointer" data-i18n="collezione.reset_filter">
          ${translations[currentLang]["collezione.reset_filter"] || "Mostra tutti i capi"}
        </button>
      `;
      grid.appendChild(empty);

      empty
        .querySelector(".reset-filter-btn")
        ?.addEventListener("click", () => {
          applyFilter("tutti", tabs[0], true);
        });
    } else if (visible > 0 && existingEmpty) {
      existingEmpty.remove();
    }

    if (smoothScroll) {
      const gridSection = document.getElementById("collection-grid-section");
      if (gridSection) {
        const rect = gridSection.getBoundingClientRect();
        if (rect.top < 60) {
          window.scrollTo({
            top: window.scrollY + rect.top - 120,
            behavior: "smooth",
          });
        }
      }
    }
  };

  tabs.forEach((tab) => {
    tab.addEventListener("click", (e) => {
      e.preventDefault();
      const filter = tab.dataset.filter ?? "tutti";
      applyFilter(filter, tab, false);
    });
  });

  const urlParams = new URLSearchParams(window.location.search);
  const paramFilter = (
    urlParams.get("categoria") ||
    urlParams.get("category") ||
    urlParams.get("filter") ||
    ""
  ).toLowerCase();
  const initialHash =
    window.location.hash.replace("#", "").toLowerCase() || paramFilter;
  const matchedTab = tabs.find((t) => t.dataset.filter === initialHash);
  if (matchedTab) {
    applyFilter(initialHash, matchedTab, false);
    setTimeout(() => updateBubble(matchedTab, false), 80);
  } else {
    const firstTab = tabs[0];
    if (firstTab) {
      updateBubble(firstTab, false);
      setTimeout(() => updateBubble(firstTab, false), 80);
    }
  }

  window.addEventListener("hashchange", () => {
    const currentHash =
      window.location.hash.replace("#", "").toLowerCase() || "tutti";
    const targetTab =
      tabs.find((t) => t.dataset.filter === currentHash) || tabs[0];
    if (targetTab) applyFilter(currentHash, targetTab, true);
  });

  // ── Mobile Scroll Fade Indicators ──
  const fadeLeft = document.getElementById("filter-fade-left");
  const fadeRight = document.getElementById("filter-fade-right");

  const updateScrollFades = () => {
    if (!tabBar) return;
    const maxScroll = tabBar.scrollWidth - tabBar.clientWidth;
    if (maxScroll <= 8) {
      if (fadeLeft) fadeLeft.style.opacity = "0";
      if (fadeRight) fadeRight.style.opacity = "0";
      tabBar.classList.remove("fade-both", "fade-left");
      tabBar.classList.add("fade-none");
      return;
    }
    const sl = tabBar.scrollLeft;
    const hasLeft = sl > 8;
    const hasRight = sl < maxScroll - 8;

    if (fadeLeft) fadeLeft.style.opacity = hasLeft ? "1" : "0";
    if (fadeRight) fadeRight.style.opacity = hasRight ? "1" : "0";

    tabBar.classList.remove("fade-both", "fade-left", "fade-none");
    if (hasLeft && hasRight) {
      tabBar.classList.add("fade-both");
    } else if (hasLeft) {
      tabBar.classList.add("fade-left");
    }
  };

  tabBar.addEventListener("scroll", updateScrollFades, { passive: true });
  setTimeout(updateScrollFades, 80);

  window.addEventListener(
    "resize",
    () => {
      const activeTab =
        tabs.find((t) => t.classList.contains("active")) || tabs[0];
      if (activeTab) updateBubble(activeTab, false);
      updateScrollFades();
    },
    { passive: true },
  );
}

// ── WhatsApp Orders ────────────────────────────────────
function initOrderButtons(): void {
  document.addEventListener("click", (e) => {
    const btn = (e.target as HTMLElement).closest<HTMLElement>(
      "[data-order-product]",
    );
    if (!btn) return;

    const { orderProduct: name = "", orderPrice: price = "" } = btn.dataset;
    const template =
      translations[currentLang]?.["wa.order_template"] ||
      "Salve, Desidero richiedere informazioni su disponibilità e taglie per: {product} {price}, e se è disponibile per la spedizione o per il ritiro in negozio. Grazie!";

    const productText = name.trim();
    let priceText = price.trim();
    if (priceText && !priceText.includes("€")) {
      priceText = `(${priceText}€)`;
    }

    const messageText = template
      .replace("{product}", productText)
      .replace("{price}", priceText);

    const msg = encodeURIComponent(messageText);
    window.open(
      `https://wa.me/${WHATSAPP}?text=${msg}`,
      "_blank",
      "noopener,noreferrer",
    );
  });
}

// ── Featured Auto-Scroll: touch pause on mobile ──────────
function initFeaturedScrollPause(): void {
  const container = document.querySelector<HTMLElement>(
    ".featured-marquee-container",
  );
  const track = document.querySelector<HTMLElement>(".animate-featured-scroll");
  if (!container || !track) return;

  let resumeTimer: ReturnType<typeof setTimeout>;

  container.addEventListener(
    "touchstart",
    () => {
      track.style.animationPlayState = "paused";
      clearTimeout(resumeTimer);
    },
    { passive: true },
  );

  container.addEventListener(
    "touchend",
    () => {
      resumeTimer = setTimeout(() => {
        track.style.animationPlayState = "";
      }, 1200);
    },
    { passive: true },
  );
}

// ── Product Multi-Image Synchronized Auto-Sliders ──────
function initProductSliders(): void {
  const sliderContainers = $$<HTMLElement>(
    '[data-product-slider="true"], [data-product-slider]',
  );
  if (!sliderContainers.length) return;

  const prefersReducedMotion = window.matchMedia(
    "(prefers-reduced-motion: reduce)",
  ).matches;

  interface ProductSliderInstance {
    container: HTMLElement;
    isHovered: () => boolean;
    isVisible: () => boolean;
    setVisible: (v: boolean) => void;
    nextSlide: () => void;
  }

  const activeSliders: ProductSliderInstance[] = [];
  let sharedTimer: ReturnType<typeof setInterval> | null = null;
  const INTERVAL_MS = 2800;

  function stepAllProductSliders(): void {
    if (prefersReducedMotion) return;
    activeSliders.forEach((instance) => {
      if (
        !instance.isHovered() &&
        instance.isVisible() &&
        instance.container.offsetParent !== null
      ) {
        instance.nextSlide();
      }
    });
  }

  function startSharedTimer(): void {
    if (prefersReducedMotion) return;
    stopSharedTimer();
    const hasVisible = activeSliders.some(
      (s) => s.isVisible() && s.container.offsetParent !== null,
    );
    if (hasVisible) {
      sharedTimer = setInterval(stepAllProductSliders, INTERVAL_MS);
    }
  }

  function stopSharedTimer(): void {
    if (sharedTimer) {
      clearInterval(sharedTimer);
      sharedTimer = null;
    }
  }

  const resetSharedTimer = startSharedTimer;

  let cardsObserver: IntersectionObserver | null = null;
  if ("IntersectionObserver" in window) {
    cardsObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          const inst = activeSliders.find((s) => s.container === entry.target);
          if (inst) inst.setVisible(entry.isIntersecting);
        });
        const anyVisible = activeSliders.some(
          (s) => s.isVisible() && s.container.offsetParent !== null,
        );
        if (anyVisible) {
          startSharedTimer();
        } else {
          stopSharedTimer();
        }
      },
      { threshold: 0.1 },
    );
  }

  sliderContainers.forEach((container) => {
    const track = $(".product-slider-track", container);
    const dots = $$(".slider-dot", container);
    const prevBtn = $(".slider-prev", container);
    const nextBtn = $(".slider-next", container);
    const counterCurrent = $(".slider-counter-current", container);

    const totalSlides = dots.length;
    if (!track || totalSlides <= 1) return;

    let currentIndex = 0;
    let isHovered = false;
    let isVisible = true;

    const updateDots = (activeIndex: number) => {
      dots.forEach((dot, idx) => {
        if (idx === activeIndex) {
          dot.className =
            "slider-dot rounded-full transition-all duration-300 focus:outline-none cursor-pointer w-4 h-1.5 bg-gold shadow-sm";
        } else {
          dot.className =
            "slider-dot rounded-full transition-all duration-300 focus:outline-none cursor-pointer w-1.5 h-1.5 bg-white/70 hover:bg-white";
        }
      });
      if (counterCurrent) {
        counterCurrent.textContent = String(activeIndex + 1);
      }
    };

    const goToSlide = (targetIndex: number) => {
      currentIndex = (targetIndex + totalSlides) % totalSlides;
      track.style.transform = `translateX(-${currentIndex * 100}%)`;
      updateDots(currentIndex);
    };

    const nextSlide = () => goToSlide(currentIndex + 1);
    const prevSlide = () => goToSlide(currentIndex - 1);

    // Register into shared synchronized controller
    activeSliders.push({
      container,
      isHovered: () => isHovered,
      isVisible: () => isVisible,
      setVisible: (v: boolean) => {
        isVisible = v;
      },
      nextSlide,
    });

    // Hover pause
    container.addEventListener("mouseenter", () => {
      isHovered = true;
    });
    container.addEventListener("mouseleave", () => {
      isHovered = false;
    });

    // Arrow controls
    prevBtn?.addEventListener("click", (e) => {
      e.preventDefault();
      e.stopPropagation();
      prevSlide();
      resetSharedTimer();
    });

    nextBtn?.addEventListener("click", (e) => {
      e.preventDefault();
      e.stopPropagation();
      nextSlide();
      resetSharedTimer();
    });

    // Dot navigation
    dots.forEach((dot, dotIdx) => {
      dot.addEventListener("click", (e) => {
        e.preventDefault();
        e.stopPropagation();
        goToSlide(dotIdx);
        resetSharedTimer();
      });
    });

    // Touch swipe gestures for mobile
    let touchStartX = 0;
    let touchStartY = 0;
    let touchMoved = false;

    container.addEventListener(
      "touchstart",
      (e) => {
        if (e.touches.length === 1) {
          touchStartX = e.touches[0].clientX;
          touchStartY = e.touches[0].clientY;
          touchMoved = false;
          isHovered = true;
        }
      },
      { passive: true },
    );

    container.addEventListener(
      "touchmove",
      (e) => {
        if (e.touches.length === 1) {
          touchMoved = true;
        }
      },
      { passive: true },
    );

    container.addEventListener(
      "touchend",
      (e) => {
        if (touchMoved && e.changedTouches.length === 1) {
          const deltaX = touchStartX - e.changedTouches[0].clientX;
          const deltaY = touchStartY - e.changedTouches[0].clientY;
          if (Math.abs(deltaX) > Math.abs(deltaY) && Math.abs(deltaX) > 30) {
            isCardSwiping = true;
            setTimeout(() => {
              isCardSwiping = false;
            }, 300);
            if (deltaX > 0) {
              nextSlide();
            } else {
              prevSlide();
            }
            resetSharedTimer();
          }
        }
        setTimeout(() => {
          isHovered = false;
        }, 1200);
      },
      { passive: true },
    );

    // Track visibility of card in viewport with shared observer
    cardsObserver?.observe(container);
  });

  // Start synchronized timer
  startSharedTimer();
}

// Global flag to prevent opening lightbox when user is swiping card
let isCardSwiping = false;

// ── Product Image Lightbox Modal ───────────────────────
function initProductLightbox(): void {
  const lightbox = document.getElementById("product-lightbox");
  if (!lightbox) return;

  const mainImage = lightbox.querySelector<HTMLImageElement>(
    ".lightbox-main-image",
  );
  const prevBtn = lightbox.querySelector<HTMLElement>(".lightbox-prev");
  const nextBtn = lightbox.querySelector<HTMLElement>(".lightbox-next");
  const closeBtn = lightbox.querySelector<HTMLElement>(".lightbox-close");
  const titleEl = lightbox.querySelector<HTMLElement>(".lightbox-title");
  const categoryEl = lightbox.querySelector<HTMLElement>(".lightbox-category");
  const badgeEl = lightbox.querySelector<HTMLElement>(".lightbox-badge");
  const counterEl = lightbox.querySelector<HTMLElement>(".lightbox-counter");
  const priceEl = lightbox.querySelector<HTMLElement>(".lightbox-price");
  const sizesEl = lightbox.querySelector<HTMLElement>(".lightbox-sizes");
  const thumbsContainer = lightbox.querySelector<HTMLElement>(
    ".lightbox-thumbs",
  );
  const orderBtn = lightbox.querySelector<HTMLElement>(".lightbox-order-btn");
  const stageEl = lightbox.querySelector<HTMLElement>(".lightbox-stage");

  if (!mainImage) return;

  let currentImages: string[] = [];
  let currentIndex = 0;
  let currentProductName = "";
  let currentProductPrice = "";
  let slideRequestId = 0;

  const showSlide = (index: number) => {
    if (!currentImages.length) return;
    currentIndex = (index + currentImages.length) % currentImages.length;
    const reqId = ++slideRequestId;

    // Smooth transition without scaling bitmap layer on mobile
    mainImage.style.opacity = "0.2";

    const targetSrc = currentImages[currentIndex];
    const tempImg = new Image();
    tempImg.onload = () => {
      if (reqId !== slideRequestId) return;
      mainImage.src = targetSrc;
      requestAnimationFrame(() => {
        mainImage.style.opacity = "1";
      });
    };
    tempImg.onerror = () => {
      if (reqId !== slideRequestId) return;
      mainImage.src = targetSrc;
      mainImage.style.opacity = "1";
    };
    tempImg.src = targetSrc;

    // Counter
    if (counterEl) {
      if (currentImages.length <= 1) {
        counterEl.style.display = "none";
      } else {
        counterEl.style.display = "";
        counterEl.textContent = `${currentIndex + 1} / ${currentImages.length}`;
      }
    }

    // Prev / Next arrows visibility
    if (prevBtn && nextBtn) {
      if (currentImages.length <= 1) {
        prevBtn.style.display = "none";
        nextBtn.style.display = "none";
      } else {
        prevBtn.style.display = "";
        nextBtn.style.display = "";
      }
    }

    // Update active thumb
    if (thumbsContainer) {
      const thumbs = thumbsContainer.querySelectorAll<HTMLElement>(
        ".lightbox-thumb-btn",
      );
      thumbs.forEach((thumb, idx) => {
        if (idx === currentIndex) {
          thumb.className =
            "lightbox-thumb-btn w-12 h-14 sm:w-14 sm:h-16 rounded-xl overflow-hidden border-2 border-gold ring-2 ring-gold/50 shadow-md flex-shrink-0 transition-all cursor-pointer bg-beige";
          thumb.scrollIntoView({ behavior: "smooth", block: "nearest", inline: "nearest" });
        } else {
          thumb.className =
            "lightbox-thumb-btn w-12 h-14 sm:w-14 sm:h-16 rounded-xl overflow-hidden border-2 border-beige-dark/80 opacity-60 hover:opacity-100 flex-shrink-0 transition-all cursor-pointer bg-beige";
        }
      });
    }
  };

  const openLightbox = (card: HTMLElement, initialIndex = 0) => {
    const rawImagesStr = card.dataset.productImages;
    let images: string[] = [];
    try {
      if (rawImagesStr) images = JSON.parse(rawImagesStr);
    } catch { }

    if (!images.length) {
      const cardImgs = card.querySelectorAll<HTMLImageElement>("img");
      images = Array.from(cardImgs)
        .map((img) => img.src)
        .filter(Boolean);
    }

    if (!images.length) return;
    currentImages = images;

    const pid = card.dataset.productId;
    let origName = card.dataset.origName || "";
    let origSizes = card.dataset.origSizes || "";

    if (currentLang === "en" && pid && productTranslationsEn[pid]) {
      const en = productTranslationsEn[pid];
      origName = en.name;
      if (en.sizes) origSizes = en.sizes;
    }

    currentProductName = origName;
    currentProductPrice = card.dataset.productPrice || "";

    const catKey = card.dataset.productCategoryKey;
    const translatedCat =
      catKey && translations[currentLang]?.[`category.${catKey}`]
        ? translations[currentLang][`category.${catKey}`]
        : card.dataset.productCategory || "";

    if (titleEl) titleEl.textContent = origName;
    if (categoryEl) categoryEl.textContent = translatedCat;
    if (priceEl) priceEl.textContent = currentProductPrice;
    if (sizesEl) sizesEl.textContent = origSizes;

    const badge = card.dataset.productBadge;
    const badgeType = card.dataset.productBadgeType;
    if (badgeEl) {
      if (badge) {
        badgeEl.textContent = translateBadge(badge, currentLang);
        const baseBadgeClasses =
          "lightbox-badge inline-flex items-center justify-center text-center whitespace-nowrap flex-shrink-0 leading-none h-[22px] sm:h-[24px] px-2.5 sm:px-3 rounded-full text-[0.55rem] sm:text-[0.58rem] font-bold tracking-[0.12em] uppercase shadow-sm";
        if (badgeType === "outline") {
          badgeEl.className = `${baseBadgeClasses} bg-gold/90 text-navy-dark border border-gold-light/60`;
        } else {
          badgeEl.className = `${baseBadgeClasses} bg-navy text-white border border-navy/20`;
        }
      } else {
        badgeEl.className = "lightbox-badge hidden";
      }
    }

    // Build thumbnail list
    if (thumbsContainer) {
      thumbsContainer.innerHTML = "";
      if (currentImages.length > 1) {
        currentImages.forEach((imgSrc, idx) => {
          const btn = document.createElement("button");
          btn.type = "button";
          btn.className =
            "lightbox-thumb-btn w-12 h-14 sm:w-14 sm:h-16 rounded-xl overflow-hidden border-2 border-beige-dark/80 opacity-60 hover:opacity-100 flex-shrink-0 transition-all cursor-pointer bg-beige";
          btn.setAttribute("aria-label", `Visualizza foto ${idx + 1}`);
          const thumbImg = document.createElement("img");
          thumbImg.src = imgSrc;
          thumbImg.alt = `${origName} miniatura ${idx + 1}`;
          thumbImg.className = "w-full h-full object-cover pointer-events-none";
          btn.appendChild(thumbImg);

          btn.addEventListener("click", () => {
            showSlide(idx);
          });
          thumbsContainer.appendChild(btn);
        });
        thumbsContainer.style.display = "";
      } else {
        thumbsContainer.style.display = "none";
      }
    }

    showSlide(initialIndex);

    lightbox.classList.add("is-open");
    document.body.classList.add("lightbox-open");
    document.body.style.overflow = "hidden";
  };

  const closeLightbox = () => {
    lightbox.classList.remove("is-open");
    document.body.classList.remove("lightbox-open");
    document.body.style.overflow = "";
  };

  // Close handlers
  closeBtn?.addEventListener("click", closeLightbox);
  lightbox.addEventListener("click", (e) => {
    if (e.target === lightbox) closeLightbox();
  });

  // Prev / Next buttons
  prevBtn?.addEventListener("click", () => showSlide(currentIndex - 1));
  nextBtn?.addEventListener("click", () => showSlide(currentIndex + 1));

  // WhatsApp Order button
  orderBtn?.addEventListener("click", () => {
    const template =
      translations[currentLang]?.["wa.order_template"] ||
      "Salve, Desidero richiedere informazioni su disponibilità e taglie per: {product} {price}, e se è disponibile per la spedizione o per il ritiro in negozio. Grazie!";

    let priceText = currentProductPrice.trim();
    if (priceText) {
      const cleanPrice = priceText.replace(/\s*€\s*/g, "").trim();
      priceText = `(${cleanPrice}€)`;
    }

    const messageText = template
      .replace("{product}", currentProductName)
      .replace("{price}", priceText);

    const msg = encodeURIComponent(messageText);
    window.open(
      `https://wa.me/${WHATSAPP}?text=${msg}`,
      "_blank",
      "noopener,noreferrer",
    );
  });

  // Keyboard navigation
  document.addEventListener("keydown", (e) => {
    if (!lightbox.classList.contains("is-open")) return;
    if (e.key === "Escape") {
      closeLightbox();
    } else if (e.key === "ArrowLeft") {
      showSlide(currentIndex - 1);
    } else if (e.key === "ArrowRight") {
      showSlide(currentIndex + 1);
    }
  });

  // Touch swipe in lightbox stage
  if (stageEl) {
    let touchStartX = 0;
    let touchStartY = 0;
    let touchMoved = false;

    stageEl.addEventListener(
      "touchstart",
      (e) => {
        if (e.touches.length === 1) {
          touchStartX = e.touches[0].clientX;
          touchStartY = e.touches[0].clientY;
          touchMoved = false;
        }
      },
      { passive: true },
    );

    stageEl.addEventListener(
      "touchmove",
      (e) => {
        if (e.touches.length === 1) {
          touchMoved = true;
        }
      },
      { passive: true },
    );

    stageEl.addEventListener(
      "touchend",
      (e) => {
        if (touchMoved && e.changedTouches.length === 1) {
          const deltaX = touchStartX - e.changedTouches[0].clientX;
          const deltaY = touchStartY - e.changedTouches[0].clientY;
          if (Math.abs(deltaX) > Math.abs(deltaY) && Math.abs(deltaX) > 35) {
            if (deltaX > 0) {
              showSlide(currentIndex + 1);
            } else {
              showSlide(currentIndex - 1);
            }
          }
        }
      },
      { passive: true },
    );
  }

  // Delegated trigger from card
  document.addEventListener("click", (e) => {
    const target = e.target as HTMLElement;
    // Ignore clicks on internal card slider controls and order button
    if (
      target.closest(".slider-prev") ||
      target.closest(".slider-next") ||
      target.closest(".slider-dot") ||
      target.closest("[data-order-product]")
    ) {
      return;
    }

    const trigger = target.closest<HTMLElement>("[data-lightbox-trigger]");
    if (!trigger) return;

    if (isCardSwiping) return;

    const card = trigger.closest<HTMLElement>(".product-card");
    if (!card) return;

    // Detect currently visible slide on the card if any
    const activeDot = card.querySelector<HTMLElement>(".slider-dot.w-4");
    const initialIndex = activeDot?.dataset.index
      ? parseInt(activeDot.dataset.index, 10)
      : 0;

    openLightbox(card, initialIndex);
  });
}

// ── Init ───────────────────────────────────────────────
document.addEventListener("DOMContentLoaded", () => {
  initI18n();
  initHeaderScroll();
  initFadeIn();
  initModals();
  initStoreStatus();
  initProductFilter();
  initOrderButtons();
  initFeaturedScrollPause();
  initProductSliders();
  initProductLightbox();

  const hero = document.querySelector<HTMLElement>(".hero");
  if (hero) setTimeout(() => hero.classList.add("is-loaded"), 50);
});
