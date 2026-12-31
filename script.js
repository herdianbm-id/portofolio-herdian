/* =========================
   PORTOFOLIO HERDIAN
   Tema adaptif, filter & pencarian proyek, modal ber-focus trap, scrollspy, toast & kontak cepat
   ========================= */
(() => {
  const root = document.documentElement;
  const themeStorageKey = "portofolio-herdian-theme";
  const themeToggle = document.querySelector("#theme-toggle");
  const themeIcon = themeToggle?.querySelector(".theme-icon");
  const menuToggle = document.querySelector(".menu-toggle");
  const navLinksContainer = document.querySelector("#nav-links");
  const navLinks = [...document.querySelectorAll(".nav-links a[href^='#']")];
  const sections = [...document.querySelectorAll("main section[id]")];

  const projectGrid = document.querySelector("#project-grid");
  const projectEmpty = document.querySelector("#project-empty");
  const filterButtons = [...document.querySelectorAll(".filter-btn")];
  const searchInput = document.querySelector("#project-search");
  const searchClearBtn = document.querySelector("#project-search-clear");

  const modalBackdrop = document.querySelector("#project-modal");
  const modalClose = document.querySelector("#modal-close");
  const modalDismiss = document.querySelector("#modal-dismiss");
  const modalLabel = document.querySelector("#modal-label");
  const modalTitle = document.querySelector("#modal-title");
  const modalPeriod = document.querySelector("#modal-period");
  const modalDetail = document.querySelector("#modal-detail");
  const modalTags = document.querySelector("#modal-tags");
  const modalLink = document.querySelector("#modal-link");

  const backToTop = document.querySelector("#back-to-top");
  const toast = document.querySelector("#toast");
  const yearEl = document.querySelector("#year");

  const quickContactForm = document.querySelector("#quick-contact-form");
  const senderNameInput = document.querySelector("#sender-name");
  const senderEmailInput = document.querySelector("#sender-email");
  const senderMessageInput = document.querySelector("#sender-message");
  const sendWaBtn = document.querySelector("#send-wa-btn");
  const copyEmailBtn = document.querySelector("#copy-email-btn");
  const emailLink = document.querySelector("#email-link");

  const recipientEmail = emailLink?.dataset.email || "herdian.b.mulyana@gmail.com";
  const whatsappNumber = "6283874533944";

  let activeFilter = "all";
  let lastFocusedElement = null;
  let toastTimer = null;

  function showToast(message) {
    if (!toast) return;
    toast.textContent = message;
    toast.classList.add("show");
    window.clearTimeout(toastTimer);
    toastTimer = window.setTimeout(() => {
      toast.classList.remove("show");
    }, 2800);
  }

  function applyTheme(theme) {
    const isDark = theme === "dark";
    if (isDark) {
      root.setAttribute("data-theme", "dark");
    } else {
      root.removeAttribute("data-theme");
    }
    if (themeIcon) themeIcon.textContent = isDark ? "☀️" : "🌙";
    if (themeToggle) {
      themeToggle.setAttribute("aria-label", isDark ? "Aktifkan mode terang" : "Aktifkan mode gelap");
    }
  }

  function initTheme() {
    let savedTheme = null;
    try {
      savedTheme = localStorage.getItem(themeStorageKey);
    } catch {
      savedTheme = null;
    }
    if (savedTheme === "dark" || savedTheme === "light") {
      applyTheme(savedTheme);
    } else {
      const prefersDark = window.matchMedia?.("(prefers-color-scheme: dark)").matches;
      applyTheme(prefersDark ? "dark" : "light");
    }

    themeToggle?.addEventListener("click", () => {
      const nextTheme = root.getAttribute("data-theme") === "dark" ? "light" : "dark";
      applyTheme(nextTheme);
      try {
        localStorage.setItem(themeStorageKey, nextTheme);
      } catch {
        // Abaikan jika penyimpanan browser dibatasi
      }
      showToast(nextTheme === "dark" ? "Mode gelap aktif." : "Mode terang aktif.");
    });
  }

  function setMenuState(isOpen) {
    if (!menuToggle || !navLinksContainer) return;
    menuToggle.setAttribute("aria-expanded", String(isOpen));
    menuToggle.setAttribute("aria-label", isOpen ? "Tutup menu navigasi" : "Buka menu navigasi");
    navLinksContainer.classList.toggle("open", isOpen);
  }

  function initNavigation() {
    menuToggle?.addEventListener("click", () => {
      const expanded = menuToggle.getAttribute("aria-expanded") === "true";
      setMenuState(!expanded);
    });

    navLinks.forEach((link) => {
      link.addEventListener("click", () => {
        setMenuState(false);
      });
    });

    document.addEventListener("click", (event) => {
      if (!navLinksContainer?.classList.contains("open")) return;
      const target = event.target;
      if (target instanceof Element && !navLinksContainer.contains(target) && !menuToggle?.contains(target)) {
        setMenuState(false);
      }
    });
  }

  function isSafeUrl(url) {
    if (!url || typeof url !== "string") return false;
    const trimmed = url.trim();
    if (!trimmed || trimmed === "#") return false;
    if (/^(https?:\/\/|\/|\.\/|\.\.\/)/i.test(trimmed)) return true;
    try {
      const parsed = new URL(trimmed, window.location.origin);
      return parsed.protocol === "https:" || parsed.protocol === "http:";
    } catch {
      return false;
    }
  }

  function createProjectCard(item) {
    const article = document.createElement("article");
    const isPlaceholder = Boolean(item.placeholder) || item.category === "segera";
    article.className = `project-card${isPlaceholder ? " project-placeholder" : ""}`;

    const category = String(item.category || "teknis");
    const title = String(item.title || "Proyek");
    const period = String(item.period || "");
    const label = String(item.label || "PROYEK");
    const detail = String(item.detail || item.summary || "");
    const summary = String(item.summary || detail);
    const tags = Array.isArray(item.tags) ? item.tags.map((t) => String(t).trim()).filter(Boolean) : [];
    const safeLink = isSafeUrl(item.link) ? String(item.link).trim() : "";

    article.dataset.category = category;
    article.dataset.title = title;
    article.dataset.period = period;
    article.dataset.label = label;
    article.dataset.detail = detail;
    article.dataset.tags = tags.join(",");
    article.dataset.link = safeLink;
    article.dataset.linkText = String(item.linkText || "Buka Lampiran ↗");

    const top = document.createElement("div");
    top.className = "project-top";
    const icon = document.createElement("span");
    icon.className = "project-icon";
    icon.textContent = String(item.icon || "◈");
    top.append(icon);

    if (isPlaceholder || item.badge) {
      const badge = document.createElement("span");
      badge.className = "badge-soon";
      badge.textContent = String(item.badge || "SEGERA HADIR");
      top.append(badge);
    } else if (period) {
      const periodSpan = document.createElement("span");
      periodSpan.textContent = period;
      top.append(periodSpan);
    }

    const heading = document.createElement("h3");
    heading.textContent = title;

    const desc = document.createElement("p");
    desc.textContent = summary;

    const pills = document.createElement("div");
    pills.className = "skill-pills";
    tags.forEach((tag) => {
      const pill = document.createElement("span");
      pill.textContent = tag;
      pills.append(pill);
    });

    const footer = document.createElement("div");
    footer.className = "project-footer";
    const footerLabel = document.createElement("span");
    footerLabel.textContent = label;

    const detailBtn = document.createElement("button");
    detailBtn.className = "project-detail-btn";
    detailBtn.type = "button";
    detailBtn.textContent = String(item.buttonText || (isPlaceholder ? "Pratinjau ↗" : "Lihat Detail ↗"));

    footer.append(footerLabel, detailBtn);
    article.append(top, heading, desc, pills, footer);
    return article;
  }

  function applyProjectFilters() {
    if (!projectGrid) return;
    const cards = [...projectGrid.querySelectorAll(".project-card")];
    const query = (searchInput?.value || "").trim().toLowerCase();
    if (searchClearBtn) searchClearBtn.hidden = query.length === 0;

    let visibleCount = 0;
    cards.forEach((card) => {
      const category = (card.dataset.category || "").toLowerCase();
      const haystack = [
        card.dataset.title,
        card.dataset.period,
        card.dataset.label,
        card.dataset.detail,
        card.dataset.tags,
        card.textContent,
      ]
        .join(" ")
        .toLowerCase();

      const matchesCategory = activeFilter === "all" || category === activeFilter;
      const matchesQuery = !query || haystack.includes(query);
      const isVisible = matchesCategory && matchesQuery;

      card.classList.toggle("hidden", !isVisible);
      if (isVisible) visibleCount += 1;
    });

    if (projectEmpty) {
      projectEmpty.hidden = visibleCount > 0;
      projectEmpty.textContent = query
        ? `Tidak ada proyek yang cocok dengan "${searchInput.value.trim()}".`
        : "Tidak ada proyek pada kategori ini.";
    }
  }

  async function loadProjects() {
    if (!projectGrid) return;
    if (window.location.protocol === "file:") {
      applyProjectFilters();
      return;
    }

    try {
      const response = await fetch("projects.json", { cache: "no-store" });
      if (!response.ok) throw new Error(`HTTP ${response.status}`);
      const data = await response.json();
      if (!Array.isArray(data) || data.length === 0) {
        applyProjectFilters();
        return;
      }

      const fragment = document.createDocumentFragment();
      data.forEach((item) => {
        if (item && typeof item === "object") {
          fragment.append(createProjectCard(item));
        }
      });
      projectGrid.replaceChildren(fragment);
    } catch {
      // Pertahankan kartu fallback bawaan di index.html
    }
    applyProjectFilters();
  }

  function getFocusableModalElements() {
    if (!modalBackdrop) return [];
    return [...modalBackdrop.querySelectorAll("a[href]:not([hidden]), button:not([disabled]):not([hidden])")].filter(
      (el) => el.offsetParent !== null,
    );
  }

  function openProjectModal(card, triggerEl) {
    if (!modalBackdrop || !card) return;
    lastFocusedElement = triggerEl instanceof HTMLElement ? triggerEl : document.activeElement;

    const title = card.dataset.title || card.querySelector("h3")?.textContent || "Detail Proyek";
    const period = card.dataset.period || "";
    const label = card.dataset.label || "PROYEK";
    const detail = card.dataset.detail || card.querySelector("p")?.textContent || "";
    const rawTags = card.dataset.tags || [...card.querySelectorAll(".skill-pills span")].map((s) => s.textContent).join(",");
    const tags = rawTags.split(",").map((t) => t.trim()).filter(Boolean);
    const link = card.dataset.link || "";
    const linkText = card.dataset.linkText || "Buka Lampiran ↗";

    if (modalLabel) modalLabel.textContent = label;
    if (modalTitle) modalTitle.textContent = title;
    if (modalPeriod) modalPeriod.textContent = period;
    if (modalDetail) modalDetail.textContent = detail;

    if (modalTags) {
      const tagFragment = document.createDocumentFragment();
      tags.forEach((tag) => {
        const span = document.createElement("span");
        span.textContent = tag;
        tagFragment.append(span);
      });
      modalTags.replaceChildren(tagFragment);
    }

    if (modalLink) {
      if (isSafeUrl(link)) {
        modalLink.href = link;
        modalLink.textContent = linkText;
        modalLink.hidden = false;
      } else {
        modalLink.removeAttribute("href");
        modalLink.hidden = true;
      }
    }

    modalBackdrop.classList.add("open");
    modalBackdrop.setAttribute("aria-hidden", "false");
    modalClose?.focus();
  }

  function closeProjectModal() {
    if (!modalBackdrop || !modalBackdrop.classList.contains("open")) return;
    modalBackdrop.classList.remove("open");
    modalBackdrop.setAttribute("aria-hidden", "true");
    if (lastFocusedElement && document.contains(lastFocusedElement)) {
      lastFocusedElement.focus();
    }
    lastFocusedElement = null;
  }

  function initProjectsAndModal() {
    filterButtons.forEach((btn) => {
      btn.addEventListener("click", () => {
        activeFilter = btn.dataset.filter || "all";
        filterButtons.forEach((b) => b.classList.toggle("active", b === btn));
        applyProjectFilters();
      });
    });

    searchInput?.addEventListener("input", applyProjectFilters);
    searchClearBtn?.addEventListener("click", () => {
      if (!searchInput) return;
      searchInput.value = "";
      applyProjectFilters();
      searchInput.focus();
    });

    projectGrid?.addEventListener("click", (event) => {
      const target = event.target;
      if (!(target instanceof Element)) return;
      const btn = target.closest(".project-detail-btn");
      if (!btn) return;
      const card = btn.closest(".project-card");
      if (card) openProjectModal(card, btn);
    });

    modalClose?.addEventListener("click", closeProjectModal);
    modalDismiss?.addEventListener("click", closeProjectModal);
    modalBackdrop?.addEventListener("click", (event) => {
      if (event.target === modalBackdrop) closeProjectModal();
    });

    document.addEventListener("keydown", (event) => {
      if (!modalBackdrop?.classList.contains("open")) return;
      if (event.key === "Escape") {
        event.preventDefault();
        closeProjectModal();
        return;
      }
      if (event.key === "Tab") {
        const focusables = getFocusableModalElements();
        if (focusables.length === 0) return;
        const first = focusables[0];
        const last = focusables[focusables.length - 1];
        if (event.shiftKey && document.activeElement === first) {
          event.preventDefault();
          last.focus();
        } else if (!event.shiftKey && document.activeElement === last) {
          event.preventDefault();
          first.focus();
        }
      }
    });
  }

  function initRevealAndScrollspy() {
    const revealElements = [...document.querySelectorAll(".reveal")];
    const prefersReduced = window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;

    if (prefersReduced || !("IntersectionObserver" in window)) {
      revealElements.forEach((el) => el.classList.add("visible"));
    } else {
      const revealObserver = new IntersectionObserver(
        (entries, observer) => {
          entries.forEach((entry) => {
            if (!entry.isIntersecting) return;
            entry.target.classList.add("visible");
            observer.unobserve(entry.target);
          });
        },
        { threshold: 0.12, rootMargin: "0px 0px -24px 0px" },
      );
      revealElements.forEach((el) => revealObserver.observe(el));
    }

    const syncScrollUI = () => {
      const scrollY = window.scrollY;
      backToTop?.classList.toggle("show", scrollY > 420);

      let activeId = sections[0]?.id || "";
      for (const section of sections) {
        const rect = section.getBoundingClientRect();
        if (rect.top <= 160) {
          activeId = section.id;
        }
      }
      navLinks.forEach((link) => {
        const href = link.getAttribute("href") || "";
        link.classList.toggle("active", href === `#${activeId}`);
      });
    };

    window.addEventListener("scroll", syncScrollUI, { passive: true });
    syncScrollUI();

    backToTop?.addEventListener("click", () => {
      window.scrollTo({ top: 0, behavior: prefersReduced ? "auto" : "smooth" });
    });
  }

  function initContactActions() {
    const getFormValues = () => {
      const honeypot = quickContactForm?.querySelector('input[name="website"]');
      if (honeypot instanceof HTMLInputElement && honeypot.value.trim()) {
        return null;
      }
      const name = (senderNameInput?.value || "").trim();
      const email = (senderEmailInput?.value || "").trim();
      const message = (senderMessageInput?.value || "").trim();
      return { name, email, message };
    };

    quickContactForm?.addEventListener("submit", (event) => {
      event.preventDefault();
      const values = getFormValues();
      if (!values) return;

      if (!values.name || !values.email || !values.message) {
        showToast("Lengkapi nama, email, dan pesan terlebih dahulu.");
        return;
      }

      const subject = encodeURIComponent(`Portofolio — ${values.name}`);
      const body = encodeURIComponent(
        `Nama/Perusahaan: ${values.name}\nEmail: ${values.email}\n\nPesan:\n${values.message}`,
      );
      const gmailUrl = `https://mail.google.com/mail/?view=cm&fs=1&to=${encodeURIComponent(recipientEmail)}&su=${subject}&body=${body}`;
      window.open(gmailUrl, "_blank", "noopener,noreferrer");
      showToast("Draf Gmail dibuka di tab baru.");
    });

    sendWaBtn?.addEventListener("click", () => {
      const values = getFormValues();
      if (!values) return;

      const text = values.message
        ? `Halo Herdian, saya ${values.name || "pengunjung"} (${values.email || "-"}). ${values.message}`
        : "Halo Herdian, saya tertarik dengan portofolio Anda.";
      const waUrl = `https://wa.me/${whatsappNumber}?text=${encodeURIComponent(text)}`;
      window.open(waUrl, "_blank", "noopener,noreferrer");
      showToast("Draf WhatsApp dibuka di tab baru.");
    });

    copyEmailBtn?.addEventListener("click", async () => {
      try {
        await navigator.clipboard.writeText(recipientEmail);
        showToast("Alamat email berhasil disalin.");
      } catch {
        showToast(`Email: ${recipientEmail}`);
      }
    });
  }

  if (yearEl) yearEl.textContent = String(new Date().getFullYear());

  initTheme();
  initNavigation();
  initProjectsAndModal();
  initRevealAndScrollspy();
  initContactActions();
  loadProjects();
})();