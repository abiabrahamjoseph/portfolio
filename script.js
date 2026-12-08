const root = document.documentElement;
const navbar = document.getElementById("navbar");
const navToggle = document.getElementById("nav-toggle");
const navLinksContainer = document.getElementById("nav-links");
const navLinks = document.querySelectorAll(".nav-link");
const scrollProgress = document.getElementById("scrollProgress");
const typewriterEl = document.getElementById("typewriter");
const avatarEl = document.getElementById("hero-avatar");
const themeToggle = document.getElementById("themeToggle");
const cursorRing = document.getElementById("cursorRing");
const toastEl = document.getElementById("toast");

const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
const hasFinePointer = window.matchMedia("(pointer: fine)").matches;

function showToast(message) {
  if (!toastEl) return;
  toastEl.textContent = message;
  toastEl.classList.add("show");
  clearTimeout(showToast.timer);
  showToast.timer = setTimeout(() => {
    toastEl.classList.remove("show");
  }, 2400);
}

// Fallback inline SVG avatar if remote image cannot be loaded
if (avatarEl) {
  avatarEl.addEventListener("error", () => {
    const svg = encodeURIComponent(
      `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 200">
        <defs>
          <linearGradient id="g" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stop-color="#6366f1"/>
            <stop offset="100%" stop-color="#0ea5e9"/>
          </linearGradient>
        </defs>
        <rect width="200" height="200" fill="url(#g)"/>
        <text x="50%" y="54%" dominant-baseline="middle" text-anchor="middle" fill="#ffffff" font-family="sans-serif" font-size="64" font-weight="700">AAJ</text>
      </svg>`
    );
    avatarEl.src = `data:image/svg+xml;utf8,${svg}`;
  });
}

// Theme toggle (light / dark)
function applyTheme(theme) {
  if (theme === "dark") {
    root.setAttribute("data-theme", "dark");
  } else {
    root.removeAttribute("data-theme");
  }
  localStorage.setItem("portfolio-theme", theme);
}

const savedTheme = localStorage.getItem("portfolio-theme");
if (savedTheme === "dark") {
  applyTheme("dark");
}

if (themeToggle) {
  themeToggle.addEventListener("click", () => {
    const isDark = root.getAttribute("data-theme") === "dark";
    const next = isDark ? "light" : "dark";
    applyTheme(next);
    showToast(`Switched to ${next} theme`);
  });
}

// Mobile navigation toggle
if (navToggle && navLinksContainer) {
  function closeMobileMenu() {
    navToggle.setAttribute("aria-expanded", "false");
    navLinksContainer.classList.remove("open");
  }

  navToggle.addEventListener("click", () => {
    const expanded = navToggle.getAttribute("aria-expanded") === "true";
    navToggle.setAttribute("aria-expanded", String(!expanded));
    navLinksContainer.classList.toggle("open", !expanded);
  });

  navLinks.forEach((link) => {
    link.addEventListener("click", closeMobileMenu);
  });

  document.addEventListener("click", (event) => {
    if (navbar && !navbar.contains(event.target)) {
      closeMobileMenu();
    }
  });

  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape") {
      closeMobileMenu();
    }
  });
}

// Scroll progress, navbar hide/show, and active section tracking
let lastScrollY = window.scrollY;
const sections = Array.from(document.querySelectorAll("main section[id]"));

window.addEventListener("scroll", () => {
  const currentY = window.scrollY;
  const maxScroll = document.documentElement.scrollHeight - window.innerHeight;
  if (scrollProgress && maxScroll > 0) {
    scrollProgress.style.width = `${Math.min(100, (currentY / maxScroll) * 100)}%`;
  }

  if (navbar) {
    navbar.classList.toggle("scrolled", currentY > 24);
    const shouldHide = currentY > lastScrollY && currentY > 140;
    navbar.classList.toggle("nav-hidden", shouldHide);
  }
  lastScrollY = currentY;

  const marker = currentY + 140;
  for (const section of sections) {
    const top = section.offsetTop;
    const bottom = top + section.offsetHeight;
    if (marker >= top && marker < bottom) {
      navLinks.forEach((link) => {
        link.classList.toggle("active", link.getAttribute("href") === `#${section.id}`);
      });
      break;
    }
  }
});

// Typewriter cycling effect
const roles = [
  "Technical Support Specialist",
  "Information Security Specialist",
  "Systems Administrator",
  "Information Technology Analyst",
  "Network Administrator",
  "Cybersecurity Analyst",
];

if (typewriterEl && !prefersReducedMotion) {
  let roleIndex = 0;
  let charIndex = roles[0].length;
  let isDeleting = true;

  function stepTypewriter() {
    const currentRole = roles[roleIndex];
    if (isDeleting) {
      charIndex -= 1;
      typewriterEl.textContent = currentRole.slice(0, charIndex);
      if (charIndex === 0) {
        isDeleting = false;
        roleIndex = (roleIndex + 1) % roles.length;
        setTimeout(stepTypewriter, 320);
        return;
      }
      setTimeout(stepTypewriter, 38);
    } else {
      charIndex += 1;
      typewriterEl.textContent = currentRole.slice(0, charIndex);
      if (charIndex === currentRole.length) {
        isDeleting = true;
        setTimeout(stepTypewriter, 1800);
        return;
      }
      setTimeout(stepTypewriter, 70);
    }
  }

  setTimeout(stepTypewriter, 1800);
}

// Numeric count-up helper
function animateCount(el, target, suffix = "", duration = 900) {
  if (prefersReducedMotion) {
    el.textContent = `${target}${suffix}`;
    return;
  }
  const start = performance.now();
  function tick(now) {
    const progress = Math.min(1, (now - start) / duration);
    const eased = 1 - Math.pow(1 - progress, 3);
    el.textContent = `${Math.round(target * eased)}${suffix}`;
    if (progress < 1) {
      requestAnimationFrame(tick);
    }
  }
  requestAnimationFrame(tick);
}

// Scroll reveal + mastery bar + stat counter animations
const revealObserver = new IntersectionObserver(
  (entries) => {
    entries.forEach((entry) => {
      if (!entry.isIntersecting) return;
      const el = entry.target;
      const delay = Number(el.dataset.delay || 0);
      if (delay > 0 && !prefersReducedMotion) {
        el.style.transitionDelay = `${delay}ms`;
      }
      el.classList.add("visible");

      const bar = el.querySelector(".mastery-bar");
      if (bar && bar.dataset.width) {
        bar.style.width = bar.dataset.width;
      }

      const pct = el.querySelector(".mastery-pct");
      if (pct && pct.dataset.target) {
        animateCount(pct, Number(pct.dataset.target), "%", 1000);
      }

      const statVal = el.querySelector(".stat-value[data-count]");
      if (statVal) {
        animateCount(statVal, Number(statVal.dataset.count), statVal.dataset.suffix || "", 950);
      }

      revealObserver.unobserve(el);
    });
  },
  { threshold: 0.08, rootMargin: "0px 0px -24px 0px" }
);

document.querySelectorAll(".reveal-on-scroll").forEach((el) => revealObserver.observe(el));

function triggerPop(el) {
  if (!el || prefersReducedMotion) return;
  el.classList.remove("is-popping");
  void el.offsetWidth;
  el.classList.add("is-popping");
}

function createTapRipple(target, clientX, clientY) {
  if (!target || prefersReducedMotion) return;
  const rect = target.getBoundingClientRect();
  const size = Math.max(rect.width, rect.height) * 0.65;
  const ripple = document.createElement("span");
  ripple.className = "tap-ripple";
  ripple.style.width = `${size}px`;
  ripple.style.height = `${size}px`;
  ripple.style.left = `${(clientX ? clientX - rect.left : rect.width / 2) - size / 2}px`;
  ripple.style.top = `${(clientY ? clientY - rect.top : rect.height / 2) - size / 2}px`;
  target.appendChild(ripple);
  ripple.addEventListener("animationend", () => ripple.remove());
}

// Button & pill tap ripples
document.querySelectorAll(".btn, .filter-pill, .copy-btn").forEach((el) => {
  el.addEventListener("pointerdown", (event) => {
    createTapRipple(el, event.clientX, event.clientY);
  });
});

