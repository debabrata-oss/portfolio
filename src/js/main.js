/**
 * main.js — Portfolio frontend logic
 *
 * PHASE TOGGLE: to move from Phase 1 (static JSON) to Phase 2 (backend API),
 * swap the DATA_URL constant below. No other changes are needed.
 */

// Phase 1: static file baked into the Docker image at build time
const DATA_URL = '/data/projects.json';

// Phase 2: uncomment and delete the line above when the backend API is ready
// const DATA_URL = '/api/projects';

const SKILLS = [
  'Docker',
  'Kubernetes',
  'CI/CD',
  'Linux',
  'Git',
  'GitHub Actions',
  'Nginx',
];

// ── SKILLS ────────────────────────────────────────────────────────────────────
function renderSkills() {
  const list = document.getElementById('skills-list');
  if (!list) return;
  list.innerHTML = SKILLS
    .map(s => `<li class="skill-item">${escapeHtml(s)}</li>`)
    .join('');
}

// ── PROJECT CARD ──────────────────────────────────────────────────────────────
function buildCard(project) {
  const description = project.description
    ? `<p class="project-description">${escapeHtml(project.description)}</p>`
    : `<p class="project-description" style="font-style:italic;opacity:0.45">no description</p>`;

  const language = project.language
    ? `<span><span class="lang-dot"></span>${escapeHtml(project.language)}</span>`
    : '';

  const stars = project.stargazers_count > 0
    ? `<span>&#9733; ${project.stargazers_count}</span>`
    : '';

  const topics = project.topics && project.topics.length
    ? `<div class="project-topics">${project.topics
        .map(t => `<span class="topic-tag">${escapeHtml(t)}</span>`)
        .join('')}</div>`
    : '';

  return `
    <a href="${escapeHtml(project.html_url)}"
       target="_blank"
       rel="noopener noreferrer"
       class="project-card"
       aria-label="${escapeHtml(project.name)} on GitHub">
      <span class="project-name">${escapeHtml(project.name)}</span>
      ${description}
      ${topics}
      <div class="project-meta">${language}${stars}</div>
    </a>`;
}

// ── PROJECTS ──────────────────────────────────────────────────────────────────
async function renderProjects() {
  const grid = document.getElementById('projects-grid');
  if (!grid) return;

  try {
    const res = await fetch(DATA_URL);
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const data = await res.json();
    const projects = data.projects || [];

    if (projects.length === 0) {
      grid.innerHTML = '<p class="loading-text">no public repos found.</p>';
      return;
    }

    grid.innerHTML = projects.map(buildCard).join('');
  } catch (err) {
    grid.innerHTML = `<p class="loading-text">could not load projects (${escapeHtml(err.message)}).</p>`;
    console.error('[portfolio] project fetch failed:', err);
  }
}

// ── UTILS ─────────────────────────────────────────────────────────────────────
function escapeHtml(str) {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

// ── INIT ──────────────────────────────────────────────────────────────────────
document.addEventListener('DOMContentLoaded', () => {
  renderSkills();
  renderProjects();
});
