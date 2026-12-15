(function () {
    'use strict';

    // 1. Sticky Header on Scroll
    var header = document.getElementById('siteHeader');
    function updateHeaderScroll() {
        if (!header) return;
        if (window.scrollY > 30) {
            header.classList.add('is-scrolled');
        } else {
            header.classList.remove('is-scrolled');
        }
    }
    window.addEventListener('scroll', updateHeaderScroll, { passive: true });
    updateHeaderScroll();

    // 2. Mobile Hamburger Drawer & Accordion Submenus
    var mobileToggle = document.getElementById('mobileMenuToggle');
    var mobileDrawer = document.getElementById('mobileDrawer');
    if (mobileToggle && mobileDrawer) {
        mobileToggle.addEventListener('click', function () {
            var open = mobileDrawer.classList.toggle('is-open');
            mobileToggle.setAttribute('aria-expanded', open ? 'true' : 'false');
            mobileToggle.querySelector('.hamburger-icon').textContent = open ? '✕' : '☰';
        });
    }

    document.querySelectorAll('.mobile-acc-btn').forEach(function (btn) {
        btn.addEventListener('click', function () {
            btn.parentElement.classList.toggle('is-open');
        });
    });

    // 3. Process Carousel & Tabs (Auto-play 3.5s)
    var processCarousel = document.getElementById('homeProcessCarousel');
    if (processCarousel) {
        var slides = processCarousel.querySelectorAll('.process-slide');
        var tabs = document.querySelectorAll('.js-process-tabs .process-step-node');
        var current = 0;

        function showSlide(idx) {
            current = (idx + slides.length) % slides.length;
            slides.forEach(function (s, i) { s.classList.toggle('is-active', i === current); });
            tabs.forEach(function (t, i) { t.classList.toggle('is-active', i === current); });
        }

        tabs.forEach(function (tab) {
            tab.addEventListener('click', function () {
                showSlide(parseInt(tab.getAttribute('data-slide'), 10) || 0);
            });
        });
        var prevBtn = processCarousel.querySelector('.js-carousel-prev');
        var nextBtn = processCarousel.querySelector('.js-carousel-next');
        if (prevBtn) prevBtn.addEventListener('click', function () { showSlide(current - 1); });
        if (nextBtn) nextBtn.addEventListener('click', function () { showSlide(current + 1); });

        var autoTimer = setInterval(function () { showSlide(current + 1); }, 3500);
        processCarousel.addEventListener('mouseenter', function () { clearInterval(autoTimer); });
        processCarousel.addEventListener('mouseleave', function () {
            clearInterval(autoTimer);
            autoTimer = setInterval(function () { showSlide(current + 1); }, 3500);
        });
    }

    // 3b. Clientele Logo Dot Carousel
    document.querySelectorAll('[data-carousel="clientele"]').forEach(function (wrap) {
        var track = wrap.querySelector('.clientele-track');
        var cSlides = Array.prototype.slice.call(wrap.querySelectorAll('.client-logo-slide'));
        var dots = Array.prototype.slice.call(wrap.querySelectorAll('.clientele-dot'));
        if (!track || cSlides.length === 0) return;

        var cIdx = 0;
        function renderClientele(start) {
            cIdx = (start + cSlides.length) % cSlides.length;
            var visibleCount = window.innerWidth <= 640 ? 2 : 5;
            cSlides.forEach(function (s) { s.classList.remove('is-visible'); });
            for (var k = 0; k < visibleCount; k++) {
                var target = cSlides[(cIdx + k) % cSlides.length];
                target.classList.add('is-visible');
                target.style.order = k;
            }
            dots.forEach(function (d, i) { d.classList.toggle('is-active', i === cIdx); });
        }

        dots.forEach(function (dot) {
            dot.addEventListener('click', function () {
                renderClientele(parseInt(dot.getAttribute('data-dot'), 10) || 0);
            });
        });

        renderClientele(0);
        var cTimer = setInterval(function () { renderClientele(cIdx + 1); }, 3000);
        wrap.addEventListener('mouseenter', function () { clearInterval(cTimer); });
        wrap.addEventListener('mouseleave', function () {
            clearInterval(cTimer);
            cTimer = setInterval(function () { renderClientele(cIdx + 1); }, 3000);
        });
        window.addEventListener('resize', function () { renderClientele(cIdx); });
    });

    // 4. FAQ Accordion + Live Search
    document.querySelectorAll('.faq-question').forEach(function (btn) {
        btn.addEventListener('click', function () {
            var item = btn.parentElement;
            var answer = item.querySelector('.faq-answer');
            var icon = btn.querySelector('.faq-toggle-icon');
            var isOpen = item.classList.toggle('is-open');
            btn.setAttribute('aria-expanded', isOpen ? 'true' : 'false');
            if (answer) answer.hidden = !isOpen;
            if (icon) icon.textContent = isOpen ? '−' : '+';
        });
    });

    var faqSearchInput = document.getElementById('faqSearchInput');
    if (faqSearchInput) {
        faqSearchInput.addEventListener('input', function () {
            var q = faqSearchInput.value.trim().toLowerCase();
            document.querySelectorAll('#faqListContainer .faq-item').forEach(function (item) {
                var txt = item.textContent.toLowerCase();
                item.style.display = (q === '' || txt.indexOf(q) !== -1) ? '' : 'none';
            });
        });
    }

    // 5. Product Detail Tabs
    document.querySelectorAll('.js-tabs .tab-btn').forEach(function (btn) {
        btn.addEventListener('click', function () {
            var targetId = btn.getAttribute('data-tab');
            document.querySelectorAll('.js-tabs .tab-btn').forEach(function (b) { b.classList.remove('is-active'); });
            document.querySelectorAll('.tab-panel').forEach(function (p) { p.hidden = true; p.classList.remove('is-active'); });
            btn.classList.add('is-active');
            var panel = document.getElementById(targetId);
            if (panel) { panel.hidden = false; panel.classList.add('is-active'); }
        });
    });

    // 6. Gallery Filter Tabs
    document.querySelectorAll('.js-gallery-tabs .tab-btn').forEach(function (btn) {
        btn.addEventListener('click', function () {
            var filter = btn.getAttribute('data-filter');
            document.querySelectorAll('.js-gallery-tabs .tab-btn').forEach(function (b) { b.classList.remove('is-active'); });
            btn.classList.add('is-active');
            document.querySelectorAll('.gallery-tile').forEach(function (tile) {
                var cat = tile.getAttribute('data-cat');
                tile.classList.toggle('is-hidden', filter !== 'all' && cat !== filter);
            });
        });
    });

    // 7. Quote Modal & Lightbox Modal
    var quoteModal = document.getElementById('quoteModal');
    var lightboxModal = document.getElementById('lightboxModal');
    var lightboxImg = document.getElementById('lightboxImg');
    var lightboxCaption = document.getElementById('lightboxCaption');

    document.querySelectorAll('.js-open-quote-modal').forEach(function (trigger) {
        trigger.addEventListener('click', function () {
            if (quoteModal) {
                quoteModal.classList.add('is-open');
                quoteModal.setAttribute('aria-hidden', 'false');
            }
        });
    });

    document.querySelectorAll('.js-lightbox').forEach(function (tile) {
        tile.addEventListener('click', function () {
            if (!lightboxModal || !lightboxImg) return;
            lightboxImg.src = tile.getAttribute('data-src') || '';
            lightboxImg.alt = tile.getAttribute('data-caption') || '';
            if (lightboxCaption) lightboxCaption.textContent = tile.getAttribute('data-caption') || '';
            lightboxModal.classList.add('is-open');
            lightboxModal.setAttribute('aria-hidden', 'false');
        });
    });

    document.querySelectorAll('.js-close-modal').forEach(function (btn) {
        btn.addEventListener('click', function () {
            var overlay = btn.closest('.modal-overlay');
            overlay.classList.remove('is-open');
            overlay.setAttribute('aria-hidden', 'true');
        });
    });

    document.querySelectorAll('.modal-overlay').forEach(function (overlay) {
        overlay.addEventListener('click', function (e) {
            if (e.target === overlay) {
                overlay.classList.remove('is-open');
                overlay.setAttribute('aria-hidden', 'true');
            }
        });
    });

    // 8. Static Client-Side Form Handling (Zero backend dependency)
    document.querySelectorAll('.js-ajax-form').forEach(function (form) {
        form.addEventListener('submit', function (e) {
            e.preventDefault();
            var feedback = form.querySelector('.form-feedback');
            var requiredInputs = form.querySelectorAll('[required]');
            var valid = true;
            requiredInputs.forEach(function (inp) {
                if (!inp.value.trim()) valid = false;
            });
            if (feedback) {
                if (valid) {
                    feedback.textContent = 'Thank you! Your enquiry has been received. Our team will contact you shortly.';
                    feedback.style.color = '#5c8312';
                    form.reset();
                } else {
                    feedback.textContent = 'Please fill in all required fields.';
                    feedback.style.color = '#c0392b';
                }
            }
        });
    });

    // 9. Static Client-Side Search (on search.html / /search)
    var searchList = document.querySelector('.search-results-list');
    var searchForm = document.querySelector('form[role="search"]');
    if (searchForm && window.location.pathname.indexOf('search') !== -1) {
        var params = new URLSearchParams(window.location.search);
        var q = (params.get('s') || '').trim().toLowerCase();
        var input = searchForm.querySelector('input[name="s"]');
        if (input && q) input.value = params.get('s');

        var staticIndex = [
            { type: 'Category', title: 'Skin Care Range', url: '/bointernational-html/product-category/skincare', desc: 'Anti-ageing serums, creams, lotions, face washes, sunscreens, toners, and masks.' },
            { type: 'Category', title: 'Hair Care Range', url: '/bointernational-html/product-category/haircare', desc: 'Sulfate-free shampoos, conditioners, hair masks, serums, and herbal hair oils.' },
            { type: 'Category', title: 'Mother Care Range', url: '/bointernational-html/product-category/mother-care', desc: 'Stretch mark creams, oils, and breast firming creams.' },
            { type: 'Product', title: 'Private Label Bakuchiol Serum Manufacturer', url: '/bointernational-html/product/private-label-bakuchiol-serum-manufacturer', desc: 'Gentle plant-derived retinol alternative serum for anti-ageing & collagen boost.' },
            { type: 'Product', title: 'Private Label Anti Stretch Marks Cream Manufacturer', url: '/bointernational-html/product/private-label-anti-stretch-marks-cream-manufacturer', desc: 'Cocoa butter & centella stretch mark cream for maternity care.' },
            { type: 'Service', title: 'Private Label Cosmetic Manufacturing', url: '/bointernational-html/private-label-third-party-cosmetic-manufacturer', desc: 'Turnkey private label cosmetics manufacturing in India.' },
            { type: 'Service', title: 'Contract Manufacturing', url: '/bointernational-html/contract-manufacturing', desc: 'End-to-end cosmetic contract manufacturing at scale.' },
            { type: 'Service', title: 'Custom Formulation', url: '/bointernational-html/custom-formulation', desc: 'Bespoke R&D cosmetic formulation development.' },
            { type: 'Blog', title: 'Drug or Cosmetic? Claims That Can Get Your Product in Trouble', url: '/bointernational-html/blogs/drug-and-cosmetic-fda-claims', desc: 'FDA compliance guide for cosmetic vs drug claims.' }
        ];

        if (q) {
            var h1 = document.querySelector('.inner-hero h1');
            if (h1) h1.textContent = 'Search Results for: ' + params.get('s');
            var matches = staticIndex.filter(function (item) {
                return (item.title + ' ' + item.desc + ' ' + item.type).toLowerCase().indexOf(q) !== -1;
            });
            var container = document.querySelector('.section-pad .container');
            if (container) {
                if (matches.length > 0) {
                    container.innerHTML = '<div class="search-results-list">' + matches.map(function (m) {
                        return '<article class="search-result-card"><span class="badge-type">' + m.type + '</span><h2><a href="' + m.url + '">' + m.title + '</a></h2><p>' + m.desc + '</p></article>';
                    }).join('') + '</div>';
                } else {
                    container.innerHTML = '<p class="text-center">No results found for "<strong>' + params.get('s') + '</strong>". Try searching for Skin Care, Bakuchiol, Mother Care, or FDA.</p>';
                }
            }
        }
    }
})();
