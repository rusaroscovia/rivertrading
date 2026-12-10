(() => {
  'use strict';

  
  const items = window.RIVER_ITEM_LIST;
  if (!Array.isArray(items)) return;

  
  const grid        = document.getElementById('inventoryCards');
  const emptyMsg    = document.getElementById('inventoryEmpty');
  const paginationEl= document.getElementById('inventoryPagination');
  const catHeading  = document.getElementById('inventoryCategoryHeading');
  const catTabsEl   = document.getElementById('stockCatTabs');
  const searchInput = document.getElementById('stockSearch');
  const searchClear = document.getElementById('stockSearchClear');
  const countEl     = document.getElementById('stockCount');

  
  const modalOverlay= document.getElementById('inventoryDetail');
  const modalClose  = document.getElementById('invDetailClose');
  const modalCat    = document.getElementById('invDetailCategory');
  const modalName   = document.getElementById('invDetailName');
  const modalDesc   = document.getElementById('invDetailDesc');
  const modalSpec   = document.getElementById('invDetailSpecSection');
  const modalSpecTb = document.getElementById('invDetailSpecList');
  const modalUses   = document.getElementById('invDetailUses');
  const modalNews   = document.getElementById('invDetailNews');
  const previewEl   = document.getElementById('inventoryDetailPreview');
  const thumbStrip  = document.getElementById('inventoryMediaList');

  if (!grid || !modalOverlay) return;

  const itemMedia = window.RIVER_ITEM_MEDIA || {};
  const PAGE_SIZE = 30;
  let currentPage = 1;
  let activeSlug  = null;   
  let searchQuery = '';
  let activeMediaItems = [];

  
  const esc = s => String(s ?? '').replace(/[&<>"']/g,
    c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'})[c]);

  
  
  const CATEGORY_RULES = [
    { slug:'adhesives-paint-chemicals', label:'Adhesives, Paint & Chemicals',
      pattern:/\b(adhesive|epoxy|glue|cement|paint\b|primer|varnish|lacquer|wood stain|paint brush|roller|chemical|solvent|acetone|thinner|bitumen|silicone|sealant|grease|lubricant|oil can|motor oil|chain oil|grease gun|spray paint|rust)\b/i },
    { slug:'agriculture-garden',        label:'Agriculture & Garden',
      pattern:/\b(agri|farm|garden|plant|seed|sprayer|spray pump|farm jet|hoe|rake|shovel|spade|sickle|machete|panga|prun|watering|irrigat|grass cutter|brush cutter|lawn|weed|fertiliz|animal feed|baler|twine|edge trimmer)\b/i },
    { slug:'automotive-transport',      label:'Automotive & Transport',
      pattern:/\b(car\b|automotive|automobile|auto part|vehicle|motorcycle|motor bike|bicycle|bike|tyre|tire|car seat|steering wheel|car wash|car shampoo|car wax|car warning|jump lead|spark plug|headlight|inflator|car cover|wiper blade)\b/i },
    { slug:'building-construction',     label:'Building & Construction',
      pattern:/\b(cement|concrete|mortar|grout|plaster|tile|brick|block|roofing|scaffold|shuttering|formwork|rebar|reinforcement|building|construction|sand paper|sandpaper|abrasive|grinding|cutting disc|angle grinder|wall plug|anchor bolt|expansion bolt|trowel|float|screed|damp proof|waterproof)\b/i },
    { slug:'cleaning-janitorial',       label:'Cleaning & Janitorial',
      pattern:/\b(broom|besom|mop|detergent|hand wash|dish cloth|dish wash|tissue|napkin|serviette|paper towel|toilet paper|cleaning|soap\b|sponge|dust bin|dustbin|dust brush|wiper|disinfect|bleach|squeegee|scrub|air freshener|sanitizer|sanitiser|ironing board|roll poa)\b/i },
    { slug:'electrical-lighting',       label:'Electrical & Lighting',
      pattern:/\b(electric|cable tie|cable\b|wire\b|plug\b|socket\b|switch\b|bulb|lamp|lighting|led\b|battery|charger|fuse|meter\b|connector|extension plug|soldering|headlight|generator|inverter|solar\b|multimeter|circuit breaker|mcb|conduit|junction box|power strip|adaptor)\b/i },
    { slug:'fasteners-hardware',        label:'Fasteners & Hardware',
      pattern:/\b(nail|screw|bolt|nut\b|washer|rivet|staple|pin\b|hook|hinge|lock|padlock|chain\b|wire mesh|barbed wire|chicken wire|hardware|fastener|clamp|bracket|shelf support)\b/i },
    { slug:'health-accessibility',      label:'Health & Accessibility',
      pattern:/\b(medical|health|first aid|bandage|plaster cast|wheelchair|crutch|walking stick|hospital|clinic|hygiene)\b/i },
    { slug:'kitchen-household',         label:'Kitchen & Household',
      pattern:/\b(kitchen|cook|cooking|utensil|plate|cup\b|mug\b|spoon|fork\b|knife|pan\b|pot\b|kettle|storage|basket|carpet|curtain|clothes line|hanger|bowl|food\b|flask|thermos|household|laundry|candle|gas grill|milk bottle|mirror|pillow|stool|salt|soap box|cash box)\b/i },
    { slug:'lifting-material-handling', label:'Lifting & Material Handling',
      pattern:/\b(trolley|hand truck|pallet jack|forklift|crane|chain block|lifting|hoist|winch|pulley|rope\b|sling|rigging|cargo net|tie down|ratchet strap|bungee)\b/i },
    { slug:'packaging-ropes',           label:'Packaging & Ropes',
      pattern:/\b(box\b|carton|packaging|bag\b|sack|wrap|stretch film|bubble wrap|tape\b|twine|rope\b|cord\b|string\b|strap\b|zip tie|cable tie)\b/i },
    { slug:'party-celebration',         label:'Party & Celebration',
      pattern:/\b(balloon|birthday|party\b|firework|decoration|decorative|crown|confetti|gift wrap|gift bag|floral foam)\b/i },
    { slug:'personal-care-salon',       label:'Personal Care & Salon',
      pattern:/\b(barber|salon|hair\b|nail polish|cosmetic|makeup|comb\b|shav|beauty|wig|manicure|pedicure|clipper|hair dryer|neck paper)\b/i },
    { slug:'plumbing-water',            label:'Plumbing & Water',
      pattern:/\b(pipe\b|ppr\b|pvc\b|valve|tap\b|faucet|basin|toilet|shower|shattaf|water pump|well pump|plumbing|elbow|drain|sink|cistern|mixer|hydrant|manchon|hose\b|water tank)\b/i },
    { slug:'safety-workwear',           label:'Safety & Workwear',
      pattern:/\b(helmet|safety\b|protective|fire extinguisher|fire blanket|ear muff|ear plug|goggle|glasses|mask\b|glove|respirator|reflective|life jacket|first aid|workwear|raincoat|rain coat|safety boot|safety shoe|lifting belt|whistle)\b/i },
    { slug:'scales-measuring',          label:'Scales & Measuring',
      pattern:/\b(scale\b|balance|weighing|measuring tape|tape measure|caliper|micrometer|spirit level|laser level|vernier|ruler|set square|protractor)\b/i },
    { slug:'sports-recreation',         label:'Sports & Recreation',
      pattern:/\b(sport|boxing|football|basketball|volleyball|tennis|badminton|gym|fitness|exercise|skipping rope|toy\b|game\b|arm trainer|hand grip|pedal)\b/i },
    { slug:'tools-workshop',            label:'Tools & Workshop',
      pattern:/\b(hammer|drill|saw\b|plier|wrench|spanner|screwdriver|chisel|file\b|grinder|sander|cutter|hex key|allen key|tool\b|workshop|toolbox|workbench|vice\b|clamp\b|jack stand|torque|impact driver)\b/i },
  ];

  
  const SORTED_CATEGORIES = [...CATEGORY_RULES].sort((a, b) =>
    a.label.localeCompare(b.label));

  
  const categoryCache = new Map();

  function getCategory(item) {
    if (categoryCache.has(item.sn)) return categoryCache.get(item.sn);
    const text = `${item.item} ${item.specification || ''}`.toLowerCase();
    
    if (/\bbarbed wire\b|\bwire mesh\b/.test(text)) {
      categoryCache.set(item.sn, 'fasteners-hardware'); return 'fasteners-hardware'; }
    if (/\bcar wash\b|\bcar shampoo\b/.test(text)) {
      categoryCache.set(item.sn, 'automotive-transport'); return 'automotive-transport'; }
    if (/\bbrush cutter\b/.test(text)) {
      categoryCache.set(item.sn, 'agriculture-garden'); return 'agriculture-garden'; }
    if (/\b(barber|salon|neck paper)\b/.test(text)) {
      categoryCache.set(item.sn, 'personal-care-salon'); return 'personal-care-salon'; }
    if (/\bcable tie\b/.test(text)) {
      categoryCache.set(item.sn, 'electrical-lighting'); return 'electrical-lighting'; }

    for (const rule of CATEGORY_RULES) {
      if (rule.pattern.test(text)) {
        categoryCache.set(item.sn, rule.slug); return rule.slug; }
    }
    categoryCache.set(item.sn, 'general');
    return 'general';
  }

  function getCategoryLabel(slug) {
    return CATEGORY_RULES.find(r => r.slug === slug)?.label ?? 'Other Products';
  }

  
  
  const sortedItems = [...items].sort((a, b) =>
    a.item.localeCompare(b.item));

  
  function slugToLabel(slug) {
    if (!slug) return null;
    return CATEGORY_RULES.find(r => r.slug === slug)?.label ?? null;
  }

  function readURLSlug() {
    return new URLSearchParams(window.location.search).get('categories') || null;
  }

  function pushSlug(slug) {
    const url = new URL(window.location.href);
    if (slug) { url.searchParams.set('categories', slug); }
    else       { url.searchParams.delete('categories'); }
    history.pushState({ categories: slug }, '', url.toString());
  }

  
  function buildTabs() {
    if (!catTabsEl) return;
    catTabsEl.innerHTML = '';

    
    const allBtn = document.createElement('button');
    allBtn.className = 'stock-cat-tab' + (activeSlug === null ? ' active' : '');
    allBtn.textContent = 'All Products';
    allBtn.dataset.slug = '';
    allBtn.setAttribute('role', 'tab');
    allBtn.setAttribute('aria-selected', String(activeSlug === null));
    allBtn.setAttribute('aria-label', 'Show all products');
    catTabsEl.appendChild(allBtn);

    
    for (const cat of SORTED_CATEGORIES) {
      const btn = document.createElement('button');
      btn.className = 'stock-cat-tab' + (activeSlug === cat.slug ? ' active' : '');
      btn.textContent = cat.label;
      btn.dataset.slug = cat.slug;
      btn.setAttribute('role', 'tab');
      btn.setAttribute('aria-selected', String(activeSlug === cat.slug));
      catTabsEl.appendChild(btn);
    }

    
    requestAnimationFrame(() => {
      const active = catTabsEl.querySelector('.stock-cat-tab.active');
      if (active) active.scrollIntoView({ inline: 'nearest', block: 'nearest' });
    });
  }

  
  function getFilteredItems() {
    const q = searchQuery.toLowerCase().trim();
    return sortedItems.filter(item => {
      const catOk = !activeSlug || getCategory(item) === activeSlug;
      const textOk = !q || item.item.toLowerCase().includes(q) ||
                     (item.specification || '').toLowerCase().includes(q);
      return catOk && textOk;
    });
  }

  function renderCards() {
    const filtered = getFilteredItems();
    const pageCount = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
    currentPage = Math.min(currentPage, pageCount);
    const start = (currentPage - 1) * PAGE_SIZE;
    const pageItems = filtered.slice(start, start + PAGE_SIZE);

    
    if (catHeading) {
      if (activeSlug) {
        catHeading.textContent = getCategoryLabel(activeSlug);
        catHeading.hidden = false;
      } else {
        catHeading.hidden = true;
      }
    }

    
    if (countEl) {
      countEl.textContent = filtered.length.toLocaleString() +
        ' product' + (filtered.length !== 1 ? 's' : '');
    }

    
    if (filtered.length === 0) {
      grid.innerHTML = '';
      if (emptyMsg) emptyMsg.hidden = false;
      if (paginationEl) paginationEl.classList.add('hidden');
      return;
    }
    if (emptyMsg) emptyMsg.hidden = true;

    grid.innerHTML = pageItems.map(item => {
      const media     = itemMedia[item.sn];
      const coverSrc  = media?.images?.[0] ?? '';
      const globalIdx = sortedItems.indexOf(item);

      const imgHTML = coverSrc
        ? `<img src="${esc(coverSrc)}" alt="${esc(item.item)}" loading="lazy"
               onerror="this.style.display='none';this.nextElementSibling.style.display='flex';" />
           <div class="inv-card-ph" style="display:none;">📦</div>`
        : `<div class="inv-card-ph">📦</div>`;

      return `
        <article class="inv-card" role="button" tabindex="0"
          data-idx="${globalIdx}"
          aria-label="${esc(item.item)}"
          onkeydown="if(event.key==='Enter'||event.key===' ')this.click()">
          <div class="inv-card-img">${imgHTML}</div>
          <div class="inv-card-body">
            <p class="inv-card-name">${esc(item.item)}</p>
            ${item.specification
              ? `<p class="inv-card-spec">${esc(item.specification)}</p>` : ''}
          </div>
          <div class="inv-card-foot">
            <button class="inv-view-btn" type="button" tabindex="-1"
              aria-hidden="true">View More →</button>
          </div>
        </article>`;
    }).join('');

    
    grid.querySelectorAll('.inv-card').forEach(card => {
      card.addEventListener('click', () => {
        const idx = parseInt(card.dataset.idx, 10);
        openDetail(sortedItems[idx]);
      });
    });

    
    renderPagination(pageCount);
  }

  
  function renderPagination(pageCount) {
    if (!paginationEl) return;
    if (pageCount <= 1) { paginationEl.classList.add('hidden'); return; }
    paginationEl.classList.remove('hidden');

    let html = `<button class="page-btn" data-page="${currentPage - 1}"
      ${currentPage === 1 ? 'disabled' : ''}>&#8249; Prev</button>`;

    let from = Math.max(1, Math.min(currentPage - 2, pageCount - 4));
    let to   = Math.min(pageCount, from + 4);
    if (from > 1) {
      html += `<button class="page-btn" data-page="1">1</button>`;
      if (from > 2) html += `<span class="page-dots">…</span>`;
    }
    for (let i = from; i <= to; i++) {
      html += `<button class="page-btn${i === currentPage ? ' active' : ''}"
        data-page="${i}" aria-label="Page ${i}"
        ${i === currentPage ? 'aria-current="page"' : ''}>${i}</button>`;
    }
    if (to < pageCount) {
      if (to < pageCount - 1) html += `<span class="page-dots">…</span>`;
      html += `<button class="page-btn" data-page="${pageCount}">${pageCount}</button>`;
    }
    html += `<button class="page-btn" data-page="${currentPage + 1}"
      ${currentPage === pageCount ? 'disabled' : ''}>Next &#8250;</button>`;

    paginationEl.innerHTML = html;
  }

  
  if (catTabsEl) {
    catTabsEl.addEventListener('click', e => {
      const btn = e.target.closest('.stock-cat-tab');
      if (!btn) return;
      const slug = btn.dataset.slug || null;
      if (slug === activeSlug) return;
      activeSlug   = slug;
      currentPage  = 1;
      searchQuery  = '';
      if (searchInput) { searchInput.value = ''; }
      if (searchClear) searchClear.classList.remove('visible');
      pushSlug(slug);
      buildTabs();
      renderCards();
      
      document.getElementById('inventoryCatalog')
        ?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    });
  }

  
  window.addEventListener('popstate', e => {
    activeSlug  = e.state?.categories ?? readURLSlug();
    currentPage = 1;
    buildTabs();
    renderCards();
  });

  
  if (searchInput) {
    searchInput.addEventListener('input', () => {
      searchQuery = searchInput.value;
      currentPage = 1;
      if (searchClear) searchClear.classList.toggle('visible', searchQuery.length > 0);
      renderCards();
    });
  }
  if (searchClear) {
    searchClear.addEventListener('click', () => {
      if (searchInput) searchInput.value = '';
      searchQuery = '';
      searchClear.classList.remove('visible');
      currentPage = 1;
      renderCards();
      searchInput?.focus();
    });
  }

  
  if (paginationEl) {
    paginationEl.addEventListener('click', e => {
      const btn = e.target.closest('.page-btn');
      if (!btn || btn.disabled) return;
      currentPage = parseInt(btn.dataset.page, 10);
      renderCards();
      document.getElementById('inventoryCatalog')
        ?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    });
  }

  
  function showMediaItem(index) {
    const media = activeMediaItems[index];
    if (!media || !previewEl) return;
    previewEl.hidden = false;
    if (media.type === 'video') {
      previewEl.innerHTML =
        `<video controls playsinline src="${esc(media.src)}"
           aria-label="${esc(media.name)} video"></video>`;
    } else {
      previewEl.innerHTML =
        `<img src="${esc(media.src)}" alt="${esc(media.name)} photo ${index + 1}" />`;
    }
    if (thumbStrip) {
      thumbStrip.querySelectorAll('.inv-thumb-btn').forEach((b, i) => {
        b.setAttribute('aria-pressed', String(i === index));
      });
    }
  }

  function openDetail(item) {
    const media = itemMedia[item.sn] || {};

    
    const photos = Array.isArray(media.images)
      ? media.images.filter(Boolean).slice(0, 10) : [];
    const videoSrc = typeof media.video === 'string' ? media.video.trim() : '';

    activeMediaItems = [
      ...photos.map((src, i) => ({
        type: 'image', src, name: item.item, label: `Photo ${i + 1}` })),
      ...(videoSrc ? [{ type: 'video', src: videoSrc, name: item.item, label: 'Video' }] : [])
    ];

    
    const catSlug  = getCategory(item);
    const catLabel = media.category || getCategoryLabel(catSlug);
    if (modalCat)  modalCat.textContent  = catLabel;
    if (modalName) modalName.textContent = item.item;

    
    if (modalDesc) {
      modalDesc.textContent = media.description
        || (item.specification ? `Specification: ${item.specification}` : '')
        || 'Product details will be added.';
    }

    
    const specs = buildSpecRows(item, media);
    if (modalSpec && modalSpecTb) {
      if (specs.length > 0) {
        modalSpecTb.innerHTML = specs.map(([k, v]) =>
          `<tr><th>${esc(k)}</th><td>${esc(v)}</td></tr>`).join('');
        modalSpec.hidden = false;
      } else {
        modalSpec.hidden = true;
      }
    }

    
    if (modalUses) {
      const uses = Array.isArray(media.uses) ? media.uses.filter(Boolean) : [];
      modalUses.innerHTML = uses.length
        ? uses.map(u => `<li>${esc(u)}</li>`).join('')
        : '<li>Usage information will be added.</li>';
    }

    
    if (modalNews) {
      modalNews.innerHTML =
        `<strong>Latest:</strong> ${esc(media.news || 'Product news will be added.')}`;
    }

    
    if (thumbStrip) {
      thumbStrip.innerHTML = activeMediaItems.length
        ? activeMediaItems.map((m, i) =>
            m.type === 'video'
              ? `<button class="inv-thumb-btn inv-thumb-video" type="button"
                   data-idx="${i}" aria-pressed="false" aria-label="Play video">
                   <span class="inv-thumb-ph inv-thumb-video">▶<span>Video</span></span>
                 </button>`
              : `<button class="inv-thumb-btn" type="button"
                   data-idx="${i}" aria-pressed="false"
                   aria-label="${esc(item.item)} photo ${i + 1}">
                   <img src="${esc(m.src)}" alt=""
                     onerror="this.style.display='none';
                       this.nextElementSibling.style.display='flex';" />
                   <div class="inv-thumb-ph" style="display:none;">📦</div>
                 </button>`
          ).join('')
        : `<p class="inv-no-media">Photos will be added for this product.</p>`;
    }

    
    if (previewEl) {
      if (activeMediaItems.length > 0) {
        showMediaItem(0);
      } else {
        previewEl.innerHTML =
          `<div style="font-size:4rem;color:#ccc;padding:40px;">📦</div>`;
        previewEl.hidden = false;
      }
    }

    
    if (modalOverlay) {
      modalOverlay.classList.add('open');
      modalOverlay.setAttribute('aria-hidden', 'false');
      document.body.style.overflow = 'hidden';
      modalClose?.focus();
    }
  }

  
  function buildSpecRows(item, media) {
    const rows = [];
    
    if (media.specs && typeof media.specs === 'object') {
      for (const [k, v] of Object.entries(media.specs)) {
        if (v) rows.push([k, v]);
      }
    }
    
    if (rows.length === 0) {
      if (item.specification)   rows.push(['Specification', item.specification]);
      if (media.sizes)          rows.push(['Available Sizes', media.sizes]);
      if (item.piecesPerCarton) rows.push(['PCS / CTN', item.piecesPerCarton]);
      if (media.powerSource)    rows.push(['Power Source', media.powerSource]);
    }
    return rows;
  }

  function closeDetail() {
    if (modalOverlay) {
      modalOverlay.classList.remove('open');
      modalOverlay.setAttribute('aria-hidden', 'true');
      document.body.style.overflow = '';
    }
    
    previewEl?.querySelector('video')?.pause();
    activeMediaItems = [];
  }

  
  if (thumbStrip) {
    thumbStrip.addEventListener('click', e => {
      const btn = e.target.closest('[data-idx]');
      if (btn) showMediaItem(parseInt(btn.dataset.idx, 10));
    });
  }

  
  if (modalClose) modalClose.addEventListener('click', closeDetail);

  
  if (modalOverlay) {
    modalOverlay.addEventListener('click', e => {
      if (e.target === modalOverlay) closeDetail();
    });
  }

  
  document.addEventListener('keydown', e => {
    if (e.key === 'Escape' && modalOverlay?.classList.contains('open')) closeDetail();
  });

  
  
  activeSlug = readURLSlug();
  
  if (activeSlug && !CATEGORY_RULES.find(r => r.slug === activeSlug)) {
    activeSlug = null;
  }

  buildTabs();
  renderCards();

  
  grid.setAttribute('aria-busy', 'false');

})();