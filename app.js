import { profile, activities, reflection, pages, pageFromHash, activityFromHash } from './content.js';

const main = document.querySelector('main');
const audio = document.querySelector('#home-audio');
const dialog = document.querySelector('#entry-dialog');
const menu = document.querySelector('.menu-toggle');
const nav = document.querySelector('#main-nav');

function escapeHtml(value = '') {
  return value
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#39;');
}

function photoMarkup(src, label, enlarge = false) {
  if (!src) return '<div class="photo-placeholder">Photo to be added</div>';
  const image = `<img src="${escapeHtml(src)}" alt="${escapeHtml(label)}">`;
  return enlarge
    ? `<button class="portrait-button" type="button" data-photo aria-label="Enlarge ${escapeHtml(label)}">${image}</button>`
    : image;
}

const icon = (name, className = '') =>
  `<img class="icon ${className}" src="./assets/icons/${name}.svg" alt="" width="18" height="18">`;

const destinations = [
  { page: 'subject', name: 'About the Course', caption: 'Technology for Teaching and Learning 1 (PCK2)', featured: false },
  { page: 'activities', name: 'Activities', caption: `All ${activities.length} coursework entries in order`, featured: false },
  { page: 'reflection', name: 'Reflection', caption: 'Course takeaways and personal reflections', featured: true },
  { page: 'about', name: 'About the Author', caption: 'Student profile and background', featured: false },
];

function activityCard(entry, index) {
  const num = String(index + 1).padStart(2, '0');
  return `<article class="work-card">
    <div class="work-body">
      <div class="work-card-top">
        <span class="work-pill">Activity ${num}</span>
        ${entry.mediaLabel ? `<span class="media-badge">${escapeHtml(entry.mediaLabel)}</span>` : ''}
      </div>
      ${entry.date ? `<p class="entry-meta">${escapeHtml(entry.date)}</p>` : ''}
      <h3><a href="#activity/${escapeHtml(entry.id)}">${escapeHtml(entry.title)}</a></h3>
      <p>${escapeHtml(entry.description)}</p>
      <div class="work-footer">
        <a class="text-link" href="#activity/${escapeHtml(entry.id)}">Open Activity ${icon('arrow-right')}</a>
        <span class="work-folio">Page ${num}</span>
      </div>
    </div>
  </article>`;
}

function homePage() {
  const trackLabel = escapeHtml(profile.audioTitle || 'Background Music');
  return `<div class="wrap sheet-stack">
    <section id="home" class="editorial-sheet aura-hero">
      <h1 class="aura-headline">
        <span class="aura-greeting">Hi I’m Karen</span>
        <span class="aura-role">Future Educator</span>
      </h1>
      <div class="aura-grid">
        <div class="aura-left">
          ${
            profile.audio
              ? `<div class="aura-music-box">
                  <button id="music-toggle" class="music-toggle" type="button" aria-pressed="false">
                    ${icon('play')}
                    <span>Play · ${trackLabel}</span>
                    <span class="sound-bars" aria-hidden="true"><i></i><i></i><i></i><i></i></span>
                  </button>
                  <p id="music-error" class="music-error" role="status" hidden>Music couldn’t play. Please try again.</p>
                </div>`
              : ''
          }
        </div>
        <div class="aura-portrait-wrap">
          <img class="aura-portrait" src="${escapeHtml(profile.cutoutPhoto || profile.photo)}" alt="${escapeHtml(profile.name)}">
        </div>
        <div class="aura-right">
          <p class="aura-blurb">${escapeHtml(profile.intro)}</p>
          <a class="aura-cta" href="#activities">${icon('arrow-right')}<span>Explore Activities</span></a>
        </div>
      </div>
    </section>

    <section id="journey" class="editorial-sheet toc-sheet">
      <div class="toc-intro">
        <span class="black-quarter-circle" aria-hidden="true"></span>
        <div class="toc-intro-copy">
          <h2 class="toc-title">Table of<br>Content</h2>
          <p>Browse the sections of this e-portfolio.</p>
        </div>
      </div>
      <div class="toc-panel">
        <div class="toc-grid">
          ${destinations
            .map(
              (d, i) => `<a class="toc-item${d.featured ? ' is-featured' : ''}" href="#${d.page}">
                <strong>${d.name}</strong>
                <p>${d.caption}</p>
                <span class="toc-num">${String(i + 1).padStart(2, '0')}</span>
              </a>`
            )
            .join('')}
        </div>
        <span class="page-folio">Page 01</span>
      </div>
    </section>

    <section class="works-section">
      <div class="works-heading">
        <div>
          <small>Selected Coursework</small>
          <h2>Featured Activities</h2>
        </div>
        <a class="btn-outline" href="#activities">View all ${activities.length} activities ${icon('arrow-right')}</a>
      </div>
      <div class="work-grid">${activities.slice(0, 3).map(activityCard).join('')}</div>
    </section>
  </div>`;
}

