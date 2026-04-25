(function () {
    "use strict";

    const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    function dockOffset() {
        const shell = document.querySelector(".dock-shell");
        if (!shell) return 96;
        return shell.getBoundingClientRect().height + 28;
    }

    /* Navigation mobile */
    const dockToggle = document.querySelector(".dock-toggle");
    const dockNav = document.querySelector(".dock-nav");
    const dockShell = document.querySelector(".dock-shell");
    const navLinks = document.querySelectorAll(".nav-link");

    function setNavOpen(open) {
        if (!dockNav || !dockToggle) return;
        dockNav.classList.toggle("is-open", open);
        dockShell?.classList.toggle("is-menu-open", open);
        dockToggle.setAttribute("aria-expanded", open ? "true" : "false");
    }

    if (dockToggle && dockNav) {
        dockToggle.addEventListener("click", () => {
            setNavOpen(!dockNav.classList.contains("is-open"));
        });

        navLinks.forEach((link) => {
            link.addEventListener("click", () => setNavOpen(false));
        });

        document.addEventListener("keydown", (e) => {
            if (e.key === "Escape") setNavOpen(false);
        });
    }

    /* Ancres */
    document.querySelectorAll('a[href^="#"]').forEach((anchor) => {
        anchor.addEventListener("click", (event) => {
            const href = anchor.getAttribute("href");
            if (!href || href === "#") return;

            const target = document.querySelector(href);
            if (!target) return;

            event.preventDefault();

            const targetTop = target.getBoundingClientRect().top + window.scrollY - dockOffset();

            window.scrollTo({
                top: targetTop,
                behavior: prefersReducedMotion ? "auto" : "smooth",
            });
        });
    });

    /* Lien actif au scroll */
    const sections = document.querySelectorAll("main section[id]");

    function updateActiveNav() {
        const scrollY = window.scrollY;
        const offset = scrollY + dockOffset() + 32;
        let currentId = null;

        sections.forEach((section) => {
            const top = section.offsetTop;
            const height = section.offsetHeight;
            if (offset >= top && offset < top + height) {
                currentId = section.id;
            }
        });

        navLinks.forEach((link) => {
            const href = link.getAttribute("href") || "";
            if (href === `#${currentId}`) {
                link.classList.add("active");
            } else {
                link.classList.remove("active");
            }
        });
    }

    window.addEventListener("scroll", updateActiveNav, { passive: true });
    window.addEventListener("load", updateActiveNav);
    window.addEventListener("resize", updateActiveNav);

    /* Délais reveal */
    document.querySelectorAll("[data-reveal-delay]").forEach((el) => {
        const v = el.getAttribute("data-reveal-delay");
        if (v) el.style.setProperty("--reveal-delay", `${v}ms`);
    });

    /* Apparition au scroll */
    if (!prefersReducedMotion) {
        const revealEls = document.querySelectorAll("[data-reveal]");
        const io = new IntersectionObserver(
            (entries) => {
                entries.forEach((entry) => {
                    if (entry.isIntersecting) {
                        entry.target.classList.add("is-visible");
                        io.unobserve(entry.target);
                    }
                });
            },
            { root: null, rootMargin: "0px 0px 2% 0px", threshold: 0.08 }
        );

        revealEls.forEach((el) => io.observe(el));

        requestAnimationFrame(() => {
            revealEls.forEach((el) => {
                const r = el.getBoundingClientRect();
                if (r.top < window.innerHeight * 0.92 && r.bottom > 0) {
                    el.classList.add("is-visible");
                    io.unobserve(el);
                }
            });
        });
    } else {
        document.querySelectorAll("[data-reveal]").forEach((el) => el.classList.add("is-visible"));
    }

    /* Particules hero */
    const canvas = document.getElementById("heroCanvas");
    if (canvas && !prefersReducedMotion) {
        const ctx = canvas.getContext("2d");
        let w = 0;
        let h = 0;
        let rafId = 0;
        const particles = [];
        const COUNT = 44;

        function resize() {
            const section = canvas.closest(".hero");
            w = section.clientWidth;
            h = section.clientHeight;
            canvas.width = Math.max(1, Math.floor(w * window.devicePixelRatio));
            canvas.height = Math.max(1, Math.floor(h * window.devicePixelRatio));
            canvas.style.width = `${w}px`;
            canvas.style.height = `${h}px`;
            ctx.setTransform(window.devicePixelRatio, 0, 0, window.devicePixelRatio, 0, 0);
        }

        function initParticles() {
            particles.length = 0;
            for (let i = 0; i < COUNT; i += 1) {
                particles.push({
                    x: Math.random() * w,
                    y: Math.random() * h,
                    vx: (Math.random() - 0.5) * 0.35,
                    vy: (Math.random() - 0.5) * 0.35,
                    r: Math.random() * 1.6 + 0.4,
                });
            }
        }

        function step() {
            ctx.clearRect(0, 0, w, h);
            ctx.fillStyle = "rgba(20, 245, 255, 0.55)";
            particles.forEach((p) => {
                p.x += p.vx;
                p.y += p.vy;
                if (p.x < 0 || p.x > w) p.vx *= -1;
                if (p.y < 0 || p.y > h) p.vy *= -1;
                ctx.beginPath();
                ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
                ctx.fill();
            });

            ctx.strokeStyle = "rgba(20, 245, 255, 0.06)";
            for (let i = 0; i < particles.length; i += 1) {
                for (let j = i + 1; j < particles.length; j += 1) {
                    const a = particles[i];
                    const b = particles[j];
                    const dx = a.x - b.x;
                    const dy = a.y - b.y;
                    const dist = Math.hypot(dx, dy);
                    if (dist < 110) {
                        ctx.beginPath();
                        ctx.moveTo(a.x, a.y);
                        ctx.lineTo(b.x, b.y);
                        ctx.stroke();
                    }
                }
            }

            rafId = requestAnimationFrame(step);
        }

        function startParticles() {
            cancelAnimationFrame(rafId);
            resize();
            initParticles();
            rafId = requestAnimationFrame(step);
        }

        startParticles();

        window.addEventListener("resize", startParticles, { passive: true });
    }

    /* Curseur glow */
    const cursorGlow = document.getElementById("cursorGlow");
    const cursorDot = document.getElementById("cursorDot");
    if (cursorGlow && window.matchMedia("(pointer: fine)").matches && !prefersReducedMotion) {
        let cx = window.innerWidth / 2;
        let cy = window.innerHeight / 2;
        let targetX = cx;
        let targetY = cy;

        cursorGlow.style.left = `${cx}px`;
        cursorGlow.style.top = `${cy}px`;
        if (cursorDot) {
            cursorDot.style.left = `${targetX}px`;
            cursorDot.style.top = `${targetY}px`;
        }
        document.body.classList.add("is-cursor-ready");

        window.addEventListener(
            "pointermove",
            (e) => {
                targetX = e.clientX;
                targetY = e.clientY;
                if (cursorDot) {
                    cursorDot.style.left = `${targetX}px`;
                    cursorDot.style.top = `${targetY}px`;
                }
            },
            { passive: true }
        );

        function tickCursor() {
            cx += (targetX - cx) * 0.14;
            cy += (targetY - cy) * 0.14;
            cursorGlow.style.left = `${cx}px`;
            cursorGlow.style.top = `${cy}px`;
            requestAnimationFrame(tickCursor);
        }

        tickCursor();
    } else if (cursorDot) {
        cursorDot.style.display = "none";
    }

    /* Copie Discord */
    function copyDiscordId(button) {
        const discordId = "Trey.GFX";

        const feedback = (ok) => {
            if (!button) return;
            const original = button.innerHTML;
            button.innerHTML = ok
                ? '<i class="fas fa-check" aria-hidden="true"></i><span>Copié</span>'
                : '<i class="fas fa-xmark" aria-hidden="true"></i><span>Erreur</span>';
            setTimeout(() => {
                button.innerHTML = original;
            }, 1800);
        };

        if (navigator.clipboard && navigator.clipboard.writeText) {
            navigator.clipboard
                .writeText(discordId)
                .then(() => feedback(true))
                .catch(() => feedback(false));
            return;
        }

        const textarea = document.createElement("textarea");
        textarea.value = discordId;
        textarea.style.position = "fixed";
        textarea.style.opacity = "0";
        document.body.appendChild(textarea);
        textarea.select();

        try {
            const ok = document.execCommand("copy");
            feedback(ok);
        } catch {
            feedback(false);
        }

        document.body.removeChild(textarea);
    }

    document.querySelectorAll("[data-copy-discord]").forEach((btn) => {
        btn.addEventListener("click", () => copyDiscordId(btn));
    });
})();
