(() => {
  const products = window.RIVER_SANITARY_PRODUCTS;
  if (!Array.isArray(products) || products.length === 0) {
    throw new Error('Sanitary product data did not load.');
  }

  const pageSize = 12;
  const grid = document.getElementById('productGrid');
  const pagination = document.getElementById('pagination');
  const tabs = document.getElementById('secTabs');
  const modal = document.getElementById('productModal');
  const modalMain = document.getElementById('modalMain');
  const modalVideo = document.getElementById('modalVideo');
  const modalVideoWrap = document.getElementById('modalVideoWrap');
  const modalThumbs = document.getElementById('modalThumbs');
  const imageNote = document.getElementById('modalImageNote');
  let activeSection = '*ALL*';
  let currentPage = 1;
  let activeProduct = null;
  let activeMedia = [];
  let lastFocusedButton = null;

  const escapeHtml = value => String(value).replace(/[&<>"']/g, character => ({
    '&': '&amp;',
    '<': '&lt;',
    '>': '&gt;',
    '"': '&quot;',
    "'": '&#39;'
  })[character]);

  function getVisibleProducts() {
    const sectionProducts = activeSection === '*ALL*'
      ? products
      : products.filter(product => product.section === activeSection);
    return window.RIVER_CATEGORY_SEARCH.filter(sectionProducts);
  }

  function renderTabs() {
    const sections = [...new Set(products.map(product => product.section))];
    tabs.innerHTML = [
      `<button class="sec-tab${activeSection === '*ALL*' ? ' active' : ''}" type="button" data-section="*ALL*">All (${products.length})</button>`,
      ...sections.map(section => {
        const count = products.filter(product => product.section === section).length;
        return `<button class="sec-tab${activeSection === section ? ' active' : ''}" type="button" data-section="${escapeHtml(section)}">${escapeHtml(section)} (${count})</button>`;
      })
    ].join('');
  }

  function renderPagination(pageCount) {
    pagination.classList.toggle('hidden', pageCount <= 1);
    if (pageCount <= 1) {
      pagination.innerHTML = '';
      return;
    }

    const firstPage = Math.max(1, Math.min(currentPage - 2, pageCount - 4));
    const lastPage = Math.min(pageCount, firstPage + 4);
    let buttons = `<button class="page-btn" type="button" data-page="${currentPage - 1}"${currentPage === 1 ? ' disabled' : ''}>&#8249; Prev</button>`;
    if (firstPage > 1) {
      buttons += '<button class="page-btn" type="button" data-page="1" aria-label="Page 1">1</button>';
      if (firstPage > 2) buttons += '<span class="page-dots" aria-hidden="true">&#8230;</span>';
    }
    for (let page = firstPage; page <= lastPage; page++) {
      const active = page === currentPage;
      buttons += `<button class="page-btn${active ? ' active' : ''}" type="button" data-page="${page}" aria-label="Page ${page}"${active ? ' aria-current="page"' : ''}>${page}</button>`;
    }
    if (lastPage < pageCount) {
      if (lastPage < pageCount - 1) buttons += '<span class="page-dots" aria-hidden="true">&#8230;</span>';
      buttons += `<button class="page-btn" type="button" data-page="${pageCount}" aria-label="Page ${pageCount}">${pageCount}</button>`;
    }
    buttons += `<button class="page-btn" type="button" data-page="${currentPage + 1}"${currentPage === pageCount ? ' disabled' : ''}>Next &#8250;</button>`;
    pagination.innerHTML = buttons;
  }

  function renderGrid() {
    const visibleProducts = getVisibleProducts();
    const pageCount = Math.max(1, Math.ceil(visibleProducts.length / pageSize));
    currentPage = Math.min(currentPage, pageCount);
    const start = (currentPage - 1) * pageSize;

    grid.innerHTML = visibleProducts.slice(start, start + pageSize).map(product => `
      <article class="inventory-card">
        <div class="inventory-card-image" role="img" aria-label="${escapeHtml(product.name)} product image">
          ${product.gallery?.[0] ? `<img src="${escapeHtml(product.gallery[0])}" alt="" loading="lazy" />` : ''}
          <span>Product image</span>
        </div>
        <div class="inventory-card-body">
          <h3>${escapeHtml(product.name)}</h3>
          <p class="inventory-card-spec">
            <span aria-hidden="true">&#128230;</span>
            ${escapeHtml(product.size || 'Specification not provided.')}
          </p>
          ${product.sourceNumber ? `<p class="inventory-card-code">List No: ${escapeHtml(product.sourceNumber)}</p>` : ''}
          <div class="inventory-card-footer">
            <button class="inventory-view-more" type="button" data-product-id="${escapeHtml(product.id)}" aria-label="View ${escapeHtml(product.name)} details">
              View More <span aria-hidden="true">&#8594;</span>
            </button>
          </div>
        </div>
      </article>
    `).join('');
    grid.querySelectorAll('.inventory-card-image img').forEach(image => {
      image.addEventListener('load', () => image.parentElement.classList.add('has-image'), { once: true });
      image.addEventListener('error', () => image.parentElement.classList.remove('has-image'), { once: true });
    });
    renderPagination(pageCount);
  }

  function showImage(index) {
    const media = activeMedia[index];
    if (!media || media.type !== 'image') return;
    modalVideo.pause();
    modalVideo.removeAttribute('src');
    modalVideoWrap.style.display = 'none';
    modalMain.style.display = '';
    imageNote.style.display = 'none';
    modalMain.src = media.src;
    modalMain.alt = `${activeProduct.name} photo ${index + 1}`;
    modalMain.onerror = () => {
      modalMain.style.display = 'none';
      imageNote.style.display = 'flex';
      imageNote.textContent = 'Product photo could not be loaded.';
    };
    modalThumbs.querySelectorAll('[data-media-index]').forEach((button, buttonIndex) => {
      button.classList.toggle('active', buttonIndex === index);
    });
  }

  function showVideo(index) {
    const media = activeMedia[index];
    if (!media || media.type !== 'video') return;
    modalMain.style.display = 'none';
    imageNote.style.display = 'none';
    modalVideoWrap.style.display = 'block';
    modalVideo.src = media.src;
    modalVideo.load();
    modalThumbs.querySelectorAll('[data-media-index]').forEach((button, buttonIndex) => {
      button.classList.toggle('active', buttonIndex === index);
    });
  }

  function openProduct(product, trigger) {
    activeProduct = product;
    lastFocusedButton = trigger;
    document.getElementById('modalCat').textContent = `Sanitary Products — ${product.section}`;
    document.getElementById('modalName').textContent = product.name;
    document.getElementById('modalSize').textContent = [
      product.size ? `📦 ${product.size}` : 'Specification not provided.',
      product.sourceNumber ? `List No: ${product.sourceNumber}` : ''
    ].filter(Boolean).join(' · ');
    document.getElementById('modalDesc').textContent = product.desc || 'Additional product details were not included in the supplied catalogue.';
    document.getElementById('modalNews').textContent = product.news || '';
    document.getElementById('modalNewsHeading').hidden = !product.news;
    document.getElementById('modalNews').hidden = !product.news;

    const uses = Array.isArray(product.uses) ? product.uses : [];
    document.getElementById('modalUses').innerHTML = uses.map(use => `<li>${escapeHtml(use)}</li>`).join('');
    document.getElementById('modalUsesHeading').hidden = uses.length === 0;
    document.getElementById('modalUses').hidden = uses.length === 0;

    activeMedia = [
      ...(Array.isArray(product.gallery) ? product.gallery.filter(Boolean).map(src => ({ type: 'image', src })) : []),
      ...(typeof product.video === 'string' && product.video.trim()
        ? [{ type: 'video', src: product.video.trim() }]
        : [])
    ];
    modalThumbs.innerHTML = activeMedia.map((media, index) => media.type === 'video'
      ? `<button class="modal-thumb vt" type="button" data-media-index="${index}" aria-label="Play product video"><span>&#9654;</span>Video</button>`
      : `<button class="modal-thumb" type="button" data-media-index="${index}" aria-label="View product photo ${index + 1}"><img src="${escapeHtml(media.src)}" alt="" /></button>`
    ).join('');
    modalThumbs.hidden = activeMedia.length < 2;

    modalVideo.pause();
    modalVideo.removeAttribute('src');
    modalVideoWrap.style.display = 'none';
    modalMain.style.display = 'none';
    imageNote.style.display = activeMedia.length ? 'none' : 'flex';
    imageNote.textContent = 'Product photo not supplied in the catalogue.';
    if (activeMedia.length) {
      if (activeMedia[0].type === 'image') showImage(0);
      else showVideo(0);
    }
    modal.classList.add('open');
    document.body.style.overflow = 'hidden';
    document.getElementById('modalClose').focus();
  }

  function closeModal() {
    if (!modal.classList.contains('open')) return;
    modal.classList.remove('open');
    modalVideo.pause();
    modalVideo.removeAttribute('src');
    modalVideo.load();
    document.body.style.overflow = '';
    if (lastFocusedButton && lastFocusedButton.isConnected) lastFocusedButton.focus();
  }

  tabs.addEventListener('click', event => {
    const button = event.target.closest('[data-section]');
    if (!button) return;
    activeSection = button.dataset.section;
    currentPage = 1;
    renderTabs();
    renderGrid();
  });

  pagination.addEventListener('click', event => {
    const button = event.target.closest('[data-page]');
    if (!button || button.disabled) return;
    currentPage = Number(button.dataset.page);
    renderGrid();
    grid.scrollIntoView({ behavior: 'smooth', block: 'start' });
  });

  grid.addEventListener('click', event => {
    const button = event.target.closest('[data-product-id]');
    if (!button) return;
    const product = products.find(item => item.id === button.dataset.productId);
    if (product) openProduct(product, button);
  });

  modalThumbs.addEventListener('click', event => {
    const button = event.target.closest('[data-media-index]');
    if (!button) return;
    const index = Number(button.dataset.mediaIndex);
    if (activeMedia[index]?.type === 'video') showVideo(index);
    else showImage(index);
  });

  document.getElementById('modalClose').addEventListener('click', closeModal);
  modal.addEventListener('click', event => {
    if (event.target === modal) closeModal();
  });
  document.addEventListener('keydown', event => {
    if (event.key === 'Escape') closeModal();
  });
  window.RIVER_CATEGORY_SEARCH.onChange(() => {
    currentPage = 1;
    renderGrid();
  });

  renderTabs();
  renderGrid();
})();
