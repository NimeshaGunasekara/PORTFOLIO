
/* ==========================================================================
   Interactive Canvas Backgrounds & Mouse Spotlight
   ========================================================================== */

document.addEventListener('DOMContentLoaded', () => {
    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    const sectionConfigs = [
        { id: 'home', type: 'dot-grid', color: '37, 117, 255' },
        { id: 'projects', type: 'dot-grid', color: '59, 130, 246' },
        { id: 'contact', type: 'particles', color: '37, 117, 255' }
    ];

    sectionConfigs.forEach((cfg) => {
        const sectionEl = document.getElementById(cfg.id);
        if (!sectionEl) return;

        // Mouse-following ambient spotlight
        const glow = document.createElement('div');
        glow.className = 'mouse-glow';
        glow.style.background = `radial-gradient(circle, rgba(${cfg.color}, 0.13) 0%, transparent 70%)`;
        sectionEl.prepend(glow);

        sectionEl.addEventListener('mousemove', (e) => {
            const rect = sectionEl.getBoundingClientRect();
            glow.style.left = `${e.clientX - rect.left}px`;
            glow.style.top = `${e.clientY - rect.top}px`;
            glow.style.opacity = '1';
        });

        sectionEl.addEventListener('mouseleave', () => {
            glow.style.opacity = '0';
        });

        if (prefersReducedMotion) return;

        const container = document.createElement('div');
        container.className = 'interactive-bg-canvas';
        const canvas = document.createElement('canvas');
        container.appendChild(canvas);
        sectionEl.prepend(container);

        initSectionCanvas(canvas, cfg.type, sectionEl, cfg.color);
    });
});

function initSectionCanvas(canvas, type, sectionEl, rgb) {
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let width = 0;
    let height = 0;
    let isVisible = false;
    let rafId = null;

    const mouse = { x: -1000, y: -1000 };

    const resize = () => {
        width = canvas.width = sectionEl.offsetWidth;
        height = canvas.height = sectionEl.offsetHeight;
    };
    resize();
    window.addEventListener('resize', resize);

    sectionEl.addEventListener('mousemove', (e) => {
        const rect = canvas.getBoundingClientRect();
        mouse.x = e.clientX - rect.left;
        mouse.y = e.clientY - rect.top;
    });

    sectionEl.addEventListener('mouseleave', () => {
        mouse.x = -1000;
        mouse.y = -1000;
    });

    const particles = type === 'particles'
        ? Array.from({ length: 28 }, () => ({
            x: Math.random() * Math.max(width, 800),
            y: Math.random() * Math.max(height, 600),
            r: Math.random() * 2.2 + 1,
            vy: Math.random() * 0.35 + 0.12,
            alpha: Math.random() * 0.35 + 0.12
        }))
        : [];

    const drawDotGrid = () => {
        ctx.clearRect(0, 0, width, height);
        const spacing = 38;
        const offsetX = mouse.x > -500 ? (mouse.x - width / 2) * 0.02 : 0;
        const offsetY = mouse.y > -500 ? (mouse.y - height / 2) * 0.02 : 0;

        for (let x = 0; x < width + spacing; x += spacing) {
            for (let y = 0; y < height + spacing; y += spacing) {
                const dx = x + offsetX;
                const dy = y + offsetY;
                let opacity = 0.14;
                let radius = 1.4;

                if (mouse.x > -500) {
                    const dist = Math.hypot(dx - mouse.x, dy - mouse.y);
                    if (dist < 180) {
                        const strength = (180 - dist) / 180;
                        opacity = 0.14 + strength * 0.52;
                        radius = 1.4 + strength * 1.6;
                    }
                }

                ctx.fillStyle = `rgba(${rgb}, ${opacity})`;
                ctx.beginPath();
                ctx.arc(dx, dy, radius, 0, Math.PI * 2);
                ctx.fill();
            }
        }
    };

    const drawParticles = () => {
        ctx.clearRect(0, 0, width, height);
        particles.forEach((p) => {
            p.y -= p.vy;
            if (p.y < -10) {
                p.y = height + 10;
                p.x = Math.random() * width;
            }
            ctx.fillStyle = `rgba(${rgb}, ${p.alpha})`;
            ctx.beginPath();
            ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
            ctx.fill();
        });
    };

    const tick = () => {
        if (!isVisible) {
            rafId = null;
            return;
        }
        if (type === 'dot-grid') {
            drawDotGrid();
        } else {
            drawParticles();
        }
        rafId = requestAnimationFrame(tick);
    };

    const observer = new IntersectionObserver(
        (entries) => {
            entries.forEach((entry) => {
                isVisible = entry.isIntersecting;
                if (isVisible && !rafId) {
                    tick();
                }
            });
        },
        { threshold: 0.05 }
    );

    observer.observe(sectionEl);
}

/* ==========================================================================
   Hero Interactive Code Terminal & Architecture Phase Carousel
   ========================================================================== */

