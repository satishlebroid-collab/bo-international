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

    document.addEventListener('click', function (e) {
        var trigger = e.target.closest('.js-open-quote-modal');
        if (!trigger) return;
        e.preventDefault();
        if (quoteModal) {
            var prodName = trigger.getAttribute('data-product') || '';
            var enqField = quoteModal.querySelector('textarea[name="enquiry"]');
            if (enqField) {
                enqField.value = prodName ? ('Enquiry for: ' + prodName) : '';
            }
            quoteModal.classList.add('is-open');
            quoteModal.setAttribute('aria-hidden', 'false');
        }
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

    // 8. Common AJAX Form Handling (submits all .js-ajax-form forms to CRM endpoint)
    var ENQUIRY_ENDPOINT = window.BO_ENQUIRY_URL || 'https://crm.wizotork.com/lbhinternational';

    function getFieldVal(form, names) {
        for (var i = 0; i < names.length; i++) {
            var el = form.querySelector('[name="' + names[i] + '"]');
            if (el && el.value != null) {
                var val = String(el.value).trim();
                if (val) return val;
            }
        }
        return '';
    }

    function buildEnquiryPayload(form) {
        var fName = getFieldVal(form, ['f_name', 'first_name']);
        var lName = getFieldVal(form, ['l_name', 'last_name']);
        if (!fName) {
            var fullName = getFieldVal(form, ['full_name', 'name']);
            if (fullName) {
                var parts = fullName.split(/\s+/);
                fName = parts.shift() || '';
                if (!lName) lName = parts.join(' ');
            }
        }
        var enquiryText = getFieldVal(form, ['enquiry', 'message']);
        if (!enquiryText && form.classList.contains('newsletter-form')) {
            enquiryText = 'Newsletter Signup';
        }

        var params = new URLSearchParams();
        params.append('f_name', fName);
        params.append('l_name', lName);
        params.append('email', getFieldVal(form, ['email']));
        params.append('phone', getFieldVal(form, ['phone']));
        params.append('company', getFieldVal(form, ['company', 'business_name']));
        params.append('product', getFieldVal(form, ['product', 'product_name', 'product_category']));
        params.append('country', getFieldVal(form, ['country']));
        params.append('order_quantity', getFieldVal(form, ['order_quantity']));
        params.append('brand_type', getFieldVal(form, ['brand_type', 'service_required']));
        params.append('enquiry', enquiryText);
        return params;
    }

    document.querySelectorAll('.js-ajax-form').forEach(function (form) {
        form.addEventListener('submit', function (e) {
            e.preventDefault();
            var feedback = form.querySelector('.form-feedback');
            var submitBtn = form.querySelector('[type="submit"]');
            var requiredInputs = form.querySelectorAll('[required]');
            var valid = true;
            requiredInputs.forEach(function (inp) {
                if (!inp.value.trim()) valid = false;
            });

            if (!valid) {
                if (feedback) {
                    feedback.textContent = 'Please fill in all required fields.';
                    feedback.style.color = '#c0392b';
                }
                return;
            }

            var origBtnText = submitBtn ? submitBtn.textContent : '';
            if (submitBtn) {
                submitBtn.disabled = true;
                submitBtn.textContent = 'Submitting...';
            }
            if (feedback) {
                feedback.textContent = 'Sending your request...';
                feedback.style.color = '#555';
            }

            fetch(ENQUIRY_ENDPOINT, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/x-www-form-urlencoded; charset=UTF-8'
                },
                body: buildEnquiryPayload(form).toString()
            })
                .then(function (res) {
                    if (!res.ok) {
                        throw new Error('HTTP ' + res.status);
                    }
                    return res.text().then(function (txt) {
                        try {
                            return JSON.parse(txt);
                        } catch (err) {
                            return { success: true };
                        }
                    });
                })
                .then(function (data) {
                    if (data && (data.success === false || data.status === false)) {
                        throw new Error(data.message || 'Submission failed');
                    }
                    if (feedback) {
                        feedback.textContent = (data && data.message) || 'Thank you! Your enquiry has been received. Our team will contact you shortly.';
                        feedback.style.color = '#5c8312';
                    }
                    form.reset();
                })
                .catch(function (err) {
                    console.error('Form submit error:', err);
                    if (feedback) {
                        feedback.textContent = 'Unable to submit right now. Please try again.';
                        feedback.style.color = '#c0392b';
                    }
                })
                .finally(function () {
                    if (submitBtn) {
                        submitBtn.disabled = false;
                        submitBtn.textContent = origBtnText;
                    }
                });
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
                ['Face Serums', 'face-serums'],
                ['Face Wash', 'face-wash'],
                ['Moisturisers', 'moisturisers'],
                ['Soaps', 'soaps'],
                ['Gels', 'gels']
            ],
            'haircare': [
                ['Herbal Shampoo Powder', 'herbal-shampoo-powder'],
                ['Aloe Vera Gel', 'aloe-vera-gel'],
                ['Lavender Powder', 'lavender-powder']
            ],
            'mens-grooming': [
                ['1% Salicylic Acid Serum', '1-salicylic-acid-serum'],
                ['10% Vitamin C, 5% Niacinamide Face Serum', '10-vitamin-c-5-niacinamide-face-serum'],
                ['2% Kojic Acid Serum', '2-kojic-acid-serum'],
                ['2% Kojic Acid Serum Soap', '2-kojic-acid-serum-soap'],
                ['2% Salicylic Acid Acne Clear Face Wash', '2-salicylic-acid-acne-clear-face-wash'],
                ['2% Vitamin B3 Brightening Face Wash Gel', '2-vitamin-b3-brightening-face-wash-gel'],
                ['5% Vitamin B3 Serum', '5-vitamin-b3-serum'],
                ['Aloe Vera Gel', 'aloe-vera-gel'],
                ['Aloe Vera Gel Lavender', 'aloe-vera-gel-lavender'],
                ['Foaming Face Wash Cleanser', 'foaming-face-wash-cleanser'],
                ['Hyaluronic Acid Niacinamide Moisturiser Cream', 'hyaluronic-acid-niacinamide-moisturiser-cream'],
                ['Instant Face Cleansing Mist', 'instant-face-cleansing-mist'],
                ['Rice Water Radiance Face Wash', 'rice-water-radiance-face-wash'],
                ['Face Pack Soap – Multani Mitti', 'face-pack-soap-multani-mitti'],
                ['Multani Mitti & Neem Face Pack Soap', 'multani-mitti-neem-face-pack-soap']
            ],
            'bath-and-shower': [
                ['Epsom Salt', 'epsom-salt'],
                ['Face Pack Soap – Multani Mitti', 'face-pack-soap-multani-mitti'],
                ['Multani Mitti & Neem Face Pack Soap', 'multani-mitti-neem-face-pack-soap']
            ],
            'intimate-care': [
                ['No Discharge', 'no-discharge']
            ],
            'ayurvedic-products': [
                ['Akarkara', 'akarkara'],
                ['Akarkara Capsule', 'akarkara-capsule'],
                ['Aloe Vera Gel', 'aloe-vera-gel'],
                ['Ashwagandha Capsule', 'ashwagandha-capsule'],
                ['Ashwagandha Powder', 'ashwagandha-powder'],
                ['Dhatu Fire + Dhatu Sathi', 'dhatu-fire-dhatu-sathi'],
                ['Face Pack Soap – Multani Mitti', 'face-pack-soap-multani-mitti'],
                ['Gokshura Capsule', 'gokshura-capsule'],
                ['Gudamrit', 'gudamrit'],
                ['Gut Fire', 'gut-fire'],
                ['Herbal Shampoo Powder', 'herbal-shampoo-powder'],
                ['Kidney Stone', 'kidney-stone'],
                ['Konch Beej Capsule', 'konch-beej-capsule'],
                ['Trifala Powder', 'trifala-powder'],
                ['Moringa Capsule', 'moringa-capsule'],
                ['Moringa Powder Jar', 'moringa-powder-jar'],
                ['Multani Mitti & Neem Face Pack Soap', 'multani-mitti-neem-face-pack-soap'],
                ['Neem Karela Jamun Juice', 'neem-karela-jamun-juice'],
                ['Neem Karela Jamun Powder', 'neem-karela-jamun-powder'],
                ['No Discharge', 'no-discharge'],
                ['Pain Relief Balm', 'pain-relief-balm'],
                ['Safed Musli Capsule', 'safed-musli-capsule'],
                ['Safed Musli Powder', 'safed-musli-powder'],
                ['Shatavari Capsule', 'shatavari-capsule'],
                ['Shilajit Capsule', 'shilajit-capsule'],
                ['Shilajit Resin', 'shilajit-resin']
            ]
        };

        var pathParts = window.location.pathname.replace(/\/+$/, '').split('/');
        var catIdx = pathParts.indexOf('product-category');
        var activeCatSlug = (catIdx !== -1 && pathParts[catIdx + 1]) ? pathParts[catIdx + 1].replace(/\.html$/, '') : '';
        var urlParams = new URLSearchParams(window.location.search);
        var activeSubSlug = urlParams.get('sub') || ((catIdx !== -1 && pathParts[catIdx + 2]) ? pathParts[catIdx + 2].replace(/\.html$/, '') : '');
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
                    a.href = baseUrl + 'product-category/' + slug + '?sub=' + encodeURIComponent(subSlug);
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
            document.title = 'Private Label ' + activeSubLabel + ' Manufacturer | LBH International';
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
                    var src = img.getAttribute('src') || '';
                    return src.replace('Skin-Care-Range.jpg', 'Skin-Care-Range.png');
                });
                var fallbackImg = existingImgs[0] || (baseUrl + 'assets/images/categories/Skin-Care-Range.png');
                var variantPrefixes = [
                    'Private Label Herbal ',
                    'Private Label Organic ',
                    'Private Label Luxury ',
                    'Private Label Clinical ',
                    'Private Label Botanical ',
                    'Private Label Custom '
                ];

                cardsGrid.innerHTML = variantPrefixes.map(function (prefix, idx) {
                    var imgSrc = existingImgs[idx % Math.max(existingImgs.length, 1)] || fallbackImg;
                    var title = prefix + activeSubLabel;
                    var safeTitle = title.replace(/"/g, '&quot;');
                    return '<div class="cat-product-card">'
                        + '<div class="cat-product-thumb"><img src="' + imgSrc + '" alt="' + safeTitle + '" loading="lazy"></div>'
                        + '<h3>' + title + '</h3>'
                        + '<button type="button" class="cat-enquiry-btn js-open-quote-modal" data-product="' + safeTitle + '">Enquiry</button>'
                        + '</div>';
                }).join('');
            }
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

            document.title = displayTitle + ' | LBH International';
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
        var PER_PAGE = 10;

        function renderPagination(currentPage, totalPages, totalPosts) {
            if (!paginationBar) return;
            if (!totalPosts || totalPosts < 10 || totalPages <= 1) {
                paginationBar.innerHTML = '';
                paginationBar.style.display = 'none';
                return;
            }
            paginationBar.style.display = '';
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
                    renderPagination(safePage, totalPages, allPosts.length);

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
