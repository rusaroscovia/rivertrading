(() => {
  const modal = document.getElementById('productModal');
  if (!modal) return;

  const styles = document.createElement('style');
  styles.textContent = `
    #productModal > .modal {
      width: min(100%, 860px);
      max-width: 860px;
    }
    #productModal .gallery-stage,
    #productModal .river-product-stage {
      position: relative;
      width: min(100%, 811px);
      height: auto;
      aspect-ratio: 1 / 1;
      margin-inline: auto;
    }
    #productModal .modal-media {
      display: flex;
      align-items: center;
      justify-content: center;
      background: #f5f7f6;
    }
    #productModal .modal-media-placeholder {
      width: min(100%, 811px);
      aspect-ratio: 1 / 1;
      margin-inline: auto;
    }
    #productModal .modal-main:not([hidden]) {
      display: block;
      width: min(100%, 811px);
      height: auto;
      aspect-ratio: 1 / 1;
      object-fit: contain;
      background: #f5f7f6;
    }
    #productModal .gallery-stage img,
    #productModal .river-product-stage.has-image img {
      object-fit: contain;
    }
    .river-image-expand {
      position: absolute;
      top: 12px;
      right: 12px;
      z-index: 4;
      display: grid;
      width: 42px;
      height: 42px;
      place-items: center;
      border: 0;
      border-radius: 50%;
      background: rgba(255, 255, 255, .94);
      color: #173f8a;
      box-shadow: 0 2px 10px rgba(0, 0, 0, .2);
      font-size: 1.5rem;
      cursor: zoom-in;
    }
    .river-image-expand[hidden] { display: none; }
    .river-image-navigation {
      position: absolute;
      top: 50%;
      z-index: 3;
      display: grid;
      width: 42px;
      height: 42px;
      place-items: center;
      transform: translateY(-50%);
      border: 0;
      border-radius: 50%;
      background: rgba(0, 0, 0, .58);
      color: #fff;
      font-size: 1.65rem;
      cursor: pointer;
    }
    .river-image-navigation[hidden] { display: none; }
    .river-image-navigation.prev { left: 12px; }
    .river-image-navigation.next { right: 12px; }
    .river-image-expand:focus-visible,
    .river-image-viewer button:focus-visible {
      outline: 3px solid #f1a51b;
      outline-offset: 3px;
    }
    .river-image-viewer {
      position: fixed;
      inset: 0;
      z-index: 10000;
      display: grid;
      grid-template-rows: 1fr auto;
      place-items: center;
      padding: 24px;
      background: rgba(0, 0, 0, .96);
      color: #fff;
    }
    .river-image-viewer[hidden] { display: none; }
    .river-image-viewer-content {
      position: relative;
      display: grid;
      width: 100%;
      height: 100%;
      min-height: 0;
      place-items: center;
    }
    .river-image-viewer-image {
      display: block;
      max-width: min(94vw, 1100px);
      max-height: 84vh;
      object-fit: contain;
    }
    .river-image-viewer button {
      position: absolute;
      display: grid;
      width: 48px;
      height: 48px;
      place-items: center;
      border: 0;
      border-radius: 50%;
      background: rgba(255, 255, 255, .94);
      color: #173f8a;
      font-size: 1.7rem;
      cursor: pointer;
    }
    .river-image-viewer-close { top: 0; right: 0; }
    .river-image-viewer-prev { top: 50%; left: 0; transform: translateY(-50%); }
    .river-image-viewer-next { top: 50%; right: 0; transform: translateY(-50%); }
    .river-image-viewer-count {
      min-height: 1.5em;
      padding-top: 12px;
      color: #fff;
      text-align: center;
      font-size: .9rem;
    }
    @media (max-width: 600px) {
      #productModal .gallery-stage,
      #productModal .river-product-stage,
      #productModal .modal-main:not([hidden]) {
        width: min(100%, 811px);
      }
      .river-image-viewer { padding: 12px; }
      .river-image-viewer button { width: 42px; height: 42px; }
      .river-image-viewer-image { max-width: 96vw; max-height: 80vh; }
    }
  `;
  document.head.appendChild(styles);

  const viewer = document.createElement('div');
  viewer.className = 'river-image-viewer';
  viewer.setAttribute('role', 'dialog');
  viewer.setAttribute('aria-modal', 'true');
  viewer.setAttribute('aria-label', 'Product image viewer');
  viewer.hidden = true;
  viewer.innerHTML = `
    <div class="river-image-viewer-content">
      <img class="river-image-viewer-image" alt="" />
      <button class="river-image-viewer-close" type="button" aria-label="Close full-screen image">&#215;</button>
      <button class="river-image-viewer-prev" type="button" aria-label="Previous product image">&#8249;</button>
      <button class="river-image-viewer-next" type="button" aria-label="Next product image">&#8250;</button>
    </div>
    <div class="river-image-viewer-count" aria-live="polite"></div>
  `;
  document.body.appendChild(viewer);

  const viewerImage = viewer.querySelector('.river-image-viewer-image');
  const viewerCount = viewer.querySelector('.river-image-viewer-count');
  const previousButton = viewer.querySelector('.river-image-viewer-prev');
  const nextButton = viewer.querySelector('.river-image-viewer-next');
  let activeStage = null;
  let activeExpandButton = null;
  let bodyOverflow = '';
  let photoButtons = [];

  function getStageImage(stage) {
    const images = stage.querySelectorAll('img');
    return [...images].find(image =>
      image.isConnected &&
      !image.hidden &&
      image.naturalWidth > 0 &&
      getComputedStyle(image).display !== 'none'
    ) || null;
  }

  function getPhotoButtons(stage) {
    return [...stage.closest('#productModal').querySelectorAll(
      '.river-product-thumbnails .river-product-thumb, .gallery-thumbnails .gallery-thumb, .modal-thumbs .modal-thumb:not(.vt)'
    )].filter(button => {
      const image = button.querySelector('img');
      return image && (image.currentSrc || image.src);
    });
  }

  function syncExpandButtons() {
    modal.querySelectorAll('.gallery-stage, .modal-media, .river-product-stage').forEach(stage => {
      let button = stage.querySelector('.river-image-expand');
      if (!button) {
        button = document.createElement('button');
        button.className = 'river-image-expand';
        button.type = 'button';
        button.setAttribute('aria-label', 'View product image full screen');
        button.innerHTML = '<span aria-hidden="true">&#x26F6;</span>';
        stage.appendChild(button);
      }

      const image = getStageImage(stage);
      const shouldHide = !image;
      if (button.hidden !== shouldHide) button.hidden = shouldHide;

      if (!stage.matches('.modal-media')) return;
      for (const [direction, glyph, label] of [
        ['prev', '&#8249;', 'Previous product photo'],
        ['next', '&#8250;', 'Next product photo']
      ]) {
        let navigation = stage.querySelector(`.river-image-navigation.${direction}`);
        if (!navigation) {
          navigation = document.createElement('button');
          navigation.className = `river-image-navigation ${direction}`;
          navigation.type = 'button';
          navigation.setAttribute('aria-label', label);
          navigation.innerHTML = glyph;
          stage.appendChild(navigation);
        }
        navigation.hidden = getPhotoButtons(stage).length < 2;
      }
    });
  }

  function updateViewerImage() {
    const image = activeStage && getStageImage(activeStage);
    if (!image) return;

    viewerImage.src = image.currentSrc || image.src;
    viewerImage.alt = image.alt || 'Product image';

    const selectedButton = photoButtons.findIndex(button =>
      button.classList.contains('active') || button.getAttribute('aria-pressed') === 'true'
    );
    const index = selectedButton >= 0 ? selectedButton : 0;
    const total = photoButtons.length || 1;
    viewerCount.textContent = `${index + 1} / ${total}`;
    previousButton.hidden = total < 2;
    nextButton.hidden = total < 2;
  }

  function openViewer(button) {
    activeStage = button.closest('.gallery-stage, .modal-media, .river-product-stage');
    if (!activeStage || !getStageImage(activeStage)) return;

    activeExpandButton = button;
    photoButtons = getPhotoButtons(activeStage);
    bodyOverflow = document.body.style.overflow;
    viewer.hidden = false;
    document.body.style.overflow = 'hidden';
    updateViewerImage();
    viewer.querySelector('.river-image-viewer-close').focus();
  }

  function closeViewer() {
    if (viewer.hidden) return;
    viewer.hidden = true;
    viewerImage.removeAttribute('src');
    document.body.style.overflow = bodyOverflow;
    if (activeExpandButton?.isConnected) activeExpandButton.focus();
    activeStage = null;
    activeExpandButton = null;
    photoButtons = [];
  }

  function showAdjacentPhoto(direction) {
    if (photoButtons.length < 2) return;
    const currentIndex = photoButtons.findIndex(button =>
      button.classList.contains('active') || button.getAttribute('aria-pressed') === 'true'
    );
    const index = currentIndex < 0 ? 0 : currentIndex;
    const nextIndex = (index + direction + photoButtons.length) % photoButtons.length;
    photoButtons[nextIndex].click();
    requestAnimationFrame(updateViewerImage);
  }

  modal.addEventListener('click', event => {
    const button = event.target.closest('.river-image-expand');
    if (button) openViewer(button);
    const navigation = event.target.closest('.river-image-navigation');
    if (navigation) showAdjacentPhoto(navigation.classList.contains('prev') ? -1 : 1);
  });
  viewer.querySelector('.river-image-viewer-close').addEventListener('click', closeViewer);
  previousButton.addEventListener('click', () => showAdjacentPhoto(-1));
  nextButton.addEventListener('click', () => showAdjacentPhoto(1));
  viewer.addEventListener('click', event => {
    if (event.target === viewer) closeViewer();
  });
  document.addEventListener('keydown', event => {
    if (viewer.hidden) return;
    if (event.key === 'Escape') {
      event.preventDefault();
      event.stopImmediatePropagation();
      closeViewer();
    }
    if (event.key === 'ArrowLeft') showAdjacentPhoto(-1);
    if (event.key === 'ArrowRight') showAdjacentPhoto(1);
  }, true);

  const observer = new MutationObserver(syncExpandButtons);
  observer.observe(modal, {
    attributes: true,
    attributeFilter: ['class', 'hidden', 'src', 'style'],
    childList: true,
    subtree: true
  });
  modal.addEventListener('load', () => {
    syncExpandButtons();
    if (!viewer.hidden) updateViewerImage();
  }, true);
  modal.addEventListener('error', syncExpandButtons, true);
  syncExpandButtons();
})();
