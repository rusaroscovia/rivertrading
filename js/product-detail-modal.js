(() => {
  const overlay = document.getElementById('productModal');
  if (!overlay || (overlay.querySelector('.modal-hero') && overlay.querySelector('.product-gallery'))) return;

  const baseModal = overlay.querySelector('.modal');
  if (!baseModal) return;

  const styles = document.createElement('style');
  styles.textContent = `
    .modal-overlay.open>.modal{visibility:hidden}
    .river-product-detail{position:absolute;inset:0;z-index:5;display:flex;align-items:center;justify-content:center;padding:20px;background:rgba(0,0,0,.7)}
    .river-product-dialog{position:relative;width:100%;max-width:860px;max-height:90vh;overflow-y:auto;border-radius:12px;background:#fff;box-shadow:0 24px 60px rgba(0,0,0,.3);transform:translateY(20px) scale(.97);transition:transform .3s ease}
    .river-product-detail.open .river-product-dialog{transform:none}
    .river-product-hero{height:180px;position:relative;overflow:hidden;background:linear-gradient(135deg,#2B5BA8,#3a6ec4 55%,#002b20)}
    .river-product-hero video{position:absolute;inset:0;width:100%;height:100%;object-fit:cover;display:none}
    .river-product-hero.has-video video{display:block}
    .river-product-hero-shade{position:absolute;inset:0;background:linear-gradient(90deg,rgba(0,0,0,.72),rgba(0,0,0,.18))}
    .river-product-hero-content{position:absolute;inset:0;display:flex;flex-direction:column;justify-content:flex-end;padding:24px 70px 22px 28px;color:#fff}
    .river-product-category{margin:0 0 8px;color:#ffb3a8;font-size:.72rem;font-weight:800;letter-spacing:2px;text-transform:uppercase}
    .river-product-title{margin:0;color:#fff;font:900 1.9rem/1.2 'Barlow',sans-serif;letter-spacing:-.02em}
    .river-product-video-status{position:absolute;right:12px;bottom:10px;z-index:1;color:#fff;font-size:.7rem;text-shadow:0 1px 4px #000}
    .river-product-close{position:absolute;top:14px;right:14px;z-index:3;display:flex;width:36px;height:36px;align-items:center;justify-content:center;border:0;border-radius:50%;background:rgba(255,255,255,.92);color:#222;font-size:1.2rem;cursor:pointer}
    .river-product-gallery{padding:16px 22px 0}
    .river-product-stage{position:relative;display:flex;height:250px;align-items:center;justify-content:center;overflow:hidden;border-radius:8px;background:#f5f7f6;color:#69736f}
    .river-product-stage img{display:none;width:100%;height:100%;object-fit:contain}
    .river-product-stage.has-image img{display:block}
    .river-product-stage.has-image .river-product-image-note{display:none}
    .river-product-image-note{padding:20px;text-align:center;font-size:.9rem}
    .river-product-arrow{position:absolute;top:50%;width:36px;height:36px;transform:translateY(-50%);border:0;border-radius:50%;background:rgba(0,0,0,.55);color:#fff;font-size:1.4rem;cursor:pointer}
    .river-product-arrow:hover{background:rgba(0,0,0,.8)}
    .river-product-arrow:disabled{opacity:.35;cursor:not-allowed}
    .river-product-arrow.prev{left:10px}.river-product-arrow.next{right:10px}
    .river-product-thumbnails{display:flex;justify-content:center;gap:10px;overflow-x:auto;padding:12px 0 6px}
    .river-product-thumb{position:relative;width:70px;height:54px;flex:0 0 70px;overflow:hidden;padding:0;border:2px solid #dfe5e2;border-radius:6px;background:#f5f7f6;color:#69736f;cursor:pointer}
    .river-product-thumb.active{border-color:#2B5BA8}
    .river-product-thumb img{display:block;width:100%;height:100%;object-fit:cover}
    .river-product-thumb-placeholder{position:absolute;inset:0;display:grid;place-items:center;font-size:.75rem}
    .river-product-gallery-hint{margin:0 0 4px;color:#6b7280;text-align:center;font-size:.72rem;line-height:1.5}
    .river-product-body{padding:26px 30px 30px}
    .river-product-details{display:grid;gap:12px;margin:0}
    .river-product-details>div{padding:14px 16px;border-radius:8px;background:#f5f8f6}
    .river-product-details dt{margin-bottom:6px;color:#2B5BA8;font:800 .72rem 'Barlow',sans-serif;letter-spacing:1.2px;text-transform:uppercase}
    .river-product-details dd{margin:0;color:#444;font-size:.92rem;line-height:1.65;overflow-wrap:anywhere;white-space:pre-line}
    @media(max-width:768px){.river-product-hero{height:155px}.river-product-hero-content{padding:20px 60px 18px 20px}.river-product-title{font-size:1.55rem}.river-product-gallery{padding:12px 14px 0}.river-product-stage{height:210px}.river-product-body{padding:20px}}
  `;
  document.head.appendChild(styles);

  const detail = document.createElement('section');
  detail.className = 'river-product-detail';
  detail.setAttribute('role', 'dialog');
  detail.setAttribute('aria-modal', 'true');
  detail.setAttribute('aria-labelledby', 'riverProductTitle');
  detail.innerHTML = `
    <div class="river-product-dialog">
      <div class="river-product-hero">
        <video muted loop playsinline preload="metadata" aria-hidden="true"></video>
        <div class="river-product-hero-shade"></div>
        <div class="river-product-hero-content">
          <p class="river-product-category"></p>
          <h2 class="river-product-title" id="riverProductTitle"></h2>
        </div>
        <span class="river-product-video-status" aria-live="polite"></span>
      </div>
      <button class="river-product-close" type="button" aria-label="Close product details">&#215;</button>
      <section class="river-product-gallery" aria-label="Product photos">
        <div class="river-product-stage">
          <img alt="" />
          <span class="river-product-image-note"></span>
          <button class="river-product-arrow prev" type="button" aria-label="Previous product photo">&#8249;</button>
          <button class="river-product-arrow next" type="button" aria-label="Next product photo">&#8250;</button>
        </div>
        <div class="river-product-thumbnails" aria-label="Choose product photo"></div>
        <p class="river-product-gallery-hint"></p>
      </section>
      <div class="river-product-body"><dl class="river-product-details"></dl></div>
    </div>
  `;
  overlay.appendChild(detail);

  const hero = detail.querySelector('.river-product-hero');
  const backgroundVideo = detail.querySelector('video');
  const videoStatus = detail.querySelector('.river-product-video-status');
  const stage = detail.querySelector('.river-product-stage');
  const stageImage = stage.querySelector('img');
  const imageNote = stage.querySelector('.river-product-image-note');
  const thumbnails = detail.querySelector('.river-product-thumbnails');
  const detailsList = detail.querySelector('.river-product-details');
  const previousButton = detail.querySelector('.river-product-arrow.prev');
  const nextButton = detail.querySelector('.river-product-arrow.next');
  let photoSources = [];
  let photoIndex = 0;
  let lastTrigger = null;
  let activeProductId = '';
  let videoPath = '';

  const escapeHtml = value => String(value).replace(/[&<>"']/g, character => ({
    '&': '&amp;',
    '<': '&lt;',
    '>': '&gt;',
    '"': '&quot;',
    "'": '&#39;'
  })[character]);

  function getText(selectors) {
    for (const selector of selectors) {
      const element = baseModal.querySelector(selector);
      const text = element?.textContent?.trim();
      if (text) return text;
    }
    return '';
  }

  function getProductId() {
    const dataElement = lastTrigger?.closest('[data-product-id], [data-id], .prod-card');
    const productId = dataElement?.dataset.productId || dataElement?.dataset.id;
    if (productId) return productId;
    const inlineHandler = dataElement?.getAttribute('onclick') || '';
    return inlineHandler.match(/openModal\(['"]([^'"]+)['"]\)/)?.[1] || '';
  }

  function collectDetails() {
    const rows = [];
    const seen = new Set();
    const addRow = (label, value) => {
      const cleaned = value?.trim();
      if (!cleaned || seen.has(cleaned.toLowerCase())) return;
      seen.add(cleaned.toLowerCase());
      rows.push({ label, value: cleaned });
    };

    const labeledRows = baseModal.querySelectorAll('.modal-details > div, .inventory-detail-section');
    labeledRows.forEach(row => {
      const label = row.querySelector('dt, h3')?.textContent?.trim();
      const value = row.querySelector('dd, p, ul')?.textContent?.trim();
      if (label && value) addRow(label, value);
    });

    const specification = getText(['#modalSize', '.modal-size', '.inventory-detail-subtitle']);
    if (specification) addRow('Specification / Size', specification);
    const code = getText(['#modalCode', '.inventory-card-code']);
    if (code) addRow('Code', code);
    const description = getText(['#modalDesc', '.modal-desc', '#modalDescription', '#modalAbout']);
    if (description) addRow('About This Product', description);
    const uses = [...baseModal.querySelectorAll('#modalUses li, .modal-uses li, .inventory-detail-uses li')]
      .map(item => item.textContent.trim())
      .filter(Boolean);
    if (uses.length) addRow('How It Is Used', uses.map(use => `• ${use}`).join('\n'));
    const news = getText(['#modalNews', '.modal-news', '#modalNewsContent']);
    if (news) addRow('Product News', news);

    if (!rows.length) addRow('Product Details', 'Additional product details were not supplied in the catalogue.');
    detailsList.innerHTML = rows.map(row => `
      <div><dt>${escapeHtml(row.label)}</dt><dd>${escapeHtml(row.value)}</dd></div>
    `).join('');
  }

  function collectMedia() {
    const galleryImages = [...baseModal.querySelectorAll(
      '.modal-thumbs img, .gallery-thumbnails img, #galleryThumbnails img'
    )];
    const fallbackImages = [...baseModal.querySelectorAll(
      '#modalImgSrc, #galleryImage, #modalMain, #galleryStage img, .modal-img img'
    )];
    const images = galleryImages.length ? galleryImages : fallbackImages;
    photoSources = [...new Set(images
      .map(image => image.getAttribute('src'))
      .filter(src => src && src.trim()))];
    const existingVideo = baseModal.querySelector('video[src]');
    videoPath = existingVideo?.getAttribute('src') || '';
    if (!photoSources.length) photoSources = [null, null, null];
  }

  function showPhoto(index, failedAttempts = 0) {
    photoIndex = (index + photoSources.length) % photoSources.length;
    const source = photoSources[photoIndex];
    stage.classList.remove('has-image');
    stageImage.removeAttribute('src');
    stageImage.alt = source ? `Product photo ${photoIndex + 1}` : '';
    imageNote.textContent = source
      ? ''
      : `Product photo ${photoIndex + 1} was not included in the supplied catalogue.`;
    if (source) {
      stageImage.src = source;
      stage.classList.add('has-image');
      stageImage.onerror = () => {
        if (failedAttempts + 1 < photoSources.length) {
          showPhoto(photoIndex + 1, failedAttempts + 1);
        } else {
          stage.classList.remove('has-image');
          imageNote.textContent = 'Product photos could not be loaded.';
        }
      };
    }
    thumbnails.querySelectorAll('[data-photo-index]').forEach((button, buttonIndex) => {
      const active = buttonIndex === photoIndex;
      button.classList.toggle('active', active);
      button.setAttribute('aria-pressed', String(active));
    });
  }

  function renderPhotos() {
    thumbnails.innerHTML = photoSources.map((source, index) => `
      <button class="river-product-thumb${index === 0 ? ' active' : ''}" type="button" data-photo-index="${index}" aria-label="Show product photo ${index + 1}" aria-pressed="${index === 0}">
        ${source
          ? `<img src="${escapeHtml(source)}" alt="" />`
          : `<span class="river-product-thumb-placeholder">${index + 1}</span>`}
      </button>
    `).join('');
    previousButton.disabled = photoSources.length <= 1;
    nextButton.disabled = photoSources.length <= 1;
    showPhoto(0);
  }

  function playBackgroundVideo() {
    backgroundVideo.pause();
    backgroundVideo.removeAttribute('src');
    backgroundVideo.load();
    hero.classList.remove('has-video');
    const slug = window.location.pathname.split('/').pop().replace(/\.html$/i, '');
    const path = videoPath || (activeProductId
      ? `../videos/${slug}/${encodeURIComponent(activeProductId)}.mp4`
      : '');
    if (!path) {
      videoStatus.textContent = 'Product video was not included in the supplied catalogue.';
      return;
    }

    videoStatus.textContent = `Add a 5–10 second video at ${path.replace(/^\.\.\//, '')}.`;
    backgroundVideo.onerror = () => {
      hero.classList.remove('has-video');
      videoStatus.textContent = `Video unavailable. Add a 5–10 second MP4 at ${path.replace(/^\.\.\//, '')}.`;
    };
    backgroundVideo.onloadedmetadata = () => {
      if (!Number.isFinite(backgroundVideo.duration) || backgroundVideo.duration < 5 || backgroundVideo.duration > 10) {
        backgroundVideo.pause();
        videoStatus.textContent = 'Use a video that is between 5 and 10 seconds long.';
        return;
      }
      hero.classList.add('has-video');
      videoStatus.textContent = '';
      backgroundVideo.play().catch(error => {
        hero.classList.remove('has-video');
        videoStatus.textContent = error.name === 'NotAllowedError'
          ? 'Background video could not autoplay in this browser.'
          : 'Background video could not be played.';
      });
    };
    backgroundVideo.src = path;
    backgroundVideo.load();
  }

  function updateDetail() {
    if (detail.parentElement !== overlay) overlay.appendChild(detail);
    overlay.setAttribute('role', 'presentation');
    overlay.removeAttribute('aria-modal');
    overlay.removeAttribute('aria-labelledby');
    lastTrigger = lastTrigger?.isConnected ? lastTrigger : document.activeElement;
    activeProductId = getProductId();
    const title = getText(['.modal-name', '#inventoryDetailName']) || lastTrigger?.innerText?.trim() || 'Product Details';
    const category = getText(['.modal-cat', '#inventoryDetailCategory']) || document.title.split(/[–-]/)[0].trim();
    detail.querySelector('.river-product-title').textContent = title;
    detail.querySelector('.river-product-category').textContent = category;

    baseModal.querySelectorAll('video').forEach(video => video.pause());
    collectDetails();
    collectMedia();
    renderPhotos();
    playBackgroundVideo();
    detail.classList.add('open');
    detail.querySelector('.river-product-close').focus();
  }

  function closeDetail() {
    if (!overlay.classList.contains('open')) return;
    backgroundVideo.pause();
    backgroundVideo.removeAttribute('src');
    backgroundVideo.load();
    hero.classList.remove('has-video');
    overlay.classList.remove('open');
    document.body.style.overflow = '';
    detail.classList.remove('open');
    if (lastTrigger?.isConnected) lastTrigger.focus();
  }

  document.addEventListener('click', event => {
    const trigger = event.target.closest('[data-product-id], [data-id].prod-card, .prod-card');
    if (trigger && !detail.contains(trigger)) lastTrigger = trigger;
  }, true);

  detail.addEventListener('click', event => {
    if (event.target === detail) closeDetail();
    const button = event.target.closest('[data-photo-index]');
    if (button) showPhoto(Number(button.dataset.photoIndex));
  });
  previousButton.addEventListener('click', () => showPhoto(photoIndex - 1));
  nextButton.addEventListener('click', () => showPhoto(photoIndex + 1));
  detail.querySelector('.river-product-close').addEventListener('click', closeDetail);
  document.addEventListener('keydown', event => {
    if (!overlay.classList.contains('open') || !detail.classList.contains('open')) return;
    if (event.key === 'Escape') closeDetail();
    if (event.key === 'ArrowLeft') showPhoto(photoIndex - 1);
    if (event.key === 'ArrowRight') showPhoto(photoIndex + 1);
  });

  const observer = new MutationObserver(mutations => {
    if (mutations.some(mutation => mutation.attributeName === 'class') && overlay.classList.contains('open')) {
      updateDetail();
    }
  });
  observer.observe(overlay, { attributes: true, attributeFilter: ['class'] });
})();
