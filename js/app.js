
// ============================================
// MONARCH PORTFOLIO — MODERNIZED JS
// Same body/markup, same class names & IDs.
// Drop-in replacement for the existing <script> block.
// ============================================

document.addEventListener('DOMContentLoaded', async function () {
    const escapeHtml = value => String(value ?? '').replace(/[&<>\"']/g, char => ({'&':'&amp;','<':'&lt;','>':'&gt;','\"':'&quot;',"'":'&#39;'}[char]));
    async function loadData(file) {
        const response = await fetch(`data/${file}`);
        if (!response.ok) throw new Error(`Could not load data/${file}`);
        return response.json();
    }
    try {
        const [projects, achievements, certifications, skills] = await Promise.all([
            loadData('projects.json'), loadData('achievements.json'), loadData('certifications.json'), loadData('skills.json')
        ]);
        document.querySelector('.projects-grid').innerHTML = projects.map(project => `
            <article class="project-card" data-category="${escapeHtml(project.categories.join(' '))}">
                <img src="${escapeHtml(project.image)}" alt="${escapeHtml(project.imageAlt || project.title)}" class="project-img">
                <div class="project-overlay"><h3 class="project-title">${escapeHtml(project.title)}</h3>
                <p class="project-category">${project.technologies.map(escapeHtml).join(' · ')}</p>
                <div class="project-links">${project.links.map(link => `<a href="${escapeHtml(link.url)}" target="_blank" rel="noopener noreferrer" class="project-link"><i class="${escapeHtml(link.icon.join(' '))}"></i> ${escapeHtml(link.label)}</a>`).join('')}</div></div>
            </article>`).join('');
        document.querySelector('.achievements-container').innerHTML = achievements.map(item => `
            <article class="achievement-card"><div class="achievement-icon"><i class="${escapeHtml(item.icon)}"></i></div>
            <h3 class="achievement-title">${escapeHtml(item.title)}</h3><p class="achievement-description">${escapeHtml(item.description)}</p>
            ${item.link?.url ? `<a href="${escapeHtml(item.link.url)}" class="certification-link" target="_blank" rel="noopener noreferrer">${escapeHtml(item.link.label)}</a>` : ''}</article>`).join('');
        document.querySelector('.certifications-container').innerHTML = certifications.map(item => `
            <article class="certification-card"><h3 class="certification-title">${escapeHtml(item.title)}</h3>
            <p class="certification-issuer">${escapeHtml(item.issuer)}</p><p class="certification-date">${escapeHtml(item.date)}</p>
            ${item.skills.length ? `<ul class="certification-skills"><li><b>Skills:</b></li>${item.skills.map(skill => `<li>${escapeHtml(skill)}</li>`).join('')}</ul>` : ''}
            ${item.link?.url && item.link.url !== '#' ? `<a href="${escapeHtml(item.link.url)}" class="certification-link" target="_blank" rel="noopener noreferrer">${escapeHtml(item.link.label)}</a>` : ''}</article>`).join('');
        document.querySelector('.skills').insertAdjacentHTML('beforeend', skills.map(group => `
            <div class="skills-category"><h4>${escapeHtml(group.name)}</h4><div class="skill-list">${group.items.map(item => `<span class="skill-item">${escapeHtml(item)}</span>`).join('')}</div></div>`).join(''));
    } catch (error) {
        console.error('Portfolio data could not be loaded. Serve this folder over HTTP to enable JSON fetch.', error);
    }


    // ---- Header Scroll Effect (throttled via rAF) ----
    const header = document.querySelector('header');
    let ticking = false;

    function updateHeader() {
        if (window.scrollY > 50) {
            header.classList.add('scrolled');
        } else {
            header.classList.remove('scrolled');
        }
        ticking = false;
    }

    window.addEventListener('scroll', function () {
        if (!ticking) {
            window.requestAnimationFrame(updateHeader);
            ticking = true;
        }
    });

    // ---- Mobile Menu Toggle ----
    const menuToggle = document.querySelector('.menu-toggle');
    const navLinks = document.querySelector('.nav-links');

    menuToggle.addEventListener('click', function () {
        navLinks.classList.toggle('active');
    });

    document.querySelectorAll('.nav-links a').forEach(link => {
        link.addEventListener('click', function () {
            navLinks.classList.remove('active');
        });
    });

    // ---- Projects Filter ----
    const filterBtns = document.querySelectorAll('.filter-btn');
    const projectCards = document.querySelectorAll('.project-card');

    filterBtns.forEach(btn => {
        btn.addEventListener('click', function () {
            filterBtns.forEach(b => b.classList.remove('active'));
            this.classList.add('active');

            const filter = this.getAttribute('data-filter');

            projectCards.forEach(card => {
                const matches = filter === 'all' || card.getAttribute('data-category').includes(filter);
                if (matches) {
                    card.style.display = 'block';
                    requestAnimationFrame(() => {
                        card.style.opacity = '1';
                        card.style.transform = 'translateY(0) scale(1)';
                    });
                } else {
                    card.style.opacity = '0';
                    card.style.transform = 'translateY(10px) scale(0.98)';
                    setTimeout(() => { card.style.display = 'none'; }, 250);
                }
            });
        });
    });

    projectCards.forEach(card => {
        card.style.transition = 'opacity 0.25s ease, transform 0.25s ease';
    });

    // ---- Smooth Scrolling ----
    document.querySelectorAll('a[href^="#"]').forEach(anchor => {
        anchor.addEventListener('click', function (e) {
            const targetId = this.getAttribute('href');
            const targetElement = document.querySelector(targetId);

            if (targetElement) {
                e.preventDefault();
                window.scrollTo({
                    top: targetElement.offsetTop - 80,
                    behavior: 'smooth'
                });
            }
        });
    });

    // ---- Reveal-on-Scroll (IntersectionObserver, replaces scroll-based check) ----
    const revealSelector = '.section-title, .about-content, .experience-card, .achievement-card, .certification-card, .project-card';
    const revealElements = document.querySelectorAll(revealSelector);

    revealElements.forEach(el => el.classList.add('reveal-init'));

    const revealObserver = new IntersectionObserver((entries, observer) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.classList.add('reveal-visible');
                observer.unobserve(entry.target);
            }
        });
    }, {
        threshold: 0.15,
        rootMargin: '0px 0px -60px 0px'
    });

    revealElements.forEach(el => revealObserver.observe(el));

    // ---- Active Nav Link Highlight on Scroll ----
    const sections = document.querySelectorAll('section[id]');
    const navAnchors = document.querySelectorAll('.nav-links a');

    const navObserver = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                const id = entry.target.getAttribute('id');
                navAnchors.forEach(a => {
                    a.style.color = a.getAttribute('href') === `#${id}` ? 'var(--accent-color)' : '';
                });
            }
        });
    }, { threshold: 0.4 });

    sections.forEach(section => navObserver.observe(section));

    // Trigger header state check on load (e.g. if page loads mid-scroll)
    updateHeader();


    // ================================================================
    // HERO INTERACTIVE NODE NETWORK
    // Visual metaphor: knowledge graph / neural network topology
    // Responds to pointer proximity — monochrome, architectural
    // ================================================================

    (function heroNetwork() {
        const hero = document.querySelector('.hero');
        if (!hero) return;

        // Create canvas
        const canvas = document.createElement('canvas');
        canvas.className = 'hero-network';
        hero.appendChild(canvas);
        const ctx = canvas.getContext('2d');

        // Config
        const isMobile = window.innerWidth < 768;
        const GRID_SPACING = isMobile ? 65 : 85;
        const MOUSE_RADIUS = isMobile ? 120 : 220;

        let w, h;
        let mouse = { x: -9999, y: -9999, tx: -9999, ty: -9999 };

        function resize() {
            const dpr = Math.min(window.devicePixelRatio || 1, 2);
            w = hero.offsetWidth;
            h = hero.offsetHeight;
            canvas.width = w * dpr;
            canvas.height = h * dpr;
            canvas.style.width = w + 'px';
            canvas.style.height = h + 'px';
            ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
        }

        function edgeFade(x, y) {
            const margin = 80;
            return Math.min(x / margin, (w - x) / margin, y / margin, (h - y) / margin, 1);
        }

        function frame() {
            // Mobile simulation or smooth desktop tracking
            if (isMobile) {
                const time = Date.now() * 0.0004;
                mouse.tx = w / 2 + Math.cos(time) * (w * 0.35);
                mouse.ty = h / 2 + Math.sin(time * 1.6) * (h * 0.22);
            }

            // Lerp mouse coordinate
            mouse.x += (mouse.tx - mouse.x) * 0.08;
            mouse.y += (mouse.ty - mouse.y) * 0.08;

            ctx.clearRect(0, 0, w, h);

            const cols = Math.ceil(w / GRID_SPACING);
            const rows = Math.ceil(h / GRID_SPACING);

            ctx.lineWidth = 0.5;

            // Draw connecting grid lines around active cursor radius
            for (let c = 0; c < cols; c++) {
                for (let r = 0; r < rows; r++) {
                    const x = c * GRID_SPACING + (GRID_SPACING / 2);
                    const y = r * GRID_SPACING + (GRID_SPACING / 2);

                    const dx = x - mouse.x;
                    const dy = y - mouse.y;
                    const dist = Math.sqrt(dx * dx + dy * dy);
                    const fade = edgeFade(x, y);

                    if (dist < MOUSE_RADIUS && fade > 0) {
                        const influence = 1 - dist / MOUSE_RADIUS;

                        // Connection to the right neighbor
                        if (c < cols - 1) {
                            const nextX = (c + 1) * GRID_SPACING + (GRID_SPACING / 2);
                            const nextY = y;
                            const ndx = nextX - mouse.x;
                            const ndy = nextY - mouse.y;
                            const ndist = Math.sqrt(ndx * ndx + ndy * ndy);
                            if (ndist < MOUSE_RADIUS) {
                                const nextInfluence = 1 - ndist / MOUSE_RADIUS;
                                const alpha = Math.min(influence, nextInfluence) * 0.48 * fade;
                                ctx.strokeStyle = 'rgba(255, 255, 255, ' + alpha.toFixed(4) + ')';
                                ctx.beginPath();
                                ctx.moveTo(x, y);
                                ctx.lineTo(nextX, nextY);
                                ctx.stroke();
                            }
                        }

                        // Connection to the bottom neighbor
                        if (r < rows - 1) {
                            const nextX = x;
                            const nextY = (r + 1) * GRID_SPACING + (GRID_SPACING / 2);
                            const ndx = nextX - mouse.x;
                            const ndy = nextY - mouse.y;
                            const ndist = Math.sqrt(ndx * ndx + ndy * ndy);
                            if (ndist < MOUSE_RADIUS) {
                                const nextInfluence = 1 - ndist / MOUSE_RADIUS;
                                const alpha = Math.min(influence, nextInfluence) * 0.48 * fade;
                                ctx.strokeStyle = 'rgba(255, 255, 255, ' + alpha.toFixed(4) + ')';
                                ctx.beginPath();
                                ctx.moveTo(x, y);
                                ctx.lineTo(nextX, nextY);
                                ctx.stroke();
                            }
                        }
                    }
                }
            }

            // Draw grid anchor dots and technical data labels
            for (let c = 0; c < cols; c++) {
                for (let r = 0; r < rows; r++) {
                    const x = c * GRID_SPACING + (GRID_SPACING / 2);
                    const y = r * GRID_SPACING + (GRID_SPACING / 2);

                    const dx = x - mouse.x;
                    const dy = y - mouse.y;
                    const dist = Math.sqrt(dx * dx + dy * dy);
                    const fade = edgeFade(x, y);

                    if (fade <= 0) continue;

                    let opacity = 0.015 * fade;
                    let radius = 1;

                    if (dist < MOUSE_RADIUS) {
                        const influence = 1 - dist / MOUSE_RADIUS;
                        opacity = (0.015 + influence * 0.85) * fade;
                        radius = 1 + influence * 1.5;

                        // Display tiny technical indexes (e.g. +c09) on active grid intersections
                        if (influence > 0.65 && !isMobile && (c + r) % 2 === 0) {
                            const labelAlpha = (influence - 0.65) * 2.8 * fade;
                            ctx.fillStyle = 'rgba(255, 255, 255, ' + labelAlpha.toFixed(4) + ')';
                            ctx.font = '6px monospace';
                            ctx.fillText('+' + c.toString(16).toUpperCase() + '.' + r.toString(16).toUpperCase(), x + 6, y - 4);
                        }
                    }

                    ctx.fillStyle = 'rgba(255, 255, 255, ' + opacity.toFixed(4) + ')';
                    ctx.beginPath();
                    ctx.arc(x, y, radius, 0, Math.PI * 2);
                    ctx.fill();
                }
            }

            // Draw target tracking crosshair and screen loc meters
            if (mouse.x > 0 && mouse.x < w && mouse.y > 0 && mouse.y < h) {
                const fade = edgeFade(mouse.x, mouse.y);
                if (fade > 0) {
                    // Center crosshair lines
                    ctx.strokeStyle = 'rgba(255, 255, 255, ' + (0.35 * fade).toFixed(4) + ')';
                    ctx.beginPath();
                    // Horizontal line
                    ctx.moveTo(mouse.x - 25, mouse.y);
                    ctx.lineTo(mouse.x + 25, mouse.y);
                    // Vertical line
                    ctx.moveTo(mouse.x, mouse.y - 25);
                    ctx.lineTo(mouse.x, mouse.y + 25);
                    ctx.stroke();

                    // Tiny target circular rings
                    ctx.strokeStyle = 'rgba(255, 255, 255, ' + (0.16 * fade).toFixed(4) + ')';
                    ctx.beginPath();
                    ctx.arc(mouse.x, mouse.y, 12, 0, Math.PI * 2);
                    ctx.stroke();

                    ctx.beginPath();
                    ctx.arc(mouse.x, mouse.y, 40, 0, Math.PI * 2);
                    ctx.stroke();

                    // Print current hover coordinates (CAD layout aesthetic)
                    if (!isMobile) {
                        ctx.fillStyle = 'rgba(255, 255, 255, ' + (0.8 * fade).toFixed(4) + ')';
                        ctx.font = '7px monospace';
                        ctx.fillText('SYS.LOC // ' + Math.round(mouse.x) + ':' + Math.round(mouse.y), mouse.x + 12, mouse.y + 16);
                    }
                }
            }

            requestAnimationFrame(frame);
        }

        // Setup desktop tracking
        if (!isMobile) {
            hero.addEventListener('mousemove', function (e) {
                const rect = hero.getBoundingClientRect();
                mouse.tx = e.clientX - rect.left;
                mouse.ty = e.clientY - rect.top;
            });

            hero.addEventListener('mouseleave', function () {
                mouse.tx = -9999;
                mouse.ty = -9999;
            });
        }

        let resizeTimer;
        window.addEventListener('resize', function () {
            clearTimeout(resizeTimer);
            resizeTimer = setTimeout(function () {
                resize();
            }, 150);
        });

        resize();
        requestAnimationFrame(frame);
    })();

});
    