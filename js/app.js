const dataFiles = ['profile', 'projects', 'skills', 'experience', 'certificates', 'events', 'contact'];
const html = value => String(value ?? '').replace(/[&<>"']/g, char => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[char]));
const safeUrl = value => {
  try { const url = new URL(value, window.location.href); return ['http:', 'https:', 'mailto:'].includes(url.protocol) ? url.href : ''; }
  catch { return ''; }
};
let data = {};
let selectedProject = 0;
let openShot = null;

async function loadPortfolioData() {
  const values = await Promise.all(dataFiles.map(async name => {
    const response = await fetch(`data/${name}.json`);
    if (!response.ok) throw new Error(`Could not load data/${name}.json`);
    return response.json();
  }));
  data = Object.fromEntries(dataFiles.map((name, index) => [name, values[index]]));
}

function setView(viewName, options = {}) {
  const buttons = [...document.querySelectorAll('[data-view]')];
  const panels = [...document.querySelectorAll('[data-panel]')];
  if (!panels.some(panel => panel.dataset.panel === viewName)) return;
  panels.forEach(panel => {
    const active = panel.dataset.panel === viewName;
    panel.hidden = !active;
    panel.classList.toggle('is-visible', active);
  });
  buttons.forEach(button => {
    const active = button.dataset.view === viewName;
    button.classList.toggle('is-active', active);
    if (active) button.setAttribute('aria-current', 'page');
    else button.removeAttribute('aria-current');
  });
  document.body.dataset.view = viewName;
  document.querySelector('.primary-nav').classList.remove('is-open');
  document.querySelector('.menu-toggle').setAttribute('aria-expanded', 'false');
  document.querySelector('.menu-toggle').setAttribute('aria-label', 'Open navigation');
  if (!options.keepFocus) document.querySelector(`[data-panel="${viewName}"] .view-heading h1, [data-panel="${viewName}"] h1`)?.focus({ preventScroll: true });
}

function renderProjectList() {
  const list = document.querySelector('#project-list');
  list.innerHTML = data.projects.map((project, index) => `
    <button class="project-row${index === selectedProject ? ' is-selected' : ''}" type="button" role="option" aria-selected="${index === selectedProject}" data-project-index="${index}">
      <span class="project-mark" aria-hidden="true"></span><span class="project-number">${String(index + 1).padStart(2, '0')}</span><span class="project-row-text"><strong>${html(project.title)}</strong><small>${html(project.shortDescription || project.description)}</small></span>
    </button>`).join('');
  list.querySelectorAll('[data-project-index]').forEach(button => button.addEventListener('click', () => {
    selectedProject = Number(button.dataset.projectIndex);
    openShot = null;
    renderProjectList();
    renderProjectDetail();
    if (window.matchMedia('(max-width: 760px)').matches) document.querySelector('#project-detail').scrollIntoView({ behavior: 'smooth', block: 'start' });
  }));
}

function projectLinkKind(link) {
  const label = String(link.label || '').toLowerCase();
  const type = String(link.type || '').toLowerCase();
  if (type === 'github' || label.includes('github')) return 'github';
  if (type === 'live' || /live|demo/.test(label)) return 'live';
  if (type === 'docs' || label.includes('doc')) return 'docs';
  return '';
}

function renderProjectLinks(project) {
  const available = (project.links || []).filter(link => safeUrl(link.url));
  const order = [['github', 'GitHub'], ['live', 'Live'], ['docs', 'Documentation']];
  return order.map(([kind, label]) => {
    const match = available.find(link => projectLinkKind(link) === kind);
    if (!match) return '';
    return `<a class="project-external-link" href="${html(safeUrl(match.url))}" target="_blank" rel="noopener noreferrer"><span>${label}</span><span aria-hidden="true">↗</span></a>`;
  }).join('');
}

function projectImages(project) {
  const listed = (project.images || []).map(item => {
    if (typeof item === 'string') return { src: item.trim(), alt: project.imageAlt || `${project.title} screenshot` };
    return { src: String(item.src || '').trim(), alt: item.alt || project.imageAlt || `${project.title} screenshot` };
  }).filter(item => item.src);
  if (listed.length) return listed;
  const single = String(project.image || '').trim();
  return single ? [{ src: single, alt: project.imageAlt || `${project.title} screenshot` }] : [];
}

function renderShot() {
  const node = document.querySelector('#shot-lightbox');
  if (!node) return;
  const images = data.projects?.[selectedProject] ? projectImages(data.projects[selectedProject]) : [];
  const shot = images[openShot];
  if (!shot) {
    node.hidden = true;
    node.innerHTML = '';
    return;
  }
  node.hidden = false;
  node.innerHTML = `<button type="button" class="shot-close" data-close-shot>Close</button><img data-shot-frame src="${html(shot.src)}" alt="${html(shot.alt)}">`;
  node.onclick = event => {
    if (event.target.closest('[data-shot-frame]')) return;
    closeShot();
  };
}

function closeShot() {
  openShot = null;
  renderShot();
}

function renderProjectDetail() {
  const project = data.projects[selectedProject];
  if (!project) return;
  const tags = (project.technologies || []).map(tag => `<span class="tech-tag">${html(tag)}</span>`).join('');
  const links = renderProjectLinks(project);
  const images = projectImages(project);
  const imageBlock = images.length ? `<div class="project-shots">${images.map((image, index) => `<button type="button" class="shot-thumb" data-shot="${index}" aria-label="Open ${html(image.alt)}"><img src="${html(image.src)}" alt=""></button>`).join('')}</div>` : '';
  const foot = `${links ? `<div class="project-links">${links}</div>` : ''}${imageBlock}`;
  document.querySelector('#project-detail').innerHTML = `
    <div class="detail-copy">
      <div class="detail-meta"><span>PROJECT / ${String(selectedProject + 1).padStart(2, '0')}</span></div>
      <h2>${html(project.title)}</h2>
      <p class="detail-description">${html(project.description)}</p>
      <div class="tech-tags">${tags}</div>
      ${foot ? `<div class="detail-foot">${foot}</div>` : ''}
    </div>`;
  document.querySelectorAll('[data-shot]').forEach(button => button.addEventListener('click', () => {
    openShot = Number(button.dataset.shot);
    renderShot();
  }));
  renderShot();
}

function renderSkills() {
  document.querySelector('#stack-grid').innerHTML = data.skills.map((group, index) => `
    <article class="stack-group"><span class="stack-index">${String(index + 1).padStart(2, '0')}</span><h2>${html(group.name)}</h2><div class="stack-items">${group.items.map(item => `<span>${html(item)}</span>`).join('')}</div></article>`).join('');
}

function renderAbout() {
  const profile = data.profile;
  document.querySelectorAll('[data-profile="name"]').forEach(node => node.textContent = profile.name);
  document.querySelectorAll('[data-profile="cubeName"]').forEach(node => node.textContent = profile.cubeName || profile.name);
  document.querySelectorAll('[data-profile="cubeWord"]').forEach(node => node.textContent = profile.cubeWord || '');
  document.querySelectorAll('[data-profile="title"]').forEach(node => node.textContent = profile.title);
  document.querySelectorAll('[data-profile="about"]').forEach(node => node.textContent = profile.about);
  document.querySelectorAll('[data-profile="summary"]').forEach(node => node.textContent = profile.summary);
  document.querySelectorAll('[data-profile="buildingTitle"]').forEach(node => node.textContent = profile.buildingTitle || '');
  document.querySelectorAll('[data-profile="buildingSubtitle"]').forEach(node => node.textContent = profile.buildingSubtitle || '');
  const headline = document.querySelector('[data-profile="headline"]');
  if (headline) headline.innerHTML = `${html(profile.headlineBefore)}<br>${html(profile.headlineMiddle)} <span>${html(profile.headlineAccent)}</span> ${html(profile.headlineAfter)}`;
  document.querySelector('#profile-photo').src = profile.photo;
  document.querySelector('#interest-list').innerHTML = (profile.interests || []).map(item => `<span>${html(item)}</span>`).join('');
  const focus = document.querySelector('#home-focus');
  if (focus) focus.innerHTML = (profile.interests || []).map((item, index) => `<div class="focus-item"><span>${String(index + 1).padStart(2, '0')}</span><strong>${html(item)}</strong></div>`).join('');
  const socials = [
    profile.github && { label: 'GitHub', url: profile.github, icon: 'fa-brands fa-github' },
    profile.linkedin && { label: 'LinkedIn', url: profile.linkedin, icon: 'fa-brands fa-linkedin-in' },
    profile.resume && { label: 'Resume', url: profile.resume, icon: 'fa-regular fa-file-lines' }
  ].filter(item => item && safeUrl(item.url));
  document.querySelector('#about-links').innerHTML = socials.map(item => `<a href="${html(safeUrl(item.url))}" target="_blank" rel="noopener noreferrer"><i class="${item.icon}" aria-hidden="true"></i>${html(item.label)} <span aria-hidden="true">↗</span></a>`).join('');
}

function renderExperience() {
  document.querySelector('#experience-list').innerHTML = data.experience.map(item => `
    <article class="timeline-item"><span class="timeline-date">${html(item.date)}</span><div><h2>${html(item.role)}</h2><p class="timeline-company">${html(item.company)}</p><ul>${item.responsibilities.map(text => `<li>${html(text)}</li>`).join('')}</ul></div></article>`).join('');
}

function renderCertificates() {
  document.querySelector('#certificate-list').innerHTML = data.certificates.map(item => {
    const url = item.link ? safeUrl(item.link.url) : '';
    const validLink = item.link?.url && item.link.url !== '#' && url;
    return `<article class="credential-item"><span class="credential-mark" aria-hidden="true">♛</span><div><h2>${html(item.title)}</h2><p>${html(item.issuer)} <span>·</span> ${html(item.date)}</p>${(item.skills || []).length ? `<div class="credential-skills">${item.skills.map(skill => `<span>${html(skill)}</span>`).join('')}</div>` : ''}</div>${validLink ? `<a href="${html(url)}" target="_blank" rel="noopener noreferrer" aria-label="${html(item.link.label || `View ${item.title}`)}">View credential <span aria-hidden="true">↗</span></a>` : ''}</article>`;
  }).join('');
}

function renderEvents() {
  document.querySelector('#event-list').innerHTML = data.events.map(item => `
    <article class="timeline-item event-item"><span class="timeline-date">${html(item.date || 'EVENT')}</span><div><h2>${html(item.title)}</h2><p>${html(item.description)}</p></div>${item.link && safeUrl(item.link.url) ? `<a href="${html(safeUrl(item.link.url))}" target="_blank" rel="noopener noreferrer" aria-label="More about ${html(item.title)}">↗</a>` : ''}</article>`).join('');
}

function renderContact() {
  const contact = data.contact;
  document.querySelectorAll('[data-contact-link]').forEach(link => {
    const value = contact[link.dataset.contactLink];
    const url = safeUrl(value);
    if (url) link.href = url;
    else link.remove();
  });
  document.querySelector('#hero-socials').innerHTML = (contact.heroSocials || []).filter(item => safeUrl(item.url)).map(item => `<a href="${html(safeUrl(item.url))}" target="_blank" rel="noopener noreferrer" aria-label="${html(item.name)}"><i class="${html(item.icon)}" aria-hidden="true"></i><span>${html(item.name)}</span></a>`).join('');
  const items = [
    contact.email && { label: 'Email', value: contact.email, url: `mailto:${contact.email}`, icon: 'fa-regular fa-envelope' },
    contact.linkedin && { label: 'LinkedIn', value: 'Connect professionally', url: contact.linkedin, icon: 'fa-brands fa-linkedin-in' },
    contact.github && { label: 'GitHub', value: 'Explore my repositories', url: contact.github, icon: 'fa-brands fa-github' },
    contact.location && { label: 'Location', value: contact.location, url: '', icon: 'fa-solid fa-location-dot' }
  ].filter(item => item && (!item.url || safeUrl(item.url)));
  document.querySelector('#contact-grid').innerHTML = items.map(item => `<div class="contact-card"><i class="${item.icon}" aria-hidden="true"></i><span>${html(item.label)}</span>${item.url ? `<a href="${html(safeUrl(item.url))}" ${item.url.startsWith('http') ? 'target="_blank" rel="noopener noreferrer"' : ''}>${html(item.value)} <span aria-hidden="true">↗</span></a>` : `<strong>${html(item.value)}</strong>`}</div>`).join('');
  document.querySelector('#footer-links').innerHTML = (contact.socials || []).filter(item => safeUrl(item.url)).map(item => `<a href="${html(safeUrl(item.url))}" target="_blank" rel="noopener noreferrer"><i class="${html(item.icon)}" aria-hidden="true"></i><span>${html(item.name)}</span></a>`).join('');
}

function initInteractions() {
  document.querySelectorAll('[data-view]').forEach(button => button.addEventListener('click', () => setView(button.dataset.view)));
  document.querySelectorAll('[data-view-link]').forEach(link => link.addEventListener('click', event => { event.preventDefault(); setView(link.dataset.viewLink); }));
  const menuToggle = document.querySelector('.menu-toggle');
  menuToggle.addEventListener('click', () => {
    const nav = document.querySelector('.primary-nav');
    const open = nav.classList.toggle('is-open');
    menuToggle.setAttribute('aria-expanded', String(open));
    menuToggle.setAttribute('aria-label', open ? 'Close navigation' : 'Open navigation');
  });
  document.querySelector('[data-scroll-projects]')?.addEventListener('click', () => {
    document.querySelector('#project-explorer').scrollIntoView({ behavior: 'smooth', block: 'start' });
    document.querySelector('#project-list button')?.focus({ preventScroll: true });
  });
  document.addEventListener('keydown', event => {
    if (event.key === 'Escape') {
      if (openShot !== null) {
        closeShot();
      } else if (document.querySelector('.primary-nav').classList.contains('is-open')) {
        document.querySelector('.primary-nav').classList.remove('is-open');
        menuToggle.setAttribute('aria-expanded', 'false');
        menuToggle.focus();
      }
    }
  });
}

document.addEventListener('DOMContentLoaded', async () => {
  try {
    await loadPortfolioData();
    renderProjectList();
    renderProjectDetail();
    renderSkills();
    renderAbout();
    renderExperience();
    renderCertificates();
    renderEvents();
    renderContact();
    initInteractions();
    document.querySelector('#year').textContent = new Date().getFullYear();
    setView('home', { keepFocus: true });
  } catch (error) {
    document.querySelector('#main-content').innerHTML = '<p class="load-error">Portfolio information could not be loaded. Open this folder through the local server instructions in README.md.</p>';
    console.error(error);
  }
});