// Card spotlight tracking (mouse + touch) & stronger 3D tilt
function updateCardSpotlight(card, clientX, clientY) {
  const rect = card.getBoundingClientRect();
  card.style.setProperty("--spot-x", `${clientX - rect.left}px`);
  card.style.setProperty("--spot-y", `${clientY - rect.top}px`);
}

document.querySelectorAll(".glass-card").forEach((card) => {
  card.addEventListener("mousemove", (event) => {
    updateCardSpotlight(card, event.clientX, event.clientY);
  });
  card.addEventListener(
    "touchstart",
    (event) => {
      if (!event.touches[0]) return;
      card.classList.add("spot-active");
      updateCardSpotlight(card, event.touches[0].clientX, event.touches[0].clientY);
    },
    { passive: true }
  );
  card.addEventListener(
    "touchend",
    () => {
      setTimeout(() => card.classList.remove("spot-active"), 260);
    },
    { passive: true }
  );
});

if (hasFinePointer && !prefersReducedMotion) {
  document.querySelectorAll("[data-tilt]").forEach((card) => {
    card.addEventListener("mousemove", (event) => {
      const rect = card.getBoundingClientRect();
      const x = (event.clientX - rect.left) / rect.width - 0.5;
      const y = (event.clientY - rect.top) / rect.height - 0.5;
      const rotateX = (-y * 11).toFixed(2);
      const rotateY = (x * 11).toFixed(2);
      card.style.transform = `perspective(700px) rotateX(${rotateX}deg) rotateY(${rotateY}deg) translateY(-6px)`;
    });

    card.addEventListener("mouseleave", () => {
      card.style.transform = "";
    });
  });

  // Custom smooth cursor ring
  if (cursorRing) {
    let mouseX = 0;
    let mouseY = 0;
    let ringX = 0;
    let ringY = 0;

    window.addEventListener("mousemove", (event) => {
      mouseX = event.clientX;
      mouseY = event.clientY;
      cursorRing.classList.add("active");
    });

    window.addEventListener("mouseleave", () => {
      cursorRing.classList.remove("active");
    });

    const interactiveSelector = "a, button, input, .timeline-item, .tag-list span, .stat-card, .mastery-card";
    document.addEventListener("mouseover", (event) => {
      if (event.target.closest(interactiveSelector)) {
        cursorRing.classList.add("hovering");
      }
    });
    document.addEventListener("mouseout", (event) => {
      if (event.target.closest(interactiveSelector)) {
        cursorRing.classList.remove("hovering");
      }
    });

    function followCursor() {
      ringX += (mouseX - ringX) * 0.22;
      ringY += (mouseY - ringY) * 0.22;
      cursorRing.style.left = `${ringX}px`;
      cursorRing.style.top = `${ringY}px`;
      requestAnimationFrame(followCursor);
    }
    requestAnimationFrame(followCursor);
  }
}

// Interactive stat cards: tap/click to replay count-up
document.querySelectorAll(".stat-card").forEach((card) => {
  card.addEventListener("click", () => {
    triggerPop(card);
    const statVal = card.querySelector(".stat-value[data-count]");
    if (statVal) {
      animateCount(statVal, Number(statVal.dataset.count), statVal.dataset.suffix || "", 700);
    }
  });
});

// Interactive mastery cards: tap/click to replay progress bar & percentage
document.querySelectorAll(".mastery-card").forEach((card) => {
  card.addEventListener("click", () => {
    triggerPop(card);
    const bar = card.querySelector(".mastery-bar");
    const pct = card.querySelector(".mastery-pct");
    if (bar && bar.dataset.width) {
      bar.style.transition = "none";
      bar.style.width = "0%";
      void bar.offsetWidth;
      bar.style.transition = "";
      bar.style.width = bar.dataset.width;
    }
    if (pct && pct.dataset.target) {
      animateCount(pct, Number(pct.dataset.target), "%", 850);
    }
  });
});

// Interactive skill tags: tap/click to toggle glow highlight
document.querySelectorAll(".tag-list span").forEach((tag) => {
  tag.setAttribute("tabindex", "0");
  tag.setAttribute("role", "button");
  function toggleTag() {
    const selected = tag.classList.toggle("tag-selected");
    if (selected) {
      showToast(`Skill highlighted: ${tag.textContent}`);
    }
  }
  tag.addEventListener("click", toggleTag);
  tag.addEventListener("keydown", (event) => {
    if (event.key === "Enter" || event.key === " ") {
      event.preventDefault();
      toggleTag();
    }
  });
});

