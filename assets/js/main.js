(function () {
    'use strict';

    var baseEl = document.querySelector('base');
    var BASE_URL = (
        window.BO_BASE_URL ||
        (baseEl && baseEl.getAttribute('href')) ||
        (document.body && document.body.getAttribute('data-base-url')) ||
        '/'
    ).replace(/\/?$/, '/');

    // Keep same-page hash links working when <base href="..."> is set
    document.addEventListener('click', function (e) {
        var anchor = e.target.closest('a[href^="#"]');
        if (!anchor) return;
        var hash = anchor.getAttribute('href');
        if (!hash || hash === '#') return;
        var target = document.getElementById(hash.slice(1));
        if (target) {
            e.preventDefault();
            target.scrollIntoView({ behavior: 'smooth' });
        }
    });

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
            { type: 'Category', title: 'Skin Care Range', url: BASE_URL + 'product-category/skincare', desc: 'Anti-ageing serums, creams, lotions, face washes, sunscreens, toners, and masks.' },
            { type: 'Category', title: 'Hair Care Range', url: BASE_URL + 'product-category/haircare', desc: 'Sulfate-free shampoos, conditioners, hair masks, serums, and herbal hair oils.' },
            { type: 'Category', title: 'Mother Care Range', url: BASE_URL + 'product-category/mother-care', desc: 'Stretch mark creams, oils, and breast firming creams.' },
            { type: 'Product', title: 'Private Label Bakuchiol Serum Manufacturer', url: BASE_URL + 'product/private-label-bakuchiol-serum-manufacturer', desc: 'Gentle plant-derived retinol alternative serum for anti-ageing & collagen boost.' },
            { type: 'Product', title: 'Private Label Anti Stretch Marks Cream Manufacturer', url: BASE_URL + 'product/private-label-anti-stretch-marks-cream-manufacturer', desc: 'Cocoa butter & centella stretch mark cream for maternity care.' },
            { type: 'Service', title: 'Private Label Cosmetic Manufacturing', url: BASE_URL + 'private-label-third-party-cosmetic-manufacturer', desc: 'Turnkey private label cosmetics manufacturing in India.' },
            { type: 'Service', title: 'Contract Manufacturing', url: BASE_URL + 'contract-manufacturing', desc: 'End-to-end cosmetic contract manufacturing at scale.' },
            { type: 'Service', title: 'Custom Formulation', url: BASE_URL + 'custom-formulation', desc: 'Bespoke R&D cosmetic formulation development.' },
            { type: 'Blog', title: 'Drug or Cosmetic? Claims That Can Get Your Product in Trouble', url: BASE_URL + 'blogs/drug-and-cosmetic-fda-claims', desc: 'FDA compliance guide for cosmetic vs drug claims.' }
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

    // 10. Product Category Sidebar Accordion & Subcategory Routing (matches bointernational.net)
    function initCategorySidebar(catSidebarList) {
        if (!catSidebarList) return;
        var baseUrl = BASE_URL;
        var categorySubItems = {
            'skincare': [
                ['Anti Ageing', 'anti-ageing'],
                ['Body Butter', 'body-butter'],
                ['Body Mist', 'body-mist'],
                ['Derma Products', 'derma-products'],
                ['Face Oil', 'face-oil'],
                ['Hand Cream & Lotion', 'hand-cream-lotion'],
                ['Tan Removal Products', 'tan-removal-products'],
                ['Body Lotions', 'body-lotions'],
                ['Body Oils', 'body-oils'],
                ['Face Creams', 'face-creams'],
                ['Face Packs & Masks', 'face-masks-packs'],
                ['Face Wash and Cleanser', 'face-wash-and-cleanser'],
                ['Moisturizers', 'moisturizers'],
                ['Night Face Creams', 'night-face-creams'],
                ['Peel Off Masks', 'peel-off-masks'],
                ['Face Scrubs', 'face-scrubs'],
                ['Skin Serums', 'skin-serums'],
                ['Skin Toners', 'skin-toners'],
                ['Sleeping Sheet Masks', 'sleeping-sheet-masks'],
                ['Sunscreen', 'sunscreen']
            ],
            'baby-care': [
                ['Nipple Butter', 'nipple-butter'],
                ['Baby Face Wash', 'baby-face-wash'],
                ['Baby Shampoo', 'baby-shampoo'],
                ['Baby Body Oil', 'baby-body-oil'],
                ['Baby Hair Oil', 'baby-hair-oil'],
                ['Baby Lotions', 'baby-lotions'],
                ['Nappy Rash Cream', 'nappy-rash-cream']
            ],
            'haircare': [
                ['Hair Mask', 'hair-mask'],
                ['Hair Conditioners', 'hair-conditioners'],
                ['Hair Oils', 'hair-oils'],
                ['Hair Serum', 'hair-serum'],
                ['Hair Shampoos', 'hair-shampoos'],
                ['Hair Styling Creams', 'hair-styling-creams'],
                ['Hair Spray', 'hair-spray']
            ],
            'mens-grooming': [
                ['Beard Wash', 'beard-wash'],
                ['Beard Grooming', 'beard-grooming'],
                ['Hair Styling Wax', 'hair-styling-wax'],
                ['Mens Gels', 'mens-gels'],
                ['Mens Creams', 'mens-creams'],
                ['Hair Styling Gel', 'hair-styling-gel']
            ],
            'bath-and-shower': [
                ['Bath Salts', 'bath-salts'],
                ['Body Scrub', 'body-scrub'],
                ['Body Wash', 'body-wash'],
                ['Soaps', 'soaps'],
                ['Shower Gels', 'shower-gels'],
                ['Bath Oils', 'bath-oils']
            ],
            'intimate-care': [
                ['Sexual Wellness Products', 'sexual-wellness-products'],
                ['Intimate Foaming Wash', 'intimate-foaming-wash'],
                ['Intimate Wash', 'intimate-wash'],
                ['Intimate Oil', 'intimate-oil'],
                ['Intimate Toner', 'intimate-toner'],
                ['Anti Chafing Cream', 'anti-chafing-cream']
            ],
            'oral-care': [
                ['Mouthwash', 'mouthwash'],
                ['Toothpaste', 'toothpaste']
            ],
            'mother-care': [
                ['Breast Firming Creams', 'breast-firming-creams'],
                ['Stretch Mark Cream', 'stretch-mark-cream'],
                ['Stretch Mark Oil', 'stretch-mark-oil']
            ],
            'ayurvedic-products': [
                ['Ayurvedic Hair Oils', 'ayurvedic-hair-oils'],
                ['Ayurvedic Pain Relief Oils', 'ayurvedic-pain-relief-oils']
            ],
            'hygiene': [
                ['Hand Sanitizers', 'hand-sanitizers'],
                ['Hand Wash', 'hand-wash']
            ],
            'private-label-pet-care': [
                ['Pet Dental Care', 'pet-dental-care'],
                ['Pet Grooming Products', 'pet-grooming-products'],
                ['Pet Paw Care', 'pet-paw-care'],
                ['Pet Shampoo and Wash', 'pet-shampoo-and-wash']
            ],
            'pet-care': [
                ['Pet Dental Care', 'pet-dental-care'],
                ['Pet Grooming Products', 'pet-grooming-products'],
                ['Pet Paw Care', 'pet-paw-care'],
                ['Pet Shampoo and Wash', 'pet-shampoo-and-wash']
            ],
            'aromatherapy': [
                ['Essential Oil Sets', 'essential-oil-sets'],
                ['Essential Oil Blends', 'essential-oil-blends']
            ],
            'lipcare': [
                ['Lip Liner', 'lip-liner'],
                ['Lip Oil', 'lip-oil'],
                ['Lip Stain', 'lip-stain'],
                ['Lip Tint', 'lip-tint'],
                ['Lip Balm', 'lip-balm'],
                ['Lip Scrub', 'lip-scrub'],
                ['Lip Butter', 'lip-butter'],
                ['Lip Gloss', 'lip-gloss'],
                ['Lip Mask', 'lip-mask'],
                ['Lip Plumper', 'lip-plumper']
            ],
            'makeup-and-beauty-care': [
                ['Bronzer', 'bronzer'],
                ['Color Cosmetic', 'color-cosmetic'],
                ['Eye Cosmetic', 'eye-cosmetic'],
                ['Face Makeup', 'face-makeup'],
                ['Foundation', 'foundation'],
                ['Korean Cosmetics', 'korean-cosmetics'],
                ['Makeup Primer', 'makeup-primer'],
                ['Makeup Removers', 'makeup-removers'],
                ['Palettes', 'palettes']
            ],
            'nail-care': [
                ['Cuticle Oils', 'cuticle-oils'],
                ['Nail Balm', 'nail-balm']
            ],
            'foot-care': [
                ['Foot Balm', 'foot-balm'],
                ['Foot Cream', 'foot-cream'],
                ['Foot Scrub', 'foot-scrub']
            ],
            'home-care-products': [
                ['Polish', 'polish']
            ],
            'natural-oils': [
                ['Essential Oils', 'essential-oils'],
                ['Carrier Oils', 'carrier-oils'],
                ['Fragrance Oils', 'fragrance-oils']
            ],
            'aerosol-products': [
                ['Cologne', 'cologne'],
                ['Air Freshener', 'air-freshener'],
                ['Deodorant', 'deodorant']
            ],
            'perfumes': [
                ['Baby Mist Cologne', 'baby-mist-cologne'],
                ["Kids' Perfume", 'kids-perfume'],
                ['No Gas Deodorant', 'no-gas-deodorant'],
                ['Unisex Perfume', 'unisex-perfume'],
                ["Women's Perfume", 'womens-perfume'],
                ["Men's Perfume", 'mens-perfume'],
                ['Elixir De Parfum', 'elixir-de-parfum'],
                ['Car Perfume', 'car-perfume'],
                ['Pocket Perfume', 'pocket-perfume'],
                ['Extrait De Parfum', 'extrait-de-parfum'],
                ['Brand-Inspired Perfume', 'brand-inspired-perfume'],
                ['Solid Perfume', 'solid-perfume'],
                ['Eau De Parfum (EDP)', 'eau-de-parfum-edp'],
                ['Roll-On Perfume', 'roll-on-perfume']
            ]
        };

        var pathParts = window.location.pathname.replace(/\/+$/, '').split('/');
        var catIdx = pathParts.indexOf('product-category');
        var activeCatSlug = (catIdx !== -1 && pathParts[catIdx + 1]) ? pathParts[catIdx + 1].replace(/\.html$/, '') : '';
        var activeSubSlug = (catIdx !== -1 && pathParts[catIdx + 2]) ? pathParts[catIdx + 2].replace(/\.html$/, '') : '';
        var activeSubLabel = '';

        var chevronSvg = '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><polyline points="6 9 12 15 18 9"></polyline></svg>';

        catSidebarList.querySelectorAll('.cat-sidebar-item').forEach(function (item) {
            var link = item.querySelector('.cat-sidebar-link');
            if (!link) return;

            var href = link.getAttribute('href') || '';
            var slug = href.split('/').filter(Boolean).pop() || '';
            var subItems = categorySubItems[slug] || [];

            var chevron = link.querySelector('.cat-sidebar-chevron');
            if (chevron) {
                chevron.innerHTML = chevronSvg;
            }

            if (subItems.length > 0) {
                var subUl = document.createElement('ul');
                subUl.className = 'cat-sidebar-sublist';

                subItems.forEach(function (entry) {
                    var label = entry[0];
                    var subSlug = entry[1];
                    var li = document.createElement('li');
                    var a = document.createElement('a');
                    a.href = baseUrl + 'product-category/' + slug + '/' + subSlug;
                    a.textContent = label;
                    if (slug === activeCatSlug && subSlug === activeSubSlug) {
                        a.classList.add('is-sub-active');
                        activeSubLabel = label;
                    }
                    li.appendChild(a);
                    subUl.appendChild(li);
                });

                item.appendChild(subUl);
                var isCurrentCatOpen = (slug === activeCatSlug && activeSubSlug !== '');
                if (isCurrentCatOpen) {
                    item.classList.add('is-open');
                }
                link.setAttribute('aria-expanded', isCurrentCatOpen ? 'true' : 'false');

                link.addEventListener('click', function (e) {
                    e.preventDefault();
                    var wasOpen = item.classList.contains('is-open');
                    catSidebarList.querySelectorAll('.cat-sidebar-item.is-open').forEach(function (openItem) {
                        openItem.classList.remove('is-open');
                        var openLink = openItem.querySelector('.cat-sidebar-link');
                        if (openLink) openLink.setAttribute('aria-expanded', 'false');
                    });
                    if (!wasOpen) {
                        item.classList.add('is-open');
                        link.setAttribute('aria-expanded', 'true');
                    }
                });
            }
        });

        if (activeSubLabel) {
            document.title = 'Private Label ' + activeSubLabel + ' Manufacturer | Bo International';
            var heroH1 = document.querySelector('.cat-hero-inner h1');
            var heroSub = document.querySelector('.cat-hero-sub');
            var introH2 = document.querySelector('.cat-intro h2');
            var introP = document.querySelector('.cat-intro p');
            if (heroH1) heroH1.textContent = 'Private Label ' + activeSubLabel;
            if (heroSub) heroSub.textContent = 'White Label ' + activeSubLabel + ' | ' + activeSubLabel + ' Manufacturer';
            if (introH2) introH2.textContent = 'Explore A Wide Range of ' + activeSubLabel;
            if (introP) {
                introP.textContent = 'Explore custom-formulated private label ' + activeSubLabel + ' products crafted in our ISO 22716, WHO-GMP, and FDA-registered manufacturing facility. Every formulation is tailored to your brand requirements, target market, and packaging preferences.';
            }

            var cardsGrid = document.querySelector('.cat-cards-grid');
            if (cardsGrid) {
                var existingImgs = Array.prototype.map.call(cardsGrid.querySelectorAll('.cat-product-thumb img'), function (img) {
                    return img.getAttribute('src');
                });
                var fallbackImg = existingImgs[0] || (baseUrl + 'assets/images/categories/Skin-Care-Range.jpg');
                var variantPrefixes = [
                    'Private Label Herbal ',
                    'Private Label Organic ',
                    'Private Label Luxury ',
                    'Private Label Clinical ',
                    'Private Label Botanical ',
                    'Private Label Custom '
                ];
                var subProductUrl = (activeCatSlug === 'skincare' && activeSubSlug === 'skin-serums')
                    ? (baseUrl + 'product/private-label-advance-skin-serum-manufacturer')
                    : (activeCatSlug === 'mother-care' && activeSubSlug === 'stretch-mark-cream')
                        ? (baseUrl + 'product/private-label-anti-stretch-marks-cream-manufacturer')
                        : null;

                cardsGrid.innerHTML = variantPrefixes.map(function (prefix, idx) {
                    var imgSrc = existingImgs[idx % Math.max(existingImgs.length, 1)] || fallbackImg;
                    var title = prefix + activeSubLabel;
                    var productSlug = title.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
                    var cardHref = subProductUrl || (baseUrl + 'product/' + productSlug);
                    return '<a href="' + cardHref + '" class="cat-product-card">'
                        + '<div class="cat-product-thumb"><img src="' + imgSrc + '" alt="' + title + '" loading="lazy"></div>'
                        + '<h3>' + title + '</h3>'
                        + '</a>';
                }).join('');
            }
        }

        // Save clicked product card info so the product details page displays exact title, image & breadcrumb
        var catCardsGrid = document.querySelector('.cat-cards-grid');
        if (catCardsGrid) {
            catCardsGrid.addEventListener('click', function (e) {
                var card = e.target.closest('.cat-product-card');
                if (!card) return;
                var h3 = card.querySelector('h3');
                var img = card.querySelector('img');
                var activeCatLink = catSidebarList.querySelector('.cat-sidebar-link.is-active span');
                try {
                    sessionStorage.setItem('bo_selected_product', JSON.stringify({
                        href: card.getAttribute('href'),
                        title: h3 ? h3.textContent.trim() : '',
                        img: img ? img.getAttribute('src') : '',
                        catLabel: activeCatLink ? activeCatLink.textContent.trim() : '',
                        catUrl: activeCatSlug ? (baseUrl + 'product-category/' + activeCatSlug) : (baseUrl + 'products'),
                        subLabel: activeSubLabel || '',
                        subUrl: activeSubLabel ? (baseUrl + 'product-category/' + activeCatSlug + '/' + activeSubSlug) : ''
                    }));
                } catch (err) { }
            });
        }
    }

    var leftSideInclude = document.getElementById('leftSideCategoryList');
    if (leftSideInclude) {
        var activeAttr = leftSideInclude.getAttribute('data-active-cat') || '';
        fetch(BASE_URL + 'product-category/left-side-category-list.html')
            .then(function (res) {
                if (!res.ok) throw new Error('Failed to load left-side-category-list.html');
                return res.text();
            })
            .then(function (html) {
                var tmp = document.createElement('div');
                tmp.innerHTML = html.trim();
                var asideEl = tmp.firstElementChild;
                if (!asideEl) return;

                var targetSlug = activeAttr;
                if (!targetSlug) {
                    var parts = window.location.pathname.replace(/\/+$/, '').split('/');
                    var idx = parts.indexOf('product-category');
                    if (idx !== -1 && parts[idx + 1]) {
                        targetSlug = parts[idx + 1].replace(/\.html$/, '');
                    }
                }
                asideEl.querySelectorAll('.cat-sidebar-link').forEach(function (lnk) {
                    var lSlug = (lnk.getAttribute('href') || '').split('/').filter(Boolean).pop() || '';
                    lnk.classList.toggle('is-active', lSlug === targetSlug);
                });

                leftSideInclude.replaceWith(asideEl);
                initCategorySidebar(asideEl.querySelector('.cat-sidebar-list'));
            })
            .catch(function (err) {
                console.error(err);
            });
    } else {
        initCategorySidebar(document.querySelector('.cat-sidebar-list'));
    }

    // 11. Dynamic Product Details Page Hydration (for /product/<slug> routes)
    if (window.location.pathname.indexOf('/product/') !== -1) {
        var prodPathParts = window.location.pathname.replace(/\/+$/, '').split('/');
        var prodIdx = prodPathParts.indexOf('product');
        var prodSlug = (prodIdx !== -1 && prodPathParts[prodIdx + 1]) ? prodPathParts[prodIdx + 1].replace(/\.html$/, '') : '';
        var staticProductSlugs = [
            'private-label-advance-skin-serum-manufacturer',
            'private-label-anti-stretch-marks-cream-manufacturer',
            'private-label-bakuchiol-serum-manufacturer',
            'private-label-hemp-oil-serum-manufacturer',
            'private-label-kokum-stretch-marks-cream-manufacturer'
        ];

        var storedProd = null;
        try {
            var rawProd = sessionStorage.getItem('bo_selected_product');
            if (rawProd) {
                var parsedProd = JSON.parse(rawProd);
                if (parsedProd && parsedProd.href && window.location.pathname.indexOf(parsedProd.href) !== -1) {
                    storedProd = parsedProd;
                }
            }
        } catch (err) { }

        var isFallbackProduct = prodSlug && staticProductSlugs.indexOf(prodSlug) === -1;
        if (isFallbackProduct || storedProd) {
            var displayTitle = (storedProd && storedProd.title)
                ? storedProd.title
                : prodSlug.split('-').map(function (w) { return w ? (w.charAt(0).toUpperCase() + w.slice(1)) : ''; }).join(' ');

            document.title = displayTitle + ' | Bo International';
            var prodH1 = document.querySelector('.product-summary-box h1');
            if (prodH1) prodH1.textContent = displayTitle;

            var prodImg = document.querySelector('.product-gallery-box img');
            if (prodImg) {
                if (storedProd && storedProd.img) prodImg.setAttribute('src', storedProd.img);
                prodImg.setAttribute('alt', displayTitle);
            }

            var breadcrumbNav = document.querySelector('.breadcrumb-bar nav');
            if (breadcrumbNav && storedProd) {
                var baseB = BASE_URL;
                var crumbs = '<a href="' + baseB + '">Home</a> / ';
                if (storedProd.catLabel && storedProd.catUrl) {
                    crumbs += '<a href="' + storedProd.catUrl + '">' + storedProd.catLabel + '</a> / ';
                }
                if (storedProd.subLabel && storedProd.subUrl) {
                    crumbs += '<a href="' + storedProd.subUrl + '">' + storedProd.subLabel + '</a> / ';
                }
                crumbs += '<strong>' + displayTitle + '</strong>';
                breadcrumbNav.innerHTML = crumbs;
            }

            var tabDetails = document.getElementById('tab-details');
            if (tabDetails && isFallbackProduct) {
                tabDetails.innerHTML = '<p><strong>' + displayTitle + '</strong> is custom-formulated in our ISO 22716:2007, WHO-GMP, and U.S. FDA MoCRA-compliant manufacturing facility. Designed for private label and contract manufacturing brands, every batch undergoes strict stability and quality testing.</p>'
                    + '<p>We offer complete customization of active ingredient concentrations, botanical extracts, natural fragrance profiles, texture, and packaging (bottles, jars, tubes, pumps, and cartons) tailored to your brand positioning.</p>';
            }

            var tabPL = document.getElementById('tab-private-label');
            if (tabPL && isFallbackProduct) {
                tabPL.innerHTML = '<p>Launch <strong>' + displayTitle + '</strong> under your own brand with flexible MOQs, custom active concentrations, bespoke bottle/tube/jar sourcing, and complete label design &amp; export compliance.</p>';
            }
        }
    }

    // 12. Blog Category AJAX Pagination (fetches assets/data/blogs.json)
    var blogFeedCol = document.querySelector('.blog-feed-col[data-blog-category]');
    if (blogFeedCol) {
        var blogCatSlug = blogFeedCol.getAttribute('data-blog-category');
        var blogGrid = blogFeedCol.querySelector('.blog-cards-grid');
        var paginationBar = blogFeedCol.querySelector('.pagination-bar');
        var PER_PAGE = 4;

        function renderPagination(currentPage, totalPages) {
            if (!paginationBar) return;
            var html = '';
            for (var p = 1; p <= totalPages; p++) {
                html += '<button type="button" class="page-num' + (p === currentPage ? ' is-active' : '') + '" data-page="' + p + '">' + p + '</button>';
            }
            if (currentPage < totalPages) {
                html += '<button type="button" class="page-num is-nav-plain" data-page="' + (currentPage + 1) + '" aria-label="Next page">&raquo;</button>';
                html += '<button type="button" class="page-num" data-page="' + totalPages + '">Last &raquo;</button>';
            }
            paginationBar.innerHTML = html;
        }

        function renderBlogPosts(posts) {
            if (!blogGrid) return;
            blogGrid.innerHTML = posts.map(function (post) {
                return '<article class="blog-card">'
                    + '<a href="' + post.url + '" class="blog-card-img">'
                    + '<img src="' + post.image + '" alt="' + post.title + '" loading="lazy">'
                    + '</a>'
                    + '<div class="blog-card-body">'
                    + '<h2><a href="' + post.url + '">' + post.title + '</a></h2>'
                    + '<p>' + post.excerpt + '</p>'
                    + '<a href="' + post.url + '" class="read-more-link">Read more</a>'
                    + '</div>'
                    + '</article>';
            }).join('');
        }

        function loadBlogPage(pageNum, shouldScroll) {
            fetch(BASE_URL + 'assets/data/blogs.json')
                .then(function (res) {
                    if (!res.ok) throw new Error('Failed to load blogs.json');
                    return res.json();
                })
                .then(function (data) {
                    var allPosts = (data && data[blogCatSlug]) ? data[blogCatSlug] : [];
                    if (!allPosts.length) return;
                    var totalPages = Math.max(1, Math.ceil(allPosts.length / PER_PAGE));
                    var safePage = Math.min(Math.max(1, pageNum), totalPages);
                    var start = (safePage - 1) * PER_PAGE;
                    var pagePosts = allPosts.slice(start, start + PER_PAGE);

                    renderBlogPosts(pagePosts);
                    renderPagination(safePage, totalPages);

                    if (shouldScroll) {
                        try {
                            history.replaceState(null, '', '?page=' + safePage);
                        } catch (err) { }
                        var topY = blogFeedCol.getBoundingClientRect().top + window.scrollY - 110;
                        window.scrollTo({ top: Math.max(0, topY), behavior: 'smooth' });
                    }
                })
                .catch(function (err) {
                    console.error(err);
                });
        }

        if (paginationBar) {
            paginationBar.addEventListener('click', function (e) {
                var btn = e.target.closest('[data-page]');
                if (!btn) return;
                e.preventDefault();
                var targetPage = parseInt(btn.getAttribute('data-page'), 10);
                if (!isNaN(targetPage)) {
                    loadBlogPage(targetPage, true);
                }
            });
        }

        var urlParams = new URLSearchParams(window.location.search);
        var initPage = parseInt(urlParams.get('page'), 10) || 1;
        loadBlogPage(initPage, false);
    }
})();