document.addEventListener('DOMContentLoaded', () => {
    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    // 1. Hero Code Terminal Tab Switcher
    const codeWindow = document.querySelector('.code-window');
    const codeTabs = document.querySelectorAll('.code-tab');
    const codeBodies = document.querySelectorAll('.code-body');

    if (codeTabs.length > 0 && codeBodies.length > 0) {
        let codeIdx = 0;
        let codeTimer = null;

        const activateCodeTab = (idx) => {
            codeIdx = idx;
            codeTabs.forEach((t, i) => t.classList.toggle('active', i === idx));
            codeBodies.forEach((b, i) => b.classList.toggle('active', i === idx));
        };

        const startCodeCycle = () => {
            if (prefersReducedMotion) return;
            clearInterval(codeTimer);
            codeTimer = setInterval(() => {
                activateCodeTab((codeIdx + 1) % codeTabs.length);
            }, 4200);
        };

        codeTabs.forEach((tab, idx) => {
            tab.addEventListener('click', () => {
                activateCodeTab(idx);
                startCodeCycle();
            });
        });

        if (codeWindow) {
            codeWindow.addEventListener('mouseenter', () => clearInterval(codeTimer));
            codeWindow.addEventListener('mouseleave', startCodeCycle);
        }

        startCodeCycle();
    }

    // 2. Hero Right Architecture Phase Carousel
    const heroVisual = document.querySelector('.hero-visual');
    const slides = document.querySelectorAll('.diagram-slide');
    const phaseBtns = document.querySelectorAll('.phase-btn');

    if (slides.length > 0) {
        let slideIdx = 0;
        let slideTimer = null;

        const activateSlide = (idx) => {
            slideIdx = idx;
            slides.forEach((s, i) => s.classList.toggle('active', i === idx));
            phaseBtns.forEach((b, i) => b.classList.toggle('active', i === idx));
        };

        const startSlideCycle = () => {
            if (prefersReducedMotion) return;
            clearInterval(slideTimer);
            slideTimer = setInterval(() => {
                activateSlide((slideIdx + 1) % slides.length);
            }, 5200);
        };

        phaseBtns.forEach((btn, idx) => {
            btn.addEventListener('click', () => {
                activateSlide(idx);
                startSlideCycle();
            });
        });

        if (heroVisual) {
            heroVisual.addEventListener('mouseenter', () => clearInterval(slideTimer));
            heroVisual.addEventListener('mouseleave', startSlideCycle);
        }

        startSlideCycle();
    }
});

/* ==========================================================================
   Main Application Interactions
   ========================================================================== */