// Expertise category filter & live skill search
const filterButtons = document.querySelectorAll(".filter-pill");
const skillCards = document.querySelectorAll(".skill-card");
const skillSearch = document.getElementById("skillSearch");
const emptySearchMsg = document.getElementById("emptySearchMsg");
let activeGroup = "all";

function updateSkillFilter() {
  const query = (skillSearch ? skillSearch.value : "").trim().toLowerCase();
  let visibleCount = 0;

  skillCards.forEach((card) => {
    const groupMatch = activeGroup === "all" || card.dataset.group === activeGroup;
    const tags = Array.from(card.querySelectorAll(".tag-list span"));
    const title = (card.querySelector("h3")?.textContent || "").toLowerCase();

    let textMatch = !query || title.includes(query);
    tags.forEach((tag) => {
      const matchesTag = Boolean(query) && tag.textContent.toLowerCase().includes(query);
      tag.classList.toggle("tag-match", matchesTag);
      if (matchesTag) textMatch = true;
    });

    const show = groupMatch && textMatch;
    card.classList.toggle("is-hidden", !show);
    if (show) visibleCount += 1;
  });

  if (emptySearchMsg) {
    emptySearchMsg.hidden = visibleCount > 0;
  }
}

filterButtons.forEach((btn) => {
  btn.addEventListener("click", () => {
    activeGroup = btn.dataset.filter || "all";
    filterButtons.forEach((b) => b.classList.remove("active"));
    btn.classList.add("active");
    updateSkillFilter();
  });
});

if (skillSearch) {
  skillSearch.addEventListener("input", updateSkillFilter);
}

// Interactive Career Timeline selection
const timelineItems = document.querySelectorAll(".timeline-item");
timelineItems.forEach((item) => {
  function activateItem() {
    timelineItems.forEach((other) => other.classList.remove("active"));
    item.classList.add("active");
  }
  item.addEventListener("click", activateItem);
  item.addEventListener("keydown", (event) => {
    if (event.key === "Enter" || event.key === " ") {
      event.preventDefault();
      activateItem();
    }
  });
});

// One-click clipboard copy for Contact cards
document.querySelectorAll(".copy-btn").forEach((btn) => {
  btn.addEventListener("click", async () => {
    const text = btn.dataset.copy;
    if (!text) return;
    try {
      await navigator.clipboard.writeText(text);
      showToast(`Copied "${text}" to clipboard`);
    } catch {
      showToast(`Value: ${text}`);
    }
  });
});

// Interactive IT Command Terminal Modal
const terminalModal = document.getElementById("terminalModal");
const terminalOutput = document.getElementById("terminalOutput");
const terminalForm = document.getElementById("terminalForm");
const terminalInput = document.getElementById("terminalInput");
const terminalToggle = document.getElementById("terminalToggle");
const heroTerminalBtn = document.getElementById("heroTerminalBtn");
const terminalClose = document.getElementById("terminalClose");

const TERMINAL_COMMANDS = {
  help: "Available commands: whoami, skills, experience, certifications, contact, theme, clear, exit",
  whoami:
    "Abi Abraham Joseph — Professional IT Administrator & Technical Support Specialist in Kochi, Kerala (5+ years experience).",
  skills:
    "Domains: Windows Server, Active Directory, Group Policy (GPO), Azure AD, TCP/IP, DNS/DHCP, VPN, Firewalls, SIEM Log Analysis, EPP, Jira Service Mgmt, Zoho, LeadSquared, API Integrations, Sheet Integrations, PowerShell, SQL, Power BI.",
  experience:
    "[2025–Present] Executive - IT & Operations @ IMS Group of Institutions\n[2022–2025] Technical Support Engineer @ Cypheron Technologies\n[2018–2020] Technical Support & Digital Content Manager @ NETONIX PVT LTD",
  certifications:
    "Verified credentials in Systems Administration, Network Security, and Modern IT Infrastructure Management (LinkedIn: linkedin.com/in/abi-abraham-j/).",
  contact:
    "Email: abiabrahamj@gmail.com | Phone: +91 7902616186 | Location: Kochi, Kerala, India",
};