function pageHeading(tag, title, text) {
  return `<div class="editorial-sheet page-sheet-header">
    <div class="page-header-sky">
      <a class="breadcrumb" href="#home">${icon('arrow-left')} Back to Home</a>
      <h1>${title}</h1>
      <p>${text}</p>
    </div>
    <div class="page-header-accent" aria-hidden="true">
      <span class="black-quarter-circle"></span>
      <span class="page-header-tag">${tag}</span>
    </div>
  </div>`;
}

function subjectPage() {
  const paragraphs = Array.isArray(profile.subjectParagraphs) && profile.subjectParagraphs.length
    ? profile.subjectParagraphs
    : profile.subjectDescription
      ? [profile.subjectDescription]
      : [];
  const courseMeta = Array.isArray(profile.courseMeta) ? profile.courseMeta : [];
  return `<div class="wrap sheet-stack">
    ${pageHeading('Section 01', 'About the Course', 'Course focus and background behind the activities in this e-portfolio.')}
    <section class="subject-grid" aria-label="About the course">
      <article class="editorial-sheet subject-card">
        <span class="work-pill">Course Details</span>
        <h2>${escapeHtml(profile.subject || 'Course Information')}</h2>
        ${paragraphs.map(text => `<p>${escapeHtml(text)}</p>`).join('')}
        ${
          courseMeta.length
            ? `<ul class="course-meta-list">
                ${courseMeta.map(item => `<li>${icon(item.icon)}<span>${escapeHtml(item.text)}</span></li>`).join('')}
              </ul>`
            : ''
        }
      </article>
      <article class="editorial-sheet subject-card">
        <span class="work-pill">${activities.length} Entries</span>
        <h2>Coursework</h2>
        <p>Browse all ${activities.length} compiled outputs and learning activities in order.</p>
        <a class="btn-black" href="#activities">Explore Activities ${icon('arrow-right')}</a>
      </article>
    </section>
  </div>`;
}

function activitiesPage() {
  return `<div class="wrap sheet-stack">
    ${pageHeading('Section 02', 'Activities', 'A complete collection of coursework outputs, hands-on tasks, and classroom experiences.')}
    <div class="collection-bar">
      <span>${icon('book-open')} All Activities <strong>${activities.length}</strong></span>
      <p>Select any card to open the full activity details and documentation.</p>
    </div>
    <section class="work-grid" aria-label="Activity collection">
      ${activities.map(activityCard).join('') || '<p>No activities added yet.</p>'}
    </section>
    <div class="page-next">
      <a class="btn-outline" href="#reflection">Course Reflection ${icon('arrow-right')}</a>
    </div>
  </div>`;
}

function reflectionPage() {
  return `<div class="wrap sheet-stack">
    ${pageHeading('Section 03', 'Reflection', reflection.subtitle)}
    <article class="editorial-sheet reflection-sheet">
      <div class="reflection-body">
        <span class="work-pill">${escapeHtml(reflection.title)}</span>
        <div class="reflection-paragraphs">
          ${reflection.paragraphs.map(paragraph => `<p>${escapeHtml(paragraph)}</p>`).join('')}
        </div>
        <div class="reflection-signoff">
          <div>
            <strong>${escapeHtml(profile.name)}</strong>
            <span>BTLED-HE 3A · Home Economics</span>
          </div>
          <div class="reflection-actions">
            <a class="btn-outline" href="#activities">Explore Activities ${icon('arrow-right')}</a>
            <a class="btn-black" href="#about">About the Author ${icon('arrow-right')}</a>
          </div>
        </div>
      </div>
    </article>
  </div>`;
}

function aboutPage() {
  const gallery = Array.isArray(profile.aboutGallery) ? profile.aboutGallery : [];
  return `<div class="wrap sheet-stack">
    ${pageHeading('Section 04', 'About the Author', 'Sharing coursework, projects, and learning milestones.')}
    <section class="editorial-sheet about-sheet">
      <div class="about-layout">
        <div class="about-portrait">${photoMarkup(profile.photo, profile.name, false)}</div>
        <div class="about-copy">
          <span class="name-ribbon">Student Profile</span>
          <h2>${escapeHtml(profile.name)}</h2>
          ${profile.course ? `<p class="degree-badge">${escapeHtml(profile.course)}</p>` : ''}
          <p>${escapeHtml(profile.bio)}</p>
          <a class="btn-black" href="#activities">View Activities ${icon('arrow-right')}</a>
        </div>
      </div>
    </section>
    ${
      gallery.length
        ? `<section class="editorial-sheet about-gallery-sheet" aria-label="Author photo gallery">
            <div class="about-gallery-head">
              <span class="work-pill">Snapshots</span>
              <h2>Moments &amp; Portraits</h2>
              <p>A closer look at Karen’s personal snapshots and portrait highlights.</p>
            </div>
            <div class="curved-strip">
              ${gallery
                .map(
                  (item, i) => `<figure class="curved-card" data-curve-slot="${i}">
                    ${photoMarkup(item.src, item.label || profile.name, true)}
                  </figure>`
                )
                .join('')}
            </div>
          </section>`
        : ''
    }
  </div>`;
}

function renderActivityMedia(entry) {
  const items = Array.isArray(entry.media) ? entry.media : [];
  if (!items.length) {
    return `<div class="activity-detail-photo">${photoMarkup(entry.photo, entry.title, true)}</div>`;
  }

  const images = items.filter(item => item.type === 'image');
  const videos = items.filter(item => item.type === 'video');
  const driveVideos = items.filter(item => item.type === 'drive-video');
  const pdfs = items.filter(item => item.type === 'pdf');
  const pptxs = items.filter(item => item.type === 'pptx');
  const links = items.filter(item => item.type === 'link');

  const isSlideDeck = pptxs.length > 0 && images.length > 1;
  const isPdfDeck = pdfs.length > 0 && images.length > 0;
  const itemUnit = isSlideDeck ? 'slide' : isPdfDeck ? 'page' : 'photo';
  const carouselClass = isSlideDeck ? ' is-slides' : isPdfDeck ? ' is-document' : '';

  const parts = [];

  if (images.length === 1 && !isPdfDeck) {
    parts.push(`<div class="activity-detail-photo">${photoMarkup(images[0].src, images[0].label || entry.title, true)}</div>`);
  } else if (images.length > 1 || (isPdfDeck && images.length > 0)) {
    parts.push(`<section class="media-carousel${carouselClass}" data-carousel tabindex="0" aria-roledescription="carousel" aria-label="${escapeHtml(entry.title)} ${itemUnit}s">
      <div class="carousel-stage">
        <span class="carousel-counter" data-carousel-counter>1 / ${images.length}</span>
        <div class="carousel-track">
          ${images
            .map(
              (img, i) => `<div class="carousel-slide${i === 0 ? ' is-active' : ''}" data-slide-index="${i}"${i === 0 ? '' : ' aria-hidden="true"'}>
                ${photoMarkup(img.src, img.label || entry.title, true)}
              </div>`
            )
            .join('')}
        </div>
        ${images.length > 1 ? `<button class="carousel-nav prev" type="button" data-carousel-prev aria-label="Previous ${itemUnit}">${icon('arrow-left')}</button>
        <button class="carousel-nav next" type="button" data-carousel-next aria-label="Next ${itemUnit}">${icon('arrow-right')}</button>` : ''}
      </div>
      ${images.length > 1 ? `<div class="carousel-bar">
        <div class="carousel-dots" role="tablist" aria-label="${isSlideDeck ? 'Presentation slides' : isPdfDeck ? 'Document pages' : 'Photo slides'}">
          ${images
            .map(
              (_, i) => `<button class="carousel-dot${i === 0 ? ' is-active' : ''}" type="button" data-carousel-goto="${i}" aria-label="View ${itemUnit} ${i + 1}" aria-pressed="${i === 0 ? 'true' : 'false'}"></button>`
            )
            .join('')}
        </div>
      </div>
      <div class="carousel-thumbs">
        ${images
          .map(
            (img, i) => `<button class="carousel-thumb${i === 0 ? ' is-active' : ''}" type="button" data-carousel-goto="${i}" aria-label="Select ${itemUnit} ${i + 1}" aria-pressed="${i === 0 ? 'true' : 'false'}"><img src="${escapeHtml(img.src)}" alt=""></button>`
          )
          .join('')}
      </div>` : ''}
    </section>`);
  }

  videos.forEach(vid => {
    parts.push(`<figure class="media-card video-card">
      <video class="activity-video" controls playsinline preload="metadata">
        <source src="${escapeHtml(vid.src)}" type="video/mp4">
      </video>
      <figcaption>${escapeHtml(vid.label || 'Activity Video')}</figcaption>
    </figure>`);
  });

  driveVideos.forEach(vid => {
    parts.push(`<div class="media-card video-card">
      <div class="media-card-head">
        <span class="media-type-tag">Video Advocacy</span>
        <strong>${escapeHtml(vid.label || 'Activity Video')}</strong>
      </div>
      <iframe class="drive-video-frame" src="${escapeHtml(vid.embedSrc)}" title="${escapeHtml(vid.label || entry.title)}" allow="autoplay; fullscreen" allowfullscreen></iframe>
      <div class="media-actions">
        <a class="btn-outline" href="${escapeHtml(vid.src)}" target="_blank" rel="noopener noreferrer">Open in Google Drive ${icon('arrow-up-right')}</a>
      </div>
    </div>`);
  });

  pdfs.forEach(pdf => {
    if (isPdfDeck) {
      parts.push(`<div class="media-card pdf-card">
        <span class="media-type-tag">PDF Document</span>
        <h3>${escapeHtml(pdf.label || 'Document')}</h3>
        ${pdf.meta ? `<p>${escapeHtml(pdf.meta)}</p>` : ''}
        <div class="media-actions">
          <a class="btn-black" href="${escapeHtml(pdf.src)}" target="_blank" rel="noopener noreferrer">Open Full PDF ${icon('arrow-up-right')}</a>
          <a class="btn-outline" href="${escapeHtml(pdf.src)}" download>Download PDF ${icon('download-simple')}</a>
        </div>
      </div>`);
    } else {
      parts.push(`<div class="media-card pdf-card">
        <div class="media-card-head">
          <span class="media-type-tag">PDF</span>
          <strong>${escapeHtml(pdf.label || 'Document')}</strong>
        </div>
        <iframe class="pdf-viewer" src="${escapeHtml(pdf.src)}" title="${escapeHtml(pdf.label || entry.title)}"></iframe>
        <div class="media-actions">
          <a class="btn-black" href="${escapeHtml(pdf.src)}" target="_blank" rel="noopener noreferrer">Open PDF ${icon('arrow-up-right')}</a>
          <a class="btn-outline" href="${escapeHtml(pdf.src)}" download>Download ${icon('download-simple')}</a>
        </div>
      </div>`);
    }
  });

  pptxs.forEach(deck => {
    parts.push(`<div class="media-card pptx-card">
      <span class="media-type-tag">PowerPoint (.pptx)</span>
      <h3>${escapeHtml(deck.label)}</h3>
      ${deck.meta ? `<p>${escapeHtml(deck.meta)}</p>` : ''}
      <div class="media-actions">
        ${
          deck.slidesUrl
            ? `<a class="btn-black" href="${escapeHtml(deck.slidesUrl)}" target="_blank" rel="noopener noreferrer">Open in Google Slides ${icon('arrow-up-right')}</a>
               <a class="btn-outline" href="${escapeHtml(deck.src)}" download>Download (.pptx) ${icon('download-simple')}</a>`
            : `<a class="btn-black" href="${escapeHtml(deck.src)}" download>Download PowerPoint (.pptx) ${icon('download-simple')}</a>`
        }
      </div>
    </div>`);
  });

  links.forEach(item => {
    parts.push(`<div class="media-card app-link-card">
      <span class="media-type-tag">${escapeHtml(item.tag || 'Live Web App')}</span>
      <h3>${escapeHtml(item.label)}</h3>
      <p class="app-url">${escapeHtml(item.meta || item.src)}</p>
      <div class="media-actions">
        <a class="btn-black" href="${escapeHtml(item.src)}" target="_blank" rel="noopener noreferrer">${escapeHtml(item.buttonLabel || 'Open Live App')} ${icon('arrow-up-right')}</a>
      </div>
    </div>`);
  });

  return `<div class="activity-media-stack">${parts.join('')}</div>`;
}

function activityPage(entry) {
  const idx = activities.indexOf(entry);
  const prev = idx > 0 ? activities[idx - 1] : null;
  const next = idx < activities.length - 1 ? activities[idx + 1] : null;
  const hasReflection = Boolean(entry.reflection);

  return `<div class="wrap">
    <div class="detail-topbar">
      <a class="breadcrumb" href="#activities">${icon('arrow-left')} Back to Activities</a>
    </div>
    <article class="editorial-sheet work-detail-sheet">
      <div class="activity-detail">
        ${renderActivityMedia(entry)}
        <div class="activity-detail-copy">
          ${
            hasReflection
              ? `<fieldset class="activity-tabs"><legend class="sr-only">Activity details</legend><label><input class="sr-only" type="radio" name="activity-section" value="about" checked><span id="about-tab-label">About this activity</span></label><label><input class="sr-only" type="radio" name="activity-section" value="reflection"><span id="reflection-tab-label">Reflection</span></label></fieldset>`
              : ''
          }
          <span class="work-pill">Activity ${String(idx + 1).padStart(2, '0')}</span>
          <h1>${escapeHtml(entry.title)}</h1>
          ${entry.subtitle ? `<p class="activity-subtitle">${escapeHtml(entry.subtitle)}</p>` : ''}
          ${entry.date ? `<p class="entry-meta">${escapeHtml(entry.date)}</p>` : ''}
          <section class="activity-panel about-panel"${hasReflection ? ' aria-labelledby="about-tab-label"' : ''}>
            ${String(entry.description || '')
              .split(/\n\n+/)
              .filter(Boolean)
              .map(p => `<p>${escapeHtml(p)}</p>`)
              .join('')}
          </section>
          ${
            hasReflection
              ? `<section class="activity-panel reflection-panel" aria-labelledby="reflection-tab-label"><h2>Reflection</h2><p>${escapeHtml(entry.reflection)}</p></section>`
              : ''
          }
        </div>
      </div>
    </article>
    ${
      prev || next
        ? `<nav class="detail-pager" aria-label="Activity navigation">
            ${prev ? `<a href="#activity/${escapeHtml(prev.id)}">${icon('arrow-left')} Previous: Activity ${String(idx).padStart(2, '0')}</a>` : '<span></span>'}
            ${next ? `<a href="#activity/${escapeHtml(next.id)}">Next: Activity ${String(idx + 2).padStart(2, '0')} ${icon('arrow-right')}</a>` : '<span></span>'}
          </nav>`
        : ''
    }
  </div>`;
}

const templates = { home: homePage, subject: subjectPage, activities: activitiesPage, reflection: reflectionPage, about: aboutPage };
let currentPage;

function closeMenu() {
  nav.classList.remove('is-open');
  menu.setAttribute('aria-expanded', 'false');
  menu.setAttribute('aria-label', 'Open navigation');
}

function updateMusicButton() {
  const button = document.querySelector('#music-toggle');
  if (!button) return;
  const playing = !audio.paused;
  const trackLabel = escapeHtml(profile.audioTitle || 'Background Music');
  button.setAttribute('aria-pressed', String(playing));
  button.classList.toggle('is-playing', playing);
  button.innerHTML = `${icon(playing ? 'pause' : 'play')}<span>${playing ? 'Pause' : 'Play'} · ${trackLabel}</span><span class="sound-bars" aria-hidden="true"><i></i><i></i><i></i><i></i></span>`;
}

function render({ initial = false } = {}) {
  const page = location.hash === '#journey' ? 'home' : pageFromHash(location.hash);
  const entry = activityFromHash(location.hash);
  const view = entry ? `activity/${escapeHtml(entry.id)}` : page;
  if (view === currentPage) {
    if (location.hash !== '#journey' && !initial) {
      closeMenu();
      main.focus({ preventScroll: true });
      window.scrollTo({ top: 0, behavior: 'instant' });
    }
    return;
  }
  audio.pause();
  audio.currentTime = 0;
  document.querySelector('#audio-status').textContent = '';
  if (dialog.open) dialog.close();
  currentPage = view;
  main.innerHTML = entry ? activityPage(entry) : templates[page]();
  document.title = `${entry ? entry.title : pages[page]} | ${profile.name}`;
  document.querySelectorAll('[data-page]').forEach(link => {
    if (link.dataset.page === page) link.setAttribute('aria-current', 'page');
    else link.removeAttribute('aria-current');
  });
  updateMusicButton();
  closeMenu();
  if (!initial) main.focus({ preventScroll: true });
  if (location.hash === '#journey') document.querySelector('#journey')?.scrollIntoView({ behavior: 'instant' });
  else if (!initial) window.scrollTo({ top: 0, behavior: 'instant' });
}

function openPhoto(image) {
  document.querySelector('#dialog-content').innerHTML = `<button class="dialog-close" aria-label="Close photo">${icon('x')}</button><h2 id="dialog-title" class="sr-only">Photo preview</h2><img class="enlarged-photo" src="${escapeHtml(image.src)}" alt="${escapeHtml(image.alt)}">`;
  dialog.className = 'photo-dialog';
  dialog.showModal();
}

function setCarouselSlide(carousel, targetIndex) {
  const slides = [...carousel.querySelectorAll('.carousel-slide')];
  if (!slides.length) return;
  const index = ((targetIndex % slides.length) + slides.length) % slides.length;
  slides.forEach((slide, i) => {
    const active = i === index;
    slide.classList.toggle('is-active', active);
    if (active) slide.removeAttribute('aria-hidden');
    else slide.setAttribute('aria-hidden', 'true');
  });
  carousel.querySelectorAll('[data-carousel-goto]').forEach(btn => {
    const active = Number(btn.dataset.carouselGoto) === index;
    btn.classList.toggle('is-active', active);
    btn.setAttribute('aria-pressed', String(active));
  });
  const counter = carousel.querySelector('[data-carousel-counter]');
  if (counter) counter.textContent = `${index + 1} / ${slides.length}`;
}

function getActiveSlideIndex(carousel) {
  const slides = [...carousel.querySelectorAll('.carousel-slide')];
  const idx = slides.findIndex(slide => slide.classList.contains('is-active'));
  return idx >= 0 ? idx : 0;
}

