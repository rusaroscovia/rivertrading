document.documentElement.classList.add('js');

document.addEventListener('DOMContentLoaded', () => {
  const motionPreference = window.matchMedia('(prefers-reduced-motion: reduce)');

  const navbar = document.getElementById('navbar');
  const scrollTopBtn = document.getElementById('scrollTop');
  const categoryPageFiles = new Set([
    'cat-agriculture.html',
    'cat-chemical.html',
    'cat-construction.html',
    'cat-electrical.html',
    'cat-handtools.html',
    'cat-sanitary.html',
    'party-supplies.html',
    'safety-equipment.html',
    'salon-assets.html',
    'special-products.html',
    'tailoring.html'
  ]);
  const currentPageFile = window.location.pathname.split('/').pop();
  if (categoryPageFiles.has(currentPageFile)) {
    document.querySelector('.subcat-nav')?.remove();
  }

  const whatsappButton = document.createElement('a');
  whatsappButton.className = 'whatsapp-float';
  whatsappButton.href = 'https://wa.me/250788386303?text=' + encodeURIComponent('Hello River Trading team, I would like to chat with you.');
  whatsappButton.target = '_blank';
  whatsappButton.rel = 'noopener noreferrer';
  whatsappButton.setAttribute('aria-label', 'Chat with River Trading on WhatsApp');
  whatsappButton.title = 'Chat with us on WhatsApp';
  const stylesheet = document.querySelector('link[rel="stylesheet"][href*="style.css"]');
  const isProductPage = categoryPageFiles.has(currentPageFile) || currentPageFile === 'products.html';
  if (isProductPage && currentPageFile !== 'products.html') {
    
    
    const productCardStylesheet = document.createElement('link');
    productCardStylesheet.rel = 'stylesheet';
    productCardStylesheet.href = new URL('../css/product-card-gallery.css?v=2', stylesheet.href).href;
    document.head.appendChild(productCardStylesheet);

    const productDetailScript = document.createElement('script');
    productDetailScript.src = new URL('../js/product-detail-modal.js?v=2', stylesheet.href).href;
    document.body.appendChild(productDetailScript);

    const productImageViewerScript = document.createElement('script');
    productImageViewerScript.src = new URL('../js/product-image-viewer.js?v=2', stylesheet.href).href;
    document.body.appendChild(productImageViewerScript);
  }
  const whatsappIcon = document.createElement('img');
  whatsappIcon.src = new URL('../images/whatsapp-icon-round.png', stylesheet.href).href;
  whatsappIcon.alt = '';
  whatsappIcon.setAttribute('aria-hidden', 'true');
  whatsappButton.appendChild(whatsappIcon);
  document.body.appendChild(whatsappButton);

  window.addEventListener('scroll', () => {
    if (navbar) {
      if (window.scrollY > 60) {
        navbar.classList.add('scrolled');
      } else {
        navbar.classList.remove('scrolled');
      }
    }

    if (scrollTopBtn) {
      if (window.scrollY > 60) {
        scrollTopBtn.classList.add('visible');
      } else {
        scrollTopBtn.classList.remove('visible');
      }
    }

    const sections = document.querySelectorAll('section[id]');
    sections.forEach(sec => {
      const top = sec.getBoundingClientRect().top;
      const link = document.querySelector(`.nav-menu a[href="#${sec.id}"]`);
      if (link) {
        if (top <= 100 && top > -sec.offsetHeight + 100) {
          document.querySelectorAll('.nav-menu a').forEach(l => l.classList.remove('active'));
          link.classList.add('active');
        }
      }
    });
  });

  if (scrollTopBtn) {
    scrollTopBtn.addEventListener('click', () => {
      window.scrollTo({ top: 0, behavior: motionPreference.matches ? 'auto' : 'smooth' });
    });
  }

  const hamburger = document.querySelector('.hamburger');
  const navMenu   = document.querySelector('.nav-menu');

  if (hamburger && navMenu) {
    if (!navMenu.id) navMenu.id = 'primary-navigation';
    hamburger.setAttribute('aria-controls', navMenu.id);

    hamburger.addEventListener('click', () => {
      hamburger.classList.toggle('open');
      navMenu.classList.toggle('open');
      hamburger.setAttribute('aria-expanded', hamburger.classList.contains('open') ? 'true' : 'false');
    });

    navMenu.querySelectorAll('a:not(.has-dropdown > a)').forEach(link => {
      link.addEventListener('click', () => {
        hamburger.classList.remove('open');
        navMenu.classList.remove('open');
        hamburger.setAttribute('aria-expanded', 'false');

        navMenu.querySelectorAll('li.has-dropdown').forEach(d => d.classList.remove('open'));
      });
    });

    document.addEventListener('keydown', event => {
      if (event.key === 'Escape' && navMenu.classList.contains('open')) {
        hamburger.classList.remove('open');
        navMenu.classList.remove('open');
        hamburger.setAttribute('aria-expanded', 'false');
        navMenu.querySelectorAll('li.has-dropdown').forEach(d => d.classList.remove('open'));
        hamburger.focus();
      }
    });
  }

  const dropdownParents = document.querySelectorAll('.nav-menu li.has-dropdown');

  dropdownParents.forEach(parent => {
    const trigger = parent.querySelector(':scope > a');

    trigger.addEventListener('click', (e) => {
      e.preventDefault();
      const isOpen = parent.classList.contains('open');

      dropdownParents.forEach(p => p.classList.remove('open'));
      if (!isOpen) parent.classList.add('open');
    });
  });

  document.addEventListener('click', (e) => {
    if (!e.target.closest('.has-dropdown')) {
      dropdownParents.forEach(p => p.classList.remove('open'));
    }
  });

  const landingPhotos = Array.isArray(window.RIVER_PHOTOS) ? window.RIVER_PHOTOS : [];
  const sliderEl       = document.querySelector('.slider');
  const dotsWrap       = document.querySelector('.slider-dots');

  if (sliderEl && landingPhotos.length > 0) {
    sliderEl.querySelectorAll('.slide').forEach(el => el.remove());

    landingPhotos.forEach((photo, i) => {
      const slide = document.createElement('div');
      slide.className = 'slide slide-' + ((i % 3) + 1) + (i === 0 ? ' active' : '');
      slide.setAttribute('aria-hidden', i === 0 ? 'false' : 'true');

      const visual = document.createElement('div');
      visual.className = 'slide-visual';

      const img = document.createElement('img');
      img.alt = photo.alt || '';
      img.decoding = 'async';
      img.dataset.src = photo.src;
      if (i === 0) {
        img.fetchPriority = 'high';
        img.src = photo.src;
      }

      img.onerror = function () { this.style.display = 'none'; };

      visual.appendChild(img);
      slide.appendChild(visual);
      sliderEl.insertBefore(slide, dotsWrap);
    });

    if (dotsWrap) {
      dotsWrap.innerHTML = '';
      landingPhotos.forEach((photo, i) => {
        const dot = document.createElement('button');
        dot.className = 'dot' + (i === 0 ? ' active' : '');
        dot.setAttribute('role', 'tab');
        dot.setAttribute('aria-selected', i === 0 ? 'true' : 'false');
        dot.setAttribute('aria-label', 'Slide ' + (i + 1) + ': ' + (photo.alt || 'product photo'));
        dotsWrap.appendChild(dot);
      });
    }
  }

  const slides    = sliderEl ? sliderEl.querySelectorAll('.slide') : [];
  const dots      = dotsWrap ? dotsWrap.querySelectorAll('.dot') : [];
  const prevBtn   = document.querySelector('.slider-arrow.prev');
  const nextBtn   = document.querySelector('.slider-arrow.next');

  let current  = 0;
  let autoPlay = null;

  const heroViewport = sliderEl;

  function loadSlideImage(index) {
    const image = slides[index] && slides[index].querySelector('img[data-src]');
    if (image) {
      image.src = image.dataset.src;
      delete image.dataset.src;
    }
  }

  function goToSlide(n) {
    slides[current].classList.remove('active');
    slides[current].setAttribute('aria-hidden', 'true');
    if (dots[current]) dots[current].classList.remove('active');
    if (dots[current]) dots[current].setAttribute('aria-selected', 'false');
    current = (n + slides.length) % slides.length;
    slides[current].classList.add('active');
    slides[current].setAttribute('aria-hidden', 'false');
    if (dots[current]) dots[current].classList.add('active');
    if (dots[current]) dots[current].setAttribute('aria-selected', 'true');
    loadSlideImage(current);
    loadSlideImage((current + 1) % slides.length);
  }

  function startAutoPlay() {
    if (!autoPlay && !motionPreference.matches && !document.hidden) {
      autoPlay = setInterval(() => goToSlide(current + 1), 5000);
    }
  }

  function stopAutoPlay() {
    clearInterval(autoPlay);
    autoPlay = null;
  }

  if (slides.length > 0) {
    loadSlideImage(0);
    loadSlideImage(1 % slides.length);
    startAutoPlay();

    if (prevBtn) prevBtn.addEventListener('click', () => { stopAutoPlay(); goToSlide(current - 1); startAutoPlay(); });
    if (nextBtn) nextBtn.addEventListener('click', () => { stopAutoPlay(); goToSlide(current + 1); startAutoPlay(); });

    dots.forEach((dot, i) => {
      dot.addEventListener('click', () => { stopAutoPlay(); goToSlide(i); startAutoPlay(); });
    });

    if (heroViewport) {
      heroViewport.addEventListener('mouseenter', stopAutoPlay);
      heroViewport.addEventListener('mouseleave', startAutoPlay);
      heroViewport.addEventListener('focusin', stopAutoPlay);
      heroViewport.addEventListener('focusout', event => {
        if (!heroViewport.contains(event.relatedTarget)) startAutoPlay();
      });
    }

    document.addEventListener('visibilitychange', () => {
      if (document.hidden) stopAutoPlay();
      else startAutoPlay();
    });
  }

  motionPreference.addEventListener('change', event => {
    if (event.matches) {
      stopAutoPlay();
    } else {
      startAutoPlay();
    }
  });

  const counters = document.querySelectorAll('.num[data-target]');

  if (motionPreference.matches) {
    counters.forEach(el => {
      el.textContent = (el.dataset.target || '0') + (el.dataset.suffix || '');
    });
  }

  const countObserver = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        const el     = entry.target;
        const target = parseInt(el.dataset.target);
        const suffix = el.dataset.suffix || '';
        let count = 0;
        const step  = Math.ceil(target / 60);
        const timer = setInterval(() => {
          count += step;
          if (count >= target) {
            count = target;
            clearInterval(timer);
          }
          el.textContent = count + suffix;
        }, 25);
        countObserver.unobserve(el);
      }
    });
  }, { threshold: 0.5 });

  if (!motionPreference.matches) counters.forEach(c => countObserver.observe(c));

  const reveals = document.querySelectorAll('.reveal, .reveal-left, .reveal-right');

  const revealObserver = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('visible');
        revealObserver.unobserve(entry.target);
      }
    });
  }, { threshold: 0.08, rootMargin: '0px 0px -40px 0px' });

  if (motionPreference.matches) {
    reveals.forEach(el => el.classList.add('visible'));
  } else {
    reveals.forEach(el => revealObserver.observe(el));
  }

  setTimeout(() => {
    reveals.forEach(el => {
      const rect = el.getBoundingClientRect();
      if (rect.top < window.innerHeight && rect.bottom > 0) {
        el.classList.add('visible');
      }
    });
  }, 100);

});