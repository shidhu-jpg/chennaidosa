/* ============================================
   CHENNAI DOSA PLAZA — Main Script
   WhatsApp Order Builder + UI Interactions
   ============================================ */

(function () {
  'use strict';

  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const WHATSAPP_NUMBER = '918757196238';
  const WHATSAPP_NAME = 'Chennai Dosa Plaza';

  // In-memory order state (no localStorage)
  const order = {};

  /* ------------------------------------------
     MOBILE MENU
  ------------------------------------------ */
  const mobileToggle = document.querySelector('.nav-mobile-toggle');
  const mobileMenu = document.querySelector('.mobile-menu');

  if (mobileToggle && mobileMenu) {
    mobileToggle.addEventListener('click', function () {
      const isOpen = mobileMenu.classList.toggle('open');
      mobileToggle.classList.toggle('open');
      mobileToggle.setAttribute('aria-expanded', isOpen);
      document.body.style.overflow = isOpen ? 'hidden' : '';
    });
  }

  window.closeMobileMenu = function () {
    if (mobileMenu) mobileMenu.classList.remove('open');
    if (mobileToggle) {
      mobileToggle.classList.remove('open');
      mobileToggle.setAttribute('aria-expanded', 'false');
    }
    document.body.style.overflow = '';
  };

  /* ------------------------------------------
     QUANTITY STEPPERS
  ------------------------------------------ */
  function updateOrderBar() {
    const orderBar = document.getElementById('orderBar');
    const orderCount = document.getElementById('orderCount');
    const orderTotal = document.getElementById('orderTotal');
    const orderWhatsApp = document.getElementById('orderWhatsApp');

    if (!orderBar) return;

    let totalItems = 0;
    let totalPrice = 0;

    Object.keys(order).forEach(function (key) {
      const item = order[key];
      if (item.qty > 0) {
        totalItems += item.qty;
        totalPrice += item.qty * item.price;
      }
    });

    if (totalItems > 0) {
      orderBar.classList.add('visible');
      document.body.classList.add('has-order-bar');
    } else {
      orderBar.classList.remove('visible');
      document.body.classList.remove('has-order-bar');
    }

    if (orderCount) orderCount.textContent = totalItems;
    if (orderTotal) orderTotal.textContent = totalPrice;

    // Build WhatsApp message
    if (orderWhatsApp) {
      let lines = ['Hi ' + WHATSAPP_NAME + ', I\'d like to order:'];
      lines.push('');
      Object.keys(order).forEach(function (key) {
        const item = order[key];
        if (item.qty > 0) {
          lines.push(item.qty + 'x ' + item.name + ' — ₹' + (item.qty * item.price));
        }
      });
      lines.push('');
      lines.push('Total: ₹' + totalPrice);
      lines.push('');
      lines.push('Please confirm availability and delivery time.');

      const msg = encodeURIComponent(lines.join('\n'));
      orderWhatsApp.href = 'https://wa.me/' + WHATSAPP_NUMBER + '?text=' + msg;
    }
  }

  document.querySelectorAll('.menu-item').forEach(function (el) {
    const minusBtn = el.querySelector('.qty-minus');
    const plusBtn = el.querySelector('.qty-plus');
    const qtyEl = el.querySelector('.qty-value');

    if (!minusBtn || !plusBtn || !qtyEl) return;

    const name = el.getAttribute('data-name');
    const price = parseInt(el.getAttribute('data-price'), 10);

    // Initialize order entry
    order[name] = { name: name, price: price, qty: 0 };

    plusBtn.addEventListener('click', function () {
      order[name].qty++;
      qtyEl.textContent = order[name].qty;
      updateOrderBar();
    });

    minusBtn.addEventListener('click', function () {
      if (order[name].qty > 0) {
        order[name].qty--;
        qtyEl.textContent = order[name].qty;
        updateOrderBar();
      }
    });
  });

  /* ------------------------------------------
     VEG / NON-VEG FILTER
  ------------------------------------------ */
  const filterBtns = document.querySelectorAll('.filter-btn');

  filterBtns.forEach(function (btn) {
    btn.addEventListener('click', function () {
      filterBtns.forEach(function (b) {
        b.classList.remove('active');
        b.setAttribute('aria-checked', 'false');
      });
      btn.classList.add('active');
      btn.setAttribute('aria-checked', 'true');

      const filter = btn.getAttribute('data-filter');

      document.querySelectorAll('.menu-item').forEach(function (item) {
        if (filter === 'all') {
          item.classList.remove('hidden');
        } else if (filter === 'veg') {
          item.classList.toggle('hidden', item.getAttribute('data-type') !== 'veg');
        } else if (filter === 'nonveg') {
          item.classList.toggle('hidden', item.getAttribute('data-type') !== 'nonveg');
        }
      });

      // Show/hide category sections if all items hidden
      document.querySelectorAll('.menu-category').forEach(function (cat) {
        const visibleItems = cat.querySelectorAll('.menu-item:not(.hidden)');
        cat.classList.toggle('hidden', visibleItems.length === 0);
      });
    });
  });

  /* ------------------------------------------
     CATEGORY TABS
  ------------------------------------------ */
  const categoryTabs = document.querySelectorAll('.category-tab');
  const menuCategories = document.querySelectorAll('.menu-category');

  categoryTabs.forEach(function (tab) {
    tab.addEventListener('click', function () {
      categoryTabs.forEach(function (t) {
        t.classList.remove('active');
        t.setAttribute('aria-selected', 'false');
      });
      tab.classList.add('active');
      tab.setAttribute('aria-selected', 'true');

      const target = tab.getAttribute('data-category');
      const section = document.querySelector('.menu-category[data-category="' + target + '"]');

      if (section) {
        const tabsHeight = document.querySelector('.category-tabs-wrapper').offsetHeight;
        const navHeight = document.querySelector('.navbar').offsetHeight;
        const top = section.getBoundingClientRect().top + window.pageYOffset - tabsHeight - navHeight - 16;

        window.scrollTo({ top: top, behavior: prefersReducedMotion ? 'auto' : 'smooth' });
      }
    });
  });

  // Update active tab on scroll (Menu page only)
  if (menuCategories.length > 0 && categoryTabs.length > 0) {
    function updateActiveTab() {
      const tabsHeight = document.querySelector('.category-tabs-wrapper');
      if (!tabsHeight) return;

      const scrollPos = window.scrollY + tabsHeight.offsetHeight + 80;

      let currentCategory = '';
      menuCategories.forEach(function (cat) {
        if (cat.classList.contains('hidden')) return;
        if (cat.offsetTop <= scrollPos) {
          currentCategory = cat.getAttribute('data-category');
        }
      });

      if (currentCategory) {
        categoryTabs.forEach(function (tab) {
          tab.classList.toggle('active', tab.getAttribute('data-category') === currentCategory);
          tab.setAttribute('aria-selected', tab.getAttribute('data-category') === currentCategory ? 'true' : 'false');
        });
      }
    }

    window.addEventListener('scroll', updateActiveTab, { passive: true });
  }

  /* ------------------------------------------
     COUNT-UP ANIMATION (Home page stats)
  ------------------------------------------ */
  const statNumbers = document.querySelectorAll('.stat-number[data-target]');

  if (statNumbers.length > 0 && !prefersReducedMotion) {
    let statsAnimated = false;

    function animateCountUp() {
      if (statsAnimated) return;

      const statsSection = document.querySelector('.stats-strip');
      if (!statsSection) return;

      const rect = statsSection.getBoundingClientRect();
      if (rect.top < window.innerHeight * 0.85) {
        statsAnimated = true;

        statNumbers.forEach(function (el) {
          const target = parseInt(el.getAttribute('data-target'), 10);
          const suffix = el.getAttribute('data-suffix') || '';
          const duration = 2000;
          const start = performance.now();

          function tick(now) {
            const elapsed = now - start;
            const progress = Math.min(elapsed / duration, 1);
            // Ease-out cubic
            const eased = 1 - Math.pow(1 - progress, 3);
            const current = Math.round(eased * target);
            el.textContent = current.toLocaleString('en-IN') + suffix;
            if (progress < 1) {
              requestAnimationFrame(tick);
            }
          }

          requestAnimationFrame(tick);
        });
      }
    }

    window.addEventListener('scroll', animateCountUp, { passive: true });
    animateCountUp(); // Check on load in case section is already visible
  } else if (statNumbers.length > 0 && prefersReducedMotion) {
    // Show final values immediately
    statNumbers.forEach(function (el) {
      const target = parseInt(el.getAttribute('data-target'), 10);
      const suffix = el.getAttribute('data-suffix') || '';
      el.textContent = target.toLocaleString('en-IN') + suffix;
    });
  }

  /* ------------------------------------------
     FADE-IN ON SCROLL
  ------------------------------------------ */
  const fadeEls = document.querySelectorAll('.fade-in');

  if (fadeEls.length > 0 && !prefersReducedMotion) {
    const fadeObserver = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add('visible');
          fadeObserver.unobserve(entry.target);
        }
      });
    }, { threshold: 0.15, rootMargin: '0px 0px -40px 0px' });

    fadeEls.forEach(function (el) {
      fadeObserver.observe(el);
    });
  } else if (fadeEls.length > 0 && prefersReducedMotion) {
    fadeEls.forEach(function (el) {
      el.classList.add('visible');
    });
  }

  /* ------------------------------------------
     SMOOTH SCROLL FOR ANCHOR LINKS
  ------------------------------------------ */
  document.querySelectorAll('a[href^="#"]').forEach(function (link) {
    link.addEventListener('click', function (e) {
      const href = link.getAttribute('href');
      if (href === '#') return;

      const target = document.querySelector(href);
      if (target) {
        e.preventDefault();
        const navHeight = document.querySelector('.navbar')
          ? document.querySelector('.navbar').offsetHeight + document.querySelector('.announcement-bar').offsetHeight
          : 0;
        const top = target.getBoundingClientRect().top + window.pageYOffset - navHeight - 16;
        window.scrollTo({ top: top, behavior: prefersReducedMotion ? 'auto' : 'smooth' });
        closeMobileMenu();
      }
    });
  });

})();