main.addEventListener('click', async event => {
  if (event.target.closest('#music-toggle')) {
    if (audio.paused) {
      try {
        await audio.play();
        document.querySelector('#audio-status').textContent = 'Homepage music playing.';
        document.querySelector('#music-error')?.setAttribute('hidden', '');
      } catch {
        if (currentPage === 'home') document.querySelector('#music-error')?.removeAttribute('hidden');
      }
    } else {
      audio.pause();
    }
    updateMusicButton();
    return;
  }

  const prevBtn = event.target.closest('[data-carousel-prev]');
  if (prevBtn) {
    const carousel = prevBtn.closest('[data-carousel]');
    if (carousel) setCarouselSlide(carousel, getActiveSlideIndex(carousel) - 1);
    return;
  }

  const nextBtn = event.target.closest('[data-carousel-next]');
  if (nextBtn) {
    const carousel = nextBtn.closest('[data-carousel]');
    if (carousel) setCarouselSlide(carousel, getActiveSlideIndex(carousel) + 1);
    return;
  }

  const gotoBtn = event.target.closest('[data-carousel-goto]');
  if (gotoBtn) {
    const carousel = gotoBtn.closest('[data-carousel]');
    if (carousel) setCarouselSlide(carousel, Number(gotoBtn.dataset.carouselGoto));
    return;
  }

  const photoButton = event.target.closest('[data-photo]');
  if (photoButton) openPhoto(photoButton.querySelector('img'));
});

main.addEventListener('keydown', event => {
  const carousel = event.target.closest('[data-carousel]');
  if (!carousel) return;
  if (event.key === 'ArrowLeft') {
    event.preventDefault();
    setCarouselSlide(carousel, getActiveSlideIndex(carousel) - 1);
  } else if (event.key === 'ArrowRight') {
    event.preventDefault();
    setCarouselSlide(carousel, getActiveSlideIndex(carousel) + 1);
  }
});

let swipeStartX = null;
main.addEventListener(
  'touchstart',
  event => {
    if (event.target.closest('.carousel-stage') && event.touches.length === 1) {
      swipeStartX = event.touches[0].clientX;
    } else {
      swipeStartX = null;
    }
  },
  { passive: true }
);

main.addEventListener(
  'touchend',
  event => {
    if (swipeStartX === null) return;
    const carousel = event.target.closest('.carousel-stage')?.closest('[data-carousel]');
    if (carousel && event.changedTouches.length === 1) {
      const delta = event.changedTouches[0].clientX - swipeStartX;
      if (Math.abs(delta) >= 40) {
        setCarouselSlide(carousel, getActiveSlideIndex(carousel) + (delta < 0 ? 1 : -1));
      }
    }
    swipeStartX = null;
  },
  { passive: true }
);

dialog.addEventListener('click', event => {
  if (event.target === dialog || event.target.closest('.dialog-close')) dialog.close();
});

dialog.addEventListener('close', () => {
  document.querySelector('#dialog-content').innerHTML = '';
});

menu.addEventListener('click', () => {
  const expanded = menu.getAttribute('aria-expanded') !== 'true';
  menu.setAttribute('aria-expanded', String(expanded));
  menu.setAttribute('aria-label', expanded ? 'Close navigation' : 'Open navigation');
  nav.classList.toggle('is-open', expanded);
});

nav.addEventListener('click', event => {
  if (event.target.closest('a')) {
    closeMenu();
    main.focus({ preventScroll: true });
  }
});

document.addEventListener('keydown', event => {
  if (event.key === 'Escape' && nav.classList.contains('is-open')) {
    closeMenu();
    menu.focus();
  }
});

audio.addEventListener('pause', updateMusicButton);
audio.addEventListener('play', updateMusicButton);

window.addEventListener('hashchange', () => render());

document.querySelector('.skip-link').addEventListener('click', event => {
  event.preventDefault();
  main.focus();
  main.scrollIntoView();
});

document.querySelector('#year').textContent = new Date().getFullYear();
document.querySelectorAll('[data-brand]').forEach(label => {
  label.textContent = profile.brand;
});
document.querySelector('#student-name').textContent = profile.name;
if (profile.audio) audio.src = profile.audio;
render({ initial: true });