function appendTerminalLine(text, className = "") {
  if (!terminalOutput) return;
  const line = document.createElement("p");
  line.className = `term-line ${className}`.trim();
  line.textContent = text;
  terminalOutput.appendChild(line);
  terminalOutput.scrollTop = terminalOutput.scrollHeight;
}

function openTerminal() {
  if (!terminalModal) return;
  terminalModal.hidden = false;
  document.body.classList.add("modal-open");
  if (terminalInput && hasFinePointer) {
    terminalInput.focus();
  }
}

function closeTerminal() {
  if (!terminalModal) return;
  terminalModal.hidden = true;
  document.body.classList.remove("modal-open");
}

function runTerminalCommand(rawCmd) {
  const cmd = rawCmd.trim().toLowerCase();
  if (!cmd) return;
  appendTerminalLine(`# ${cmd}`, "term-cmd");

  if (cmd === "clear") {
    if (terminalOutput) {
      terminalOutput.innerHTML = "";
      appendTerminalLine('Terminal cleared. Tap a command below or type "help".', "term-accent");
    }
    return;
  }
  if (cmd === "exit") {
    closeTerminal();
    return;
  }
  if (cmd === "theme") {
    const isDark = root.getAttribute("data-theme") === "dark";
    const next = isDark ? "light" : "dark";
    applyTheme(next);
    appendTerminalLine(`Theme updated to ${next} mode.`, "term-accent");
    return;
  }

  const response = TERMINAL_COMMANDS[cmd];
  if (response) {
    appendTerminalLine(response);
  } else {
    appendTerminalLine(`Command not found: "${cmd}". Type "help" for available commands.`);
  }
}

if (terminalToggle) terminalToggle.addEventListener("click", openTerminal);
if (heroTerminalBtn) heroTerminalBtn.addEventListener("click", openTerminal);
if (terminalClose) terminalClose.addEventListener("click", closeTerminal);

if (terminalModal) {
  terminalModal.addEventListener("click", (event) => {
    if (event.target === terminalModal) closeTerminal();
  });
}

document.addEventListener("keydown", (event) => {
  if (event.key === "Escape" && terminalModal && !terminalModal.hidden) {
    closeTerminal();
  }
});

document.querySelectorAll(".term-chip").forEach((chip) => {
  chip.addEventListener("click", () => {
    if (chip.dataset.cmd) {
      runTerminalCommand(chip.dataset.cmd);
      if (terminalInput && hasFinePointer) terminalInput.focus();
    }
  });
});

if (terminalForm && terminalInput) {
  terminalForm.addEventListener("submit", (event) => {
    event.preventDefault();
    runTerminalCommand(terminalInput.value);
    terminalInput.value = "";
  });
}

