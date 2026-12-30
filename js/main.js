(() => {
  const { profile, leetcode, skills, optionalSkills, cases } = window.SITE;
  const $ = (sel, root = document) => root.querySelector(sel);
  const pad = (n) => String(n).padStart(2, "0");

  const el = (tag, attrs = {}, ...children) => {
    const node = document.createElement(tag);
    for (const [k, v] of Object.entries(attrs)) {
      if (v == null || v === false) continue;
      if (k === "class") node.className = v;
      else if (k === "text") node.textContent = v;
      else if (k.startsWith("on")) node.addEventListener(k.slice(2), v);
      else node.setAttribute(k, v);
    }
    children.flat().forEach((c) => c != null && node.append(c));
    return node;
  };

  const placeholder = (text) => el("span", { class: "placeholder", text: `[${text}]` });

  const extLink = (href, text, cls) =>
    el("a", { href, class: cls, target: "_blank", rel: "noopener noreferrer", text });

  document.documentElement.classList.add("js");

  /* ---------- Links marked with data-link ---------- */
  document.querySelectorAll("[data-link]").forEach((a) => {
    const href = profile.links[a.dataset.link];
    if (href) {
      a.href = href;
      a.target = "_blank";
      a.rel = "noopener noreferrer";
    } else {
      a.replaceWith(placeholder(`Add ${a.dataset.link} link`));
    }
  });

  /* ---------- Hero profile links ---------- */
  const heroLinks = $("#hero-links");
  [["GitHub", "github"], ["LeetCode", "leetcode"], ["LinkedIn", "linkedin"]].forEach(([label, key]) => {
    const href = profile.links[key];
    heroLinks.append(el("li", {}, href ? extLink(href, label) : placeholder(`Add ${label} link`)));
  });

  /* ---------- Case reader ---------- */
  const reader = $("#reader");
  let lastTrigger = null;

  const openCase = (id, trigger) => {
    const c = cases.find((x) => x.id === id);
    if (!c) return;
    const index = cases.indexOf(c) + 1;
    lastTrigger = trigger || document.activeElement;

    $("#reader-label").replaceChildren(el("span", { text: `Case ${pad(index)}` }), ` ${c.label}`);
    $("#reader-title").textContent = c.title;
    $("#reader-project").textContent = c.project;

    const steps = [
      ["The problem", el("p", { text: c.problem })],
      ["Approach", el("p", { text: c.approach })],
      ["Implementation", el("ul", {}, c.implementation.map((t) => el("li", { text: t })))],
      ["Result", el("p", { text: c.result })],
    ];
    $("#reader-log").replaceChildren(
      ...steps.map(([title, body], i) =>
        el("li", { class: "log-step" },
          el("p", { class: "log-index mono", text: pad(i + 1) }),
          el("div", {}, el("h3", { text: title }), body))
      )
    );

    $("#reader-stack").replaceChildren(...c.stack.map((s) => el("li", { text: s })));
    $("#reader-links").replaceChildren(
      ...[
        c.repo ? extLink(c.repo, "Repository", "btn btn-solid") : placeholder("Add repository link"),
        c.demo && extLink(c.demo, "Live demo", "btn btn-line"),
      ].filter(Boolean)
    );

    if (!reader.open) reader.showModal();
    reader.scrollTop = 0;
    history.replaceState(null, "", `#case-${c.id}`);
  };

  const closeCase = () => reader.open && reader.close();

  reader.addEventListener("close", () => {
    history.replaceState(null, "", "#cases");
    if (lastTrigger && document.contains(lastTrigger)) lastTrigger.focus();
  });
  $("#reader-close").addEventListener("click", closeCase);
  reader.addEventListener("click", (e) => {
    if (e.target === reader) closeCase();
  });

  /* ---------- Board index ---------- */
  $("#board-list").append(
    ...cases.map((c, i) =>
      el("li", {},
        el("button", { type: "button", class: "board-item", onclick: (e) => openCase(c.id, e.currentTarget) },
          el("span", { class: "board-num mono", text: pad(i + 1) }),
          el("span", { class: "board-text" },
            el("span", { class: "board-project", text: c.project }),
            el("span", { class: "board-label mono", text: c.label }))))
    )
  );

  /* ---------- Case cards ---------- */
  $("#case-grid").append(
    ...cases.map((c, i) =>
      el("article", { class: "case", id: `card-${c.id}`, "aria-labelledby": `case-title-${c.id}` },
        el("p", { class: "case-tab mono" }, el("span", { text: `Case ${pad(i + 1)}` }), ` ${c.label}`),
        el("h3", { class: "case-title", id: `case-title-${c.id}`, text: c.title }),
        el("p", { class: "case-project mono", text: c.project }),
        el("p", { class: "case-summary", text: c.summary }),
        el("ul", { class: "chips", "aria-label": "Technologies" }, c.stack.map((s) => el("li", { text: s }))),
        el("div", { class: "case-actions" },
          el("button", { type: "button", class: "btn btn-solid btn-sm", onclick: (e) => openCase(c.id, e.currentTarget) },
            "Read case", el("span", { class: "sr-only", text: `: ${c.project}` })),
          c.repo ? extLink(c.repo, "Repository", "text-link") : placeholder("Add repository link"),
          c.demo ? extLink(c.demo, "Live demo", "text-link") : null))
    )
  );

  /* ---------- Skills ---------- */
  const confirmed = optionalSkills.filter((s) => s.confirmed).map((s) => s.name);
  const skillGroups = confirmed.length ? [...skills, { group: "Also confirmed", items: confirmed }] : skills;
  $("#skills").append(
    ...skillGroups.map((g) =>
      el("div", { class: "skill-group" },
        el("h4", { class: "skill-title", text: g.group }),
        el("ul", { class: "chips" }, g.items.map((s) => el("li", { text: s }))))
    )
  );
  const pending = optionalSkills.filter((s) => !s.confirmed);
  if (pending.length) $("#pending-skills").append(...pending.map((s) => el("li", { text: s.name })));
  else $(".pending").remove();

  /* ---------- LeetCode ---------- */
  $("#lc-solved").append(leetcode.solved ?? placeholder("Add verified count"));
  $("#lc-rating").append(leetcode.contestRating ?? placeholder("Add contest rating"));

  /* ---------- Contact ---------- */
  const emailBtn = $("#email-btn");
  if (profile.email) emailBtn.href = `mailto:${profile.email}`;
  else emailBtn.replaceWith(placeholder("Add email"));

  const contactRows = [
    ["Email", profile.email ? el("a", { href: `mailto:${profile.email}`, text: profile.email }) : placeholder("Add email")],
    ...[["GitHub", "github"], ["LeetCode", "leetcode"], ["LinkedIn", "linkedin"], ["Resume", "resume"]].map(([label, key]) => {
      const href = profile.links[key];
      const text = key === "resume" ? "View resume (PDF)" : href && href.replace(/^https?:\/\/(www\.)?/, "").replace(/\/$/, "");
      return [label, href ? extLink(href, text) : placeholder(`Add ${label} link`)];
    }),
  ];
  $("#contact-list").append(
    ...contactRows.map(([label, value]) =>
      el("li", { class: "contact-row" }, el("span", { class: "contact-label mono", text: label }), value))
  );

  $("#year").textContent = new Date().getFullYear();

  /* ---------- Navigation ---------- */
  const header = $(".site-header");
  const toggle = $(".nav-toggle");
  const menu = $("#nav-menu");
  const closeMenu = () => {
    menu.classList.remove("is-open");
    toggle.setAttribute("aria-expanded", "false");
  };
  toggle.addEventListener("click", () => {
    toggle.setAttribute("aria-expanded", String(menu.classList.toggle("is-open")));
  });
  menu.addEventListener("click", (e) => e.target.closest("a") && closeMenu());
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && menu.classList.contains("is-open")) {
      closeMenu();
      toggle.focus();
    }
  });

  const onScroll = () => header.classList.toggle("is-scrolled", window.scrollY > 8);
  onScroll();
  window.addEventListener("scroll", onScroll, { passive: true });

  if ("IntersectionObserver" in window) {
    const navLinks = [...menu.querySelectorAll('a[href^="#"]')];
    const spy = new IntersectionObserver(
      (entries) =>
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          navLinks.forEach((a) => {
            if (a.getAttribute("href") === `#${entry.target.id}`) a.setAttribute("aria-current", "true");
            else a.removeAttribute("aria-current");
          });
        }),
      { rootMargin: "-45% 0px -50% 0px" }
    );
    navLinks.forEach((a) => {
      const target = document.querySelector(a.getAttribute("href"));
      if (target) spy.observe(target);
    });

    const reveal = new IntersectionObserver(
      (entries, obs) =>
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-visible");
            obs.unobserve(entry.target);
          }
        }),
      { threshold: 0.1 }
    );
    document.querySelectorAll(".section-head, .case, .about-grid > *, .activity-card, .contact-grid > *").forEach((n) => {
      n.classList.add("reveal");
      reveal.observe(n);
    });
  }

  /* ---------- Deep link: #case-<id> ---------- */
  const fromHash = location.hash.match(/^#case-(.+)$/);
  if (fromHash) {
    const card = document.getElementById(`card-${fromHash[1]}`);
    if (card) card.scrollIntoView();
    openCase(fromHash[1], card && card.querySelector("button"));
  }
})();