document.addEventListener('DOMContentLoaded', () => {
    // Initialize Lucide icons if loaded
    if (window.lucide) {
        window.lucide.createIcons();
    }

    // 1. Dynamic Footer Year
    const yearEl = document.getElementById('year');
    if (yearEl) {
        yearEl.textContent = new Date().getFullYear();
    }

    // 2. Navbar Scroll State, Scroll Progress & Active Section Highlight
    const navbar = document.querySelector('.navbar');
    const progressBar = document.getElementById('scroll-progress');
    const navLinks = document.querySelectorAll('.nav-link');
    const sections = document.querySelectorAll('section[id]');

    const onScroll = () => {
        const scrollTop = window.scrollY;
        const docHeight = document.documentElement.scrollHeight - window.innerHeight;

        if (navbar) {
            navbar.classList.toggle('scrolled', scrollTop > 20);
        }

        if (progressBar && docHeight > 0) {
            const pct = Math.min(100, Math.max(0, (scrollTop / docHeight) * 100));
            progressBar.style.width = `${pct}%`;
        }

        let currentId = 'home';
        sections.forEach((sec) => {
            if (scrollTop >= sec.offsetTop - 160) {
                currentId = sec.getAttribute('id') || 'home';
            }
        });

        navLinks.forEach((link) => {
            const href = link.getAttribute('href');
            const tabTarget = link.getAttribute('data-tab');
            if (currentId === 'experience' && tabTarget) {
                const eduTimeline = document.getElementById('edu-timeline');
                const isEduActive = Boolean(eduTimeline && eduTimeline.classList.contains('active'));
                link.classList.toggle('active', isEduActive ? tabTarget === 'edu-timeline' : tabTarget === 'exp-timeline');
            } else {
                link.classList.toggle('active', href === `#${currentId}` && !tabTarget);
            }
        });
    };

    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();

    // 3. Mobile Navigation Drawer
    const mobileBtn = document.getElementById('mobile-menu-btn');
    const navList = document.getElementById('nav-links');

    if (mobileBtn && navList) {
        mobileBtn.addEventListener('click', () => {
            const isOpen = navList.classList.toggle('show');
            mobileBtn.setAttribute('aria-expanded', String(isOpen));
        });

        navLinks.forEach((link) => {
            link.addEventListener('click', () => {
                navList.classList.remove('show');
                mobileBtn.setAttribute('aria-expanded', 'false');
            });
        });
    }

    // 4. Scroll Reveal Observer
    const revealEls = document.querySelectorAll('.scroll-reveal');
    if ('IntersectionObserver' in window) {
        const revealObserver = new IntersectionObserver(
            (entries) => {
                entries.forEach((entry) => {
                    if (entry.isIntersecting) {
                        entry.target.classList.add('visible');
                        revealObserver.unobserve(entry.target);
                    }
                });
            },
            { threshold: 0.12, rootMargin: '0px 0px -40px 0px' }
        );

        revealEls.forEach((el) => revealObserver.observe(el));
    } else {
        revealEls.forEach((el) => el.classList.add('visible'));
    }

    // 5. Skills & Core Expertise Tabs with Dynamic Ambient Glow
    const skillTabs = document.querySelectorAll('.skill-tab');
    const skillContents = document.querySelectorAll('.skill-content');
    const skillsSection = document.getElementById('skills');
    const skillGlow = document.getElementById('skill-panel-glow');

    const skillThemes = {
        'prog-web': { bg: '#040916', glow: 'rgba(0, 98, 255, 0.35)' },
        'data-design': { bg: '#070a1c', glow: 'rgba(139, 92, 246, 0.32)' },
        'soft-skills': { bg: '#041016', glow: 'rgba(16, 185, 129, 0.30)' },
        'workflow': { bg: '#0a0d1a', glow: 'rgba(249, 115, 22, 0.28)' }
    };

    skillTabs.forEach((tab) => {
        tab.addEventListener('click', () => {
            const targetId = tab.getAttribute('data-target');
            if (!targetId) return;

            skillTabs.forEach((t) => t.classList.remove('active'));
            skillContents.forEach((c) => c.classList.remove('active'));

            tab.classList.add('active');
            const targetEl = document.getElementById(targetId);
            if (targetEl) targetEl.classList.add('active');

            const theme = skillThemes[targetId];
            if (theme) {
                if (skillsSection) skillsSection.style.backgroundColor = theme.bg;
                if (skillGlow) skillGlow.style.backgroundColor = theme.glow;
            }
        });
    });

    // 6. Project Category Filters
    const filterBtns = document.querySelectorAll('.filter-btn');
    const projectCards = document.querySelectorAll('.project-card');

    filterBtns.forEach((btn) => {
        btn.addEventListener('click', () => {
            const filter = btn.getAttribute('data-filter') || 'all';
            filterBtns.forEach((b) => b.classList.remove('active'));
            btn.classList.add('active');

            projectCards.forEach((card) => {
                const category = card.getAttribute('data-category') || '';
                const visible = filter === 'all' || category.includes(filter);
                card.classList.toggle('is-hidden', !visible);
            });
        });
    });

    // 7. Experience & Education Sliding Tab Toggle + Nav Sync
    const expTabBtns = document.querySelectorAll('.exp-tab-btn');
    const expTimelines = document.querySelectorAll('.exp-timeline');
    const expIndicator = document.querySelector('.exp-tab-indicator');
    const expHighlightPanel = document.getElementById('exp-highlights');
    const eduHighlightPanel = document.getElementById('edu-highlights');
    const expSectionEl = document.getElementById('experience');

    const activateExpTab = (targetId) => {
        expTabBtns.forEach((b, idx) => {
            const isMatch = b.getAttribute('data-target') === targetId;
            b.classList.toggle('active', isMatch);
            if (isMatch && expIndicator) {
                expIndicator.style.transform = idx === 1 ? 'translateX(100%)' : 'translateX(0)';
            }
        });

        expTimelines.forEach((t) => {
            t.classList.toggle('active', t.getAttribute('id') === targetId);
        });

        if (expHighlightPanel && eduHighlightPanel) {
            const isExp = targetId === 'exp-timeline';
            expHighlightPanel.style.display = isExp ? 'block' : 'none';
            eduHighlightPanel.style.display = isExp ? 'none' : 'block';
        }
        onScroll();
    };

    expTabBtns.forEach((btn) => {
        btn.addEventListener('click', () => {
            const targetId = btn.getAttribute('data-target');
            if (targetId) activateExpTab(targetId);
        });
    });

    document.querySelectorAll('.nav-link[data-tab]').forEach((link) => {
        link.addEventListener('click', () => {
            const tabTarget = link.getAttribute('data-tab');
            if (tabTarget) {
                activateExpTab(tabTarget);
            }
        });
    });

    if (window.location.hash === '#education') {
        activateExpTab('edu-timeline');
        if (expSectionEl) {
            setTimeout(() => expSectionEl.scrollIntoView({ behavior: 'smooth' }), 100);
        }
    }

    // 8. Copy Email to Clipboard with Toast Feedback
    const copyEmailBtn = document.getElementById('copy-email-btn');
    const toast = document.getElementById('toast');
    let toastTimeout = null;

    if (copyEmailBtn && toast) {
        copyEmailBtn.addEventListener('click', async () => {
            const email = copyEmailBtn.getAttribute('data-email') || '';
            try {
                await navigator.clipboard.writeText(email);
                toast.textContent = 'Email copied to clipboard!';
            } catch {
                toast.textContent = `Email: ${email}`;
            }

            toast.classList.add('show');
            clearTimeout(toastTimeout);
            toastTimeout = setTimeout(() => {
                toast.classList.remove('show');
            }, 2600);
        });
    }
});