// Mouse & touch-reactive hero constellation particles with shockwave bursts
const canvas = document.getElementById("particles-canvas");
if (canvas) {
  const ctx = canvas.getContext("2d");
  const particles = [];
  const ripples = [];
  const pointer = { x: null, y: null };
  const palette = ["99, 102, 241", "100, 116, 139"];

  function getParticleCount() {
    return window.innerWidth < 640 ? 34 : 62;
  }

  function resizeCanvas() {
    canvas.width = canvas.offsetWidth;
    canvas.height = canvas.offsetHeight;
  }

  function initParticles() {
    particles.length = 0;
    const count = getParticleCount();
    for (let i = 0; i < count; i += 1) {
      particles.push({
        x: Math.random() * canvas.width,
        y: Math.random() * canvas.height,
        vx: (Math.random() - 0.5) * 0.9,
        vy: (Math.random() - 0.5) * 0.9,
        r: Math.random() * 2.4 + 2,
        color: palette[i % palette.length],
      });
    }
  }

  function spawnShockwave(clientX, clientY) {
    const rect = canvas.getBoundingClientRect();
    const x = clientX - rect.left;
    const y = clientY - rect.top;
    ripples.push({ x, y, radius: 10, alpha: 0.42 });

    particles.forEach((p) => {
      const dx = p.x - x;
      const dy = p.y - y;
      const dist = Math.hypot(dx, dy);
      if (dist < 220 && dist > 1) {
        const force = (1 - dist / 220) * 4.2;
        p.vx += (dx / dist) * force;
        p.vy += (dy / dist) * force;
      }
    });
  }

  const heroSection = document.getElementById("hero");
  if (heroSection && !prefersReducedMotion) {
    function setPointer(clientX, clientY) {
      const rect = canvas.getBoundingClientRect();
      pointer.x = clientX - rect.left;
      pointer.y = clientY - rect.top;
    }

    heroSection.addEventListener("mousemove", (event) => {
      setPointer(event.clientX, event.clientY);
    });
    heroSection.addEventListener("mouseleave", () => {
      pointer.x = null;
      pointer.y = null;
    });
    heroSection.addEventListener("click", (event) => {
      if (!event.target.closest("a, button")) {
        spawnShockwave(event.clientX, event.clientY);
      }
    });
    heroSection.addEventListener(
      "touchstart",
      (event) => {
        if (event.touches[0]) {
          setPointer(event.touches[0].clientX, event.touches[0].clientY);
          if (!event.target.closest("a, button")) {
            spawnShockwave(event.touches[0].clientX, event.touches[0].clientY);
          }
        }
      },
      { passive: true }
    );
    heroSection.addEventListener(
      "touchmove",
      (event) => {
        if (event.touches[0]) setPointer(event.touches[0].clientX, event.touches[0].clientY);
      },
      { passive: true }
    );
    heroSection.addEventListener("touchend", () => {
      pointer.x = null;
      pointer.y = null;
    });
  }

  function drawParticles() {
    if (!ctx) return;
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    for (let r = ripples.length - 1; r >= 0; r -= 1) {
      const wave = ripples[r];
      wave.radius += 5.2;
      wave.alpha *= 0.94;
      ctx.beginPath();
      ctx.arc(wave.x, wave.y, wave.radius, 0, Math.PI * 2);
      ctx.strokeStyle = `rgba(99, 102, 241, ${wave.alpha})`;
      ctx.lineWidth = 1.8;
      ctx.stroke();
      if (wave.alpha < 0.03) ripples.splice(r, 1);
    }

    for (let i = 0; i < particles.length; i += 1) {
      const p = particles[i];
      if (!prefersReducedMotion) {
        p.x += p.vx;
        p.y += p.vy;
        // Gently damp burst velocity back to steady cruise speed
        const speed = Math.hypot(p.vx, p.vy);
        if (speed > 1.2) {
          p.vx *= 0.96;
          p.vy *= 0.96;
        }
      }

      if (p.x < 0 || p.x > canvas.width) p.vx *= -1;
      if (p.y < 0 || p.y > canvas.height) p.vy *= -1;

      if (pointer.x !== null && pointer.y !== null) {
        const dx = pointer.x - p.x;
        const dy = pointer.y - p.y;
        const dist = Math.hypot(dx, dy);
        if (dist < 210 && dist > 1) {
          p.x += (dx / dist) * 0.7;
          p.y += (dy / dist) * 0.7;
          ctx.beginPath();
          ctx.moveTo(p.x, p.y);
          ctx.lineTo(pointer.x, pointer.y);
          ctx.strokeStyle = `rgba(99, 102, 241, ${0.24 * (1 - dist / 210)})`;
          ctx.lineWidth = 1.1;
          ctx.stroke();
        }
      }

      ctx.beginPath();
      ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
      ctx.fillStyle = `rgba(${p.color}, 0.38)`;
      ctx.fill();

      for (let j = i + 1; j < particles.length; j += 1) {
        const q = particles[j];
        const dist = Math.hypot(p.x - q.x, p.y - q.y);
        if (dist < 155) {
          ctx.beginPath();
          ctx.moveTo(p.x, p.y);
          ctx.lineTo(q.x, q.y);
          ctx.strokeStyle = `rgba(100, 116, 139, ${0.15 * (1 - dist / 155)})`;
          ctx.lineWidth = 1;
          ctx.stroke();
        }
      }
    }

    if (!prefersReducedMotion) {
      requestAnimationFrame(drawParticles);
    }
  }

  resizeCanvas();
  initParticles();
  drawParticles();

  window.addEventListener("resize", () => {
    resizeCanvas();
    initParticles();
  });
}
