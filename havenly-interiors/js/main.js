/* =====================================================
   Havenly Interiors — main.js
   Vanilla, lightweight client-side interactions.
   ===================================================== */
(function () {
  "use strict";

  /* ---------- Helpers ---------- */
  const qs = (sel, ctx = document) => ctx.querySelector(sel);
  const qsa = (sel, ctx = document) => Array.from(ctx.querySelectorAll(sel));

  /* ---------- 1. Mobile navigation ---------- */
  function initNav() {
    const header = qs(".site-header");
    const toggle = qs(".nav-toggle");
    if (!header || !toggle) return;

    const setOpen = (open) => {
      header.dataset.open = open ? "true" : "false";
      toggle.setAttribute("aria-expanded", open ? "true" : "false");
      document.body.style.overflow = open && window.innerWidth <= 960 ? "hidden" : "";
    };

    toggle.addEventListener("click", () => {
      const isOpen = header.dataset.open === "true";
      setOpen(!isOpen);
    });

    qsa(".nav-list a", header).forEach((link) => {
      link.addEventListener("click", () => setOpen(false));
    });

    window.addEventListener("resize", () => {
      if (window.innerWidth > 960) setOpen(false);
    });
  }

  /* ---------- 2. Scroll reveal ---------- */
  function initReveal() {
    const targets = qsa(".reveal");
    if (!targets.length || !("IntersectionObserver" in window)) {
      targets.forEach((el) => el.classList.add("is-in"));
      return;
    }
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-in");
            io.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.12, rootMargin: "0px 0px -40px 0px" }
    );
    targets.forEach((el) => io.observe(el));
  }

  /* ---------- 3. Portfolio filter + modal ---------- */
  const projectData = {
    "p-1": {
      title: "Clarendon Living Loft",
      category: "Living Room",
      image: "assets/images/portfolio-living-1.svg",
      concept: "A modern beige living room balancing tactile linen, warm walnut, and brushed brass accents to create a calm, gallery-like flow from window to coffee table.",
      materials: "Boucle linen, walnut veneer, travertine, brushed brass",
      palette: ["#f5ecdf", "#c39167", "#3a2f24", "#88a47b"],
      before: "A cluttered open-plan layout with mismatched accents.",
      after: "A curated lounge with intentional symmetry and refined lighting layers.",
    },
    "p-2": {
      title: "Heritage Reading Lounge",
      category: "Living Room",
      image: "assets/images/portfolio-living-2.svg",
      concept: "Warm classic living room with arched proportions, deep oak paneling, and saturated jewel-tone upholstery for a quiet, library-inspired feel.",
      materials: "Solid oak, mohair velvet, hand-knotted wool",
      palette: ["#efe2ca", "#7c5b3a", "#3a2f24", "#c39167"],
      before: "A flat ceiling with little architectural character.",
      after: "Sculpted arches frame a cozy library moment.",
    },
    "p-3": {
      title: "After Dark Lounge",
      category: "Living Room",
      image: "assets/images/portfolio-living-3.svg",
      concept: "A bold modern lounge built around a sculptural ring pendant, with chocolate walls and gold inlay for a refined nightlife atmosphere.",
      materials: "Lacquered MDF, brushed gold trim, mohair, smoked glass",
      palette: ["#3a2f24", "#d4a35a", "#c39167", "#88a47b"],
      before: "An underused formal living space.",
      after: "A dramatic, low-lit lounge for entertaining.",
    },
    "p-4": {
      title: "Linden Park Suite",
      category: "Bedroom",
      image: "assets/images/portfolio-bedroom-1.svg",
      concept: "A calm neutral bedroom layered with bouclé, linen, and warm oak — designed around a single focal headboard and soft directional lighting.",
      materials: "Linen drapery, oak veneer, alpaca throw",
      palette: ["#f5ecdf", "#c39167", "#3a2f24", "#d4a35a"],
      before: "Mismatched furniture and harsh overhead lighting.",
      after: "A serene retreat with controlled, warm illumination.",
    },
    "p-5": {
      title: "Sakura Japandi Suite",
      category: "Bedroom",
      image: "assets/images/portfolio-bedroom-2.svg",
      concept: "Japandi bedroom suite combining low Japanese platform proportions with Scandinavian warmth and natural materials.",
      materials: "Ash wood, raw linen, washi paper, river stone",
      palette: ["#ecdfc6", "#b89878", "#3a2f24", "#88a47b"],
      before: "Visually heavy traditional bedroom set.",
      after: "Grounded, breathable space with floor-level proportions.",
    },
    "p-6": {
      title: "Goldcrest Master Suite",
      category: "Bedroom",
      image: "assets/images/portfolio-bedroom-3.svg",
      concept: "A master suite with built-in reading nook, statement upholstered headboard, and a warm gold-accent palette.",
      materials: "Velvet, walnut, brass, raw silk",
      palette: ["#f4e8d3", "#c39167", "#3a2f24", "#d4a35a"],
      before: "Wasted alcove and oversized footboard.",
      after: "Built-in nook reclaims square footage and adds calm.",
    },
    "p-7": {
      title: "Marble Park Dining",
      category: "Dining",
      image: "assets/images/portfolio-dining-1.svg",
      concept: "A modern dining space with a triple-pendant arrangement and matte black chairs around a warm walnut table.",
      materials: "Walnut, matte ceramic pendants, ribbed linen seats",
      palette: ["#f0e2c6", "#a07b54", "#3a2f24", "#d4a35a"],
      before: "Generic chandelier and oversized rectangular table.",
      after: "Three-light rhythm and proportionate seating create balance.",
    },
    "p-8": {
      title: "Abbey Lane Dining",
      category: "Dining",
      image: "assets/images/portfolio-dining-2.svg",
      concept: "A luxury walnut dining room with paneled walls, a round pedestal table, and curved upholstered chairs.",
      materials: "Walnut paneling, marble inlay, raw silk upholstery",
      palette: ["#e9d6b6", "#7c5b3a", "#c39167", "#fffaf2"],
      before: "Plain drywall and disconnected furniture.",
      after: "Architectural paneling forms a curated dining gallery.",
    },
    "p-9": {
      title: "Open Kitchen Dining",
      category: "Dining",
      image: "assets/images/portfolio-dining-3.svg",
      concept: "An open-plan dining nook anchored by a granite island and twin pendants, defining zones without adding walls.",
      materials: "Granite, oak, smoked glass, rattan",
      palette: ["#ecdfc6", "#8a6a48", "#3a2f24", "#d4a35a"],
      before: "Single oversized space without zones.",
      after: "Lighting and a tonal rug visually separate cook and dine areas.",
    },
    "p-10": {
      title: "Mosaic Creative Office",
      category: "Office",
      image: "assets/images/portfolio-office-1.svg",
      concept: "A modern home office combining open shelving, sage and gold accents, and ergonomic seating for full-day comfort.",
      materials: "White oak, brass, recycled wool felt",
      palette: ["#f4e8d3", "#a07b54", "#88a47b", "#d4a35a"],
      before: "Cluttered shelves and unsupportive seating.",
      after: "Calm display strategy and posture-supportive layout.",
    },
    "p-11": {
      title: "Studio Cobalt Office",
      category: "Office",
      image: "assets/images/portfolio-office-2.svg",
      concept: "A compact creative office with a two-tone wall, a sculptural reading lamp, and a quiet gallery wall for inspiration.",
      materials: "Lime wash paint, walnut, linen, raw brass",
      palette: ["#ecdfc6", "#c39167", "#3a2f24", "#dfd1b3"],
      before: "Single-tone empty wall with no focal point.",
      after: "Two-tone palette anchors the desk and adds depth.",
    },
    "p-12": {
      title: "Cypress Hill Villa",
      category: "Villa",
      image: "assets/images/portfolio-villa-1.svg",
      concept: "Mediterranean villa exterior styling and entry hall, with stucco, cypress greenery, and soft terracotta accents.",
      materials: "Hand-troweled stucco, terracotta, oak, wrought iron",
      palette: ["#dfe9ef", "#88a47b", "#7c5b3a", "#fffaf2"],
      before: "Bare front yard with no curb appeal.",
      after: "Sculpted greenery and a clear pathway frame the entry.",
    },
    "p-13": {
      title: "Coastline Modern Villa",
      category: "Villa",
      image: "assets/images/portfolio-villa-2.svg",
      concept: "A modern villa great room with floor-to-ceiling glazing, a sectional sofa, and a tonal palette tied to the landscape.",
      materials: "Polished concrete, oak, bouclé, brushed steel",
      palette: ["#f5ecdf", "#a07b54", "#d9c2a5", "#88a47b"],
      before: "Flat curtain wall with no styling layers.",
      after: "Sculptural furniture and accents bring scale and warmth.",
    },
    "p-14": {
      title: "Highline Loft",
      category: "Apartment",
      image: "assets/images/portfolio-apartment-1.svg",
      concept: "A city apartment loft balancing exposed brick warmth with a clean leather sofa and a layered city view.",
      materials: "Brick, leather, blackened steel, oak",
      palette: ["#efe2ca", "#c39167", "#3a2f24", "#dfe9ef"],
      before: "Empty industrial shell with no zoning.",
      after: "Soft leather lounge anchors the open plan.",
    },
    "p-15": {
      title: "Marlow Studio Apartment",
      category: "Apartment",
      image: "assets/images/portfolio-apartment-2.svg",
      concept: "A compact studio apartment that uses a single tone and a movable kitchen island to keep the plan flexible.",
      materials: "Painted MDF, oak veneer, terrazzo, soft cotton",
      palette: ["#f5ecdf", "#b89878", "#3a2f24", "#88a47b"],
      before: "Cramped studio with overlapping zones.",
      after: "A flexible layout doubles the perceived space.",
    },
  };

  function initPortfolio() {
    const grid = qs("[data-portfolio-grid]");
    const filters = qsa("[data-filter]");
    const modal = qs("[data-modal]");
    if (!grid && !modal) return;

    if (grid && filters.length) {
      filters.forEach((btn) => {
        btn.addEventListener("click", () => {
          filters.forEach((b) => b.classList.remove("is-active"));
          btn.classList.add("is-active");
          const filter = btn.dataset.filter;
          qsa(".project", grid).forEach((card) => {
            const matches = filter === "all" || card.dataset.category === filter;
            card.hidden = !matches;
          });
        });
      });
    }

    if (!modal) return;
    const dialog = qs(".modal-dialog", modal);
    const closeBtn = qs(".modal-close", modal);
    const imgEl = qs("[data-modal-image]", modal);
    const titleEl = qs("[data-modal-title]", modal);
    const catEl = qs("[data-modal-category]", modal);
    const conceptEl = qs("[data-modal-concept]", modal);
    const materialsEl = qs("[data-modal-materials]", modal);
    const beforeEl = qs("[data-modal-before]", modal);
    const afterEl = qs("[data-modal-after]", modal);
    const paletteEl = qs("[data-modal-palette]", modal);

    let lastFocused = null;

    function openModal(id) {
      const data = projectData[id];
      if (!data) return;
      lastFocused = document.activeElement;
      titleEl.textContent = data.title;
      catEl.textContent = data.category;
      conceptEl.textContent = data.concept;
      materialsEl.textContent = data.materials;
      beforeEl.textContent = data.before;
      afterEl.textContent = data.after;
      imgEl.src = data.image;
      imgEl.alt = data.title + " project visual";
      paletteEl.innerHTML = "";
      data.palette.forEach((color) => {
        const swatch = document.createElement("span");
        swatch.style.background = color;
        swatch.title = color;
        paletteEl.appendChild(swatch);
      });
      modal.setAttribute("aria-hidden", "false");
      document.body.style.overflow = "hidden";
      requestAnimationFrame(() => {
        if (closeBtn) closeBtn.focus();
      });
    }

    function closeModal() {
      modal.setAttribute("aria-hidden", "true");
      document.body.style.overflow = "";
      if (lastFocused && typeof lastFocused.focus === "function") {
        lastFocused.focus();
      }
    }

    qsa("[data-project]").forEach((card) => {
      card.addEventListener("click", () => openModal(card.dataset.project));
      card.addEventListener("keydown", (e) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          openModal(card.dataset.project);
        }
      });
    });

    if (closeBtn) closeBtn.addEventListener("click", closeModal);
    qs(".modal-backdrop", modal).addEventListener("click", closeModal);
    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape" && modal.getAttribute("aria-hidden") === "false") {
        closeModal();
      }
    });
  }

  /* ---------- 4. Style quiz ---------- */
  const styleResults = {
    "modern-minimalism": {
      title: "Modern Minimalism",
      summary:
        "Quiet, considered, and crisp. Fewer pieces, better materials, and breathing room in every layout. We'll lean on stone, plaster, and natural oak with sculptural lighting.",
    },
    "contemporary-luxury": {
      title: "Contemporary Luxury",
      summary:
        "Layered, refined, and tactile. Expect mohair, brass, marble, and statement millwork — confidently elegant without feeling formal.",
    },
    "japandi-natural": {
      title: "Japandi Natural",
      summary:
        "Grounded, calm, and warm. Low proportions, raw linen, and ash wood combine Japanese craft with Scandinavian softness.",
    },
    "warm-classic": {
      title: "Warm Classic",
      summary:
        "Library warmth meets soft modernity. Walnut, jewel-tone velvets, paneled walls, and curated bookshelves for slow living.",
    },
    "bold-modern": {
      title: "Bold Modern",
      summary:
        "Confident, contrasted, and cinematic. Saturated walls, sculptural lighting, and unexpected materials. Rooms that feel composed and curated.",
    },
  };

  // Mapping from quiz answers to a style.
  const quizMap = {
    // mood
    "calm": ["japandi-natural", "modern-minimalism"],
    "cozy": ["warm-classic"],
    "luxe": ["contemporary-luxury"],
    "bold": ["bold-modern"],
    // material
    "wood": ["japandi-natural", "warm-classic"],
    "stone": ["modern-minimalism", "contemporary-luxury"],
    "velvet": ["warm-classic", "contemporary-luxury"],
    "metal": ["bold-modern"],
    // room
    "living": ["contemporary-luxury", "bold-modern"],
    "bedroom": ["japandi-natural", "warm-classic"],
    "dining": ["warm-classic", "contemporary-luxury"],
    "office": ["modern-minimalism"],
    // color
    "neutral": ["modern-minimalism", "japandi-natural"],
    "warm": ["warm-classic", "contemporary-luxury"],
    "earthy": ["japandi-natural"],
    "dark": ["bold-modern"],
  };

  function initQuiz() {
    const form = qs("[data-quiz]");
    if (!form) return;
    const result = qs("[data-quiz-result]");
    const titleEl = qs("[data-quiz-title]");
    const textEl = qs("[data-quiz-text]");

    form.addEventListener("submit", (e) => {
      e.preventDefault();
      const data = new FormData(form);
      const tally = {};
      ["mood", "material", "room", "color"].forEach((field) => {
        const value = data.get(field);
        if (!value) return;
        (quizMap[value] || []).forEach((style) => {
          tally[style] = (tally[style] || 0) + 1;
        });
      });
      let winner = "modern-minimalism";
      let max = -1;
      Object.entries(tally).forEach(([style, score]) => {
        if (score > max) { max = score; winner = style; }
      });
      const out = styleResults[winner];
      titleEl.textContent = out.title;
      textEl.textContent = out.summary;
      result.classList.add("is-visible");
      result.scrollIntoView({ behavior: "smooth", block: "center" });
    });

    const reset = qs("[data-quiz-reset]");
    if (reset) {
      reset.addEventListener("click", () => {
        form.reset();
        result.classList.remove("is-visible");
      });
    }
  }

  /* ---------- 5. Form validation ---------- */
  function setError(field, message) {
    const wrapper = field.closest(".field");
    if (!wrapper) return;
    wrapper.classList.toggle("has-error", Boolean(message));
    const errorEl = qs(".error", wrapper);
    if (errorEl) errorEl.textContent = message || "";
  }

  function validateField(field) {
    const value = (field.value || "").trim();
    if (field.required && !value) {
      setError(field, "This field is required.");
      return false;
    }
    if (field.type === "email" && value) {
      const ok = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value);
      if (!ok) { setError(field, "Please enter a valid email address."); return false; }
    }
    if (field.type === "tel" && value) {
      const ok = /^[\d+()\-\s]{6,}$/.test(value);
      if (!ok) { setError(field, "Please enter a valid phone number."); return false; }
    }
    setError(field, "");
    return true;
  }

  function initContactForm() {
    const form = qs("[data-contact-form]");
    if (!form) return;
    const status = qs("[data-form-status]", form);

    qsa("input, select, textarea", form).forEach((field) => {
      field.addEventListener("blur", () => validateField(field));
      field.addEventListener("input", () => {
        const wrapper = field.closest(".field");
        if (wrapper && wrapper.classList.contains("has-error")) {
          validateField(field);
        }
      });
    });

    form.addEventListener("submit", (e) => {
      e.preventDefault();
      const fields = qsa("input, select, textarea", form).filter((f) => f.name);
      const valid = fields.map(validateField).every(Boolean);
      if (!valid) {
        status.textContent = "Please review the highlighted fields.";
        status.className = "form-status is-error";
        return;
      }
      const name = (qs("[name='name']", form) || {}).value || "there";
      status.textContent = `Thank you, ${name.split(" ")[0]}. Your consultation request has been received — our studio will reach out within one business day.`;
      status.className = "form-status is-success";
      form.reset();
      qsa(".has-error", form).forEach((el) => el.classList.remove("has-error"));
    });
  }

  function initNewsletter() {
    qsa("[data-newsletter]").forEach((form) => {
      const status = qs("[data-newsletter-status]", form);
      form.addEventListener("submit", (e) => {
        e.preventDefault();
        const email = qs("input[type='email']", form);
        const ok = email && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.value.trim());
        if (!ok) {
          if (status) status.textContent = "Please enter a valid email.";
          email && email.focus();
          return;
        }
        if (status) status.textContent = "Subscribed — watch for our quarterly mood board.";
        form.reset();
      });
    });
  }

  /* ---------- 6. Footer year ---------- */
  function initYear() {
    const el = qs("[data-year]");
    if (el) el.textContent = String(new Date().getFullYear());
  }

  /* ---------- 7. Highlight active nav link ---------- */
  function initActiveLink() {
    const path = location.pathname.split("/").pop() || "index.html";
    qsa(".nav-list a").forEach((a) => {
      const href = a.getAttribute("href");
      if (!href) return;
      if (href === path || (path === "" && href === "index.html")) {
        a.setAttribute("aria-current", "page");
      }
    });
  }

  /* ---------- Boot ---------- */
  document.addEventListener("DOMContentLoaded", function () {
    initNav();
    initActiveLink();
    initReveal();
    initPortfolio();
    initQuiz();
    initContactForm();
    initNewsletter();
    initYear();
  });
})();
