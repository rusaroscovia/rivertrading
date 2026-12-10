(() => {
  const products = window.RIVER_SALON_PRODUCTS || PRODUCTS;
  if (!Array.isArray(products)) {
    throw new Error('Salon product data did not load.');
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
  const mediaPlaceholder = document.getElementById('modalMediaPlaceholder');
  let activeCategory = '*ALL*';
  let currentPage = 1;
  let activeProduct = null;
  let activeMedia = [];

  const escapeHtml = value => String(value).replace(/[&<>"']/g, character => ({
    '&': '&amp;',
    '<': '&lt;',
    '>': '&gt;',
    '"': '&quot;',
    "'": '&#39;'
  })[character]);

  function getVisibleProducts() {
    const categoryProducts = activeCategory === '*ALL*'
      ? products
      : products.filter(product => product.category === activeCategory);
    return window.RIVER_CATEGORY_SEARCH.filter(categoryProducts);
  }

  function renderTabs() {
    const categories = [...new Set(products.map(product => product.category))];
    tabs.innerHTML = [
      `<button class="sec-tab${activeCategory === '*ALL*' ? ' active' : ''}" type="button" data-category="*ALL*">All (${products.length})</button>`,
      ...categories.map(category => {
        const count = products.filter(product => product.category === category).length;
        return `<button class="sec-tab${activeCategory === category ? ' active' : ''}" type="button" data-category="${escapeHtml(category)}">${escapeHtml(category)} (${count})</button>`;
      })
    ].join('');
  }

  function renderPagination(pageCount) {
    pagination.classList.toggle('hidden', pageCount <= 1);
    if (pageCount <= 1) {
      pagination.innerHTML = '';
      return;
    }

    const firstPage = Math.max(1, Math.min(currentPage - 2, pageCount - 5));
    const lastPage = Math.min(pageCount, firstPage + 5);
    let buttons = `<button class="page-btn" type="button" data-page="${currentPage - 1}"${currentPage === 1 ? ' disabled' : ''}>&#8249; Prev</button>`;
    if (firstPage > 1) {
      buttons += '<span class="page-dots" aria-hidden="true">&#8230;</span>';
    }
    for (let page = firstPage; page <= lastPage; page++) {
      const active = page === currentPage;
      buttons += `<button class="page-btn${active ? ' active' : ''}" type="button" data-page="${page}" aria-label="Page ${page}"${active ? ' aria-current="page"' : ''}>${page}</button>`;
    }
    if (lastPage < pageCount) {
      buttons += '<span class="page-dots" aria-hidden="true">&#8230;</span>';
    }
    buttons += `<button class="page-btn" type="button" data-page="${currentPage + 1}"${currentPage === pageCount ? ' disabled' : ''}>Next &#8250;</button>`;
    pagination.innerHTML = buttons;
  }

  function renderGrid() {
    const visibleProducts = getVisibleProducts();
    const pageCount = Math.max(1, Math.ceil(visibleProducts.length / pageSize));
    currentPage = Math.min(currentPage, pageCount);
    const start = (currentPage - 1) * pageSize;

    grid.innerHTML = visibleProducts.slice(start, start + pageSize).map(product => {
      const specification = escapeHtml(product.specification || 'Specification not provided.');
      const metadata = [
        product.code ? `Code: ${product.code}` : '',
        product.details || ''
      ].filter(Boolean);
      return `
        <article class="prod-card">
          <div class="prod-img">
            <span>Product image</span>
          </div>
          <div class="prod-body">
            <h3 class="prod-name">${escapeHtml(product.name)}</h3>
            <p class="prod-spec-preview">
              <span class="prod-spec-icon" aria-hidden="true">&#128230;</span>
              <span>${specification}</span>
            </p>
            ${metadata.map(item => `<p class="prod-meta">${escapeHtml(item)}</p>`).join('')}
            <div class="prod-footer">
              <button class="btn-view" type="button" data-product-id="${escapeHtml(product.id)}">
                View More <span aria-hidden="true">&#8594;</span>
              </button>
            </div>
          </div>
        </article>
      `;
    }).join('');
    renderPagination(pageCount);
  }

  function showImage(index) {
    const media = activeMedia[index];
    if (!media || media.type !== 'image') return;
    modalVideo.pause();
    modalVideo.removeAttribute('src');
    modalVideoWrap.hidden = true;
    modalMain.hidden = false;
    mediaPlaceholder.hidden = true;
    modalMain.src = media.src;
    modalMain.alt = `${activeProduct.name} photo ${index + 1}`;
    modalThumbs.querySelectorAll('[data-media-index]').forEach((button, buttonIndex) => {
      button.classList.toggle('active', buttonIndex === index);
    });
  }

  function showVideo(index) {
    const media = activeMedia[index];
    if (!media || media.type !== 'video') return;
    modalMain.hidden = true;
    mediaPlaceholder.hidden = true;
    modalVideoWrap.hidden = false;
    modalVideo.src = media.src;
    modalVideo.load();
    modalThumbs.querySelectorAll('[data-media-index]').forEach((button, buttonIndex) => {
      button.classList.toggle('active', buttonIndex === index);
    });
  }

  function openProduct(product) {
    activeProduct = product;
    const category = document.getElementById('modalCat');
    const name = document.getElementById('modalName');
    const specification = document.getElementById('modalSize');
    const code = document.getElementById('modalCode');
    const description = document.getElementById('modalDesc');

    category.textContent = product.category;
    name.textContent = product.name;
    specification.textContent = product.specification ? `📦 ${product.specification}` : '';
    specification.hidden = !product.specification;
    code.textContent = product.code ? `Code: ${product.code}` : '';
    code.hidden = !product.code;
    description.textContent = product.details || 'Product details will be added.';

    activeMedia = [
      ...(Array.isArray(product.images) ? product.images.filter(Boolean).map(src => ({ type: 'image', src })) : []),
      ...(typeof product.video === 'string' && product.video.trim()
        ? [{ type: 'video', src: product.video.trim() }]
        : [])
    ];
    modalThumbs.hidden = activeMedia.length === 0;
    modalThumbs.innerHTML = activeMedia.map((media, index) => media.type === 'video'
      ? `<button class="modal-thumb vt" type="button" data-media-index="${index}" aria-label="Play product video"><span>&#9654;</span>Video</button>`
      : `<button class="modal-thumb" type="button" data-media-index="${index}" aria-label="View product photo ${index + 1}"><img src="${escapeHtml(media.src)}" alt="" /></button>`
    ).join('');

    modalMain.hidden = true;
    modalVideoWrap.hidden = true;
    modalVideo.pause();
    modalVideo.removeAttribute('src');
    mediaPlaceholder.hidden = activeMedia.length > 0;
    if (activeMedia.length) {
      if (activeMedia[0].type === 'image') showImage(0);
      else showVideo(0);
    }
    modal.classList.add('open');
    modal.setAttribute('aria-hidden', 'false');
    document.body.style.overflow = 'hidden';
    document.getElementById('modalClose').focus();
  }

  function closeModal() {
    modal.classList.remove('open');
    modal.setAttribute('aria-hidden', 'true');
    modalVideo.pause();
    modalVideo.removeAttribute('src');
    modalVideo.load();
    document.body.style.overflow = '';
  }

  tabs.addEventListener('click', event => {
    const button = event.target.closest('[data-category]');
    if (!button) return;
    activeCategory = button.dataset.category;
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
    if (product) openProduct(product);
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
    if (event.key === 'Escape' && modal.classList.contains('open')) closeModal();
  });
  window.RIVER_CATEGORY_SEARCH.onChange(() => {
    currentPage = 1;
    renderGrid();
  });

  renderTabs();
  renderGrid();
})();
