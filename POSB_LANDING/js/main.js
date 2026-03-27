/* ===================================================
   INCAR DIRECT VFC - Main JavaScript (v2 - Fixed)
   =================================================== */

(function () {
    'use strict';

    // --- STATE ---
    var currentSection = 0;
    var totalSections = 0;
    var isAnimating = false;
    var ANIMATION_DURATION = 900;
    var sections = [];
    var dotLinks = [];
    var scrollAccumulator = 0;
    var scrollTimeout = null;

    // --- INIT ---
    function init() {
        sections = Array.prototype.slice.call(document.querySelectorAll('.pp-section'));
        dotLinks = Array.prototype.slice.call(document.querySelectorAll('.dot-nav a'));
        totalSections = sections.length;

        if (totalSections === 0) {
            console.error('No sections found');
            return;
        }

        // Reset all sections
        for (var i = 0; i < totalSections; i++) {
            sections[i].classList.remove('active', 'above', 'below');
            sections[i].style.cssText = '';
        }

        // Set initial positions
        setInitialPositions(0);

        // Bind events
        bindScrollEvents();
        bindDotNavEvents();
        bindHeaderNavEvents();
        bindInquiryPanel();
        bindPrivacyToggle();
        bindFormSubmit();
        bindLogoClick();

        // Handle hash on load
        handleHash();

        console.log('INCAR VFC initialized with ' + totalSections + ' sections');
    }

    function setInitialPositions(activeIndex) {
        for (var i = 0; i < totalSections; i++) {
            sections[i].classList.remove('active', 'above', 'below');
            if (i < activeIndex) {
                sections[i].classList.add('above');
            } else if (i === activeIndex) {
                sections[i].classList.add('active');
            } else {
                sections[i].classList.add('below');
            }
        }
        currentSection = activeIndex;
        updateDotNav(activeIndex);
    }

    // --- SECTION NAVIGATION ---
    function goToSection(index) {
        if (isAnimating) return;
        if (index === currentSection) return;
        if (index < 0 || index >= totalSections) return;

        isAnimating = true;

        var oldIndex = currentSection;
        var goingDown = index > oldIndex;

        // Mark all sections in their correct positions
        for (var i = 0; i < totalSections; i++) {
            if (i < index) {
                sections[i].classList.remove('active', 'below');
                sections[i].classList.add('above');
            } else if (i === index) {
                sections[i].classList.remove('above', 'below');
                sections[i].classList.add('active');
            } else {
                sections[i].classList.remove('active', 'above');
                sections[i].classList.add('below');
            }
        }

        currentSection = index;
        updateDotNav(index);
        updateHash(index);

        // Trigger counter animation when Services section becomes active
        if (index === 1) {
            setTimeout(animateCounters, 400);
        }

        setTimeout(function () {
            isAnimating = false;
        }, ANIMATION_DURATION);
    }

    function nextSection() {
        if (currentSection < totalSections - 1) {
            goToSection(currentSection + 1);
        }
    }

    function prevSection() {
        if (currentSection > 0) {
            goToSection(currentSection - 1);
        }
    }

    // --- SCROLL / WHEEL EVENTS ---
    function bindScrollEvents() {
        // Mouse wheel - using accumulated delta for smooth detection
        function handleWheel(e) {
            e.preventDefault();
            e.stopPropagation();

            if (isAnimating) return;

            // Accumulate scroll delta
            scrollAccumulator += e.deltaY;

            // Clear previous timeout
            if (scrollTimeout) clearTimeout(scrollTimeout);

            // Reset accumulator after inactivity
            scrollTimeout = setTimeout(function () {
                scrollAccumulator = 0;
            }, 200);

            // Threshold to trigger section change
            var threshold = 50;

            if (scrollAccumulator > threshold) {
                scrollAccumulator = 0;
                nextSection();
            } else if (scrollAccumulator < -threshold) {
                scrollAccumulator = 0;
                prevSection();
            }
        }

        // Use capturing phase to ensure we catch the event
        window.addEventListener('wheel', handleWheel, { passive: false, capture: true });
        document.addEventListener('wheel', handleWheel, { passive: false });

        // Also handle DOMMouseScroll for older Firefox
        document.addEventListener('DOMMouseScroll', function(e) {
            e.preventDefault();
            if (isAnimating) return;
            if (e.detail > 0) {
                nextSection();
            } else if (e.detail < 0) {
                prevSection();
            }
        }, false);

        // Keyboard
        document.addEventListener('keydown', function (e) {
            switch (e.key) {
                case 'ArrowDown':
                case 'PageDown':
                case ' ':
                    e.preventDefault();
                    nextSection();
                    break;
                case 'ArrowUp':
                case 'PageUp':
                    e.preventDefault();
                    prevSection();
                    break;
                case 'Home':
                    e.preventDefault();
                    goToSection(0);
                    break;
                case 'End':
                    e.preventDefault();
                    goToSection(totalSections - 1);
                    break;
            }
        });

        // Touch events
        var touchStartY = 0;
        var touchStartTime = 0;

        document.addEventListener('touchstart', function (e) {
            touchStartY = e.touches[0].clientY;
            touchStartTime = Date.now();
        }, { passive: true });

        document.addEventListener('touchmove', function(e) {
            e.preventDefault();
        }, { passive: false });

        document.addEventListener('touchend', function (e) {
            var diff = touchStartY - e.changedTouches[0].clientY;
            var timeDiff = Date.now() - touchStartTime;

            // Minimum swipe distance and within reasonable time
            if (Math.abs(diff) > 30 && timeDiff < 500) {
                if (diff > 0) {
                    nextSection();
                } else {
                    prevSection();
                }
            }
        }, { passive: true });
    }

    // --- DOT NAVIGATION ---
    function bindDotNavEvents() {
        for (var i = 0; i < dotLinks.length; i++) {
            (function(link, idx) {
                link.addEventListener('click', function (e) {
                    e.preventDefault();
                    goToSection(idx);
                });
            })(dotLinks[i], i);
        }
    }

    function updateDotNav(index) {
        for (var i = 0; i < dotLinks.length; i++) {
            if (i === index) {
                dotLinks[i].classList.add('active');
            } else {
                dotLinks[i].classList.remove('active');
            }
        }
    }

    // --- HEADER NAV EVENTS ---
    function bindHeaderNavEvents() {
        var navLinks = Array.prototype.slice.call(document.querySelectorAll('.header-nav a'));
        for (var i = 0; i < navLinks.length; i++) {
            (function(link) {
                link.addEventListener('click', function(e) {
                    e.preventDefault();
                    var hash = link.getAttribute('href').replace('#', '');
                    for (var j = 0; j < sections.length; j++) {
                        if (sections[j].getAttribute('data-anchor') === hash) {
                            goToSection(j);
                            return;
                        }
                    }
                });
            })(navLinks[i]);
        }
    }

    // --- HASH ROUTING ---
    function handleHash() {
        var hash = window.location.hash.replace('#', '');
        if (hash) {
            for (var i = 0; i < sections.length; i++) {
                if (sections[i].getAttribute('data-anchor') === hash) {
                    setInitialPositions(i);
                    return;
                }
            }
        }
    }

    function updateHash(index) {
        var anchor = sections[index].getAttribute('data-anchor');
        if (anchor) {
            history.replaceState(null, null, '#' + anchor);
        }
    }

    // --- COUNTER ANIMATION ---
    var countersAnimated = false;
    function animateCounters() {
        if (countersAnimated) return;
        countersAnimated = true;

        var counters = document.querySelectorAll('.stat-number');
        for (var c = 0; c < counters.length; c++) {
            (function(counter) {
                var target = parseInt(counter.getAttribute('data-target'));
                var duration = 2000;
                var startTime = Date.now();

                function updateCounter() {
                    var elapsed = Date.now() - startTime;
                    var progress = Math.min(elapsed / duration, 1);

                    // Ease out cubic
                    var eased = 1 - Math.pow(1 - progress, 3);
                    var current = Math.floor(eased * target);

                    counter.textContent = current.toLocaleString();

                    if (progress < 1) {
                        requestAnimationFrame(updateCounter);
                    } else {
                        counter.textContent = target.toLocaleString();
                    }
                }

                updateCounter();
            })(counters[c]);
        }
    }

    // --- INQUIRY PANEL ---
    function bindInquiryPanel() {
        var btnOpen = document.getElementById('btnInquiry');
        var btnClose = document.getElementById('panelClose');
        var panel = document.getElementById('inquiryPanel');
        var overlay = document.getElementById('panelOverlay');

        function openPanel(e) {
            e.preventDefault();
            e.stopPropagation();
            panel.classList.add('open');
            overlay.classList.add('active');
        }

        function closePanel() {
            panel.classList.remove('open');
            overlay.classList.remove('active');
        }

        if (btnOpen) btnOpen.addEventListener('click', openPanel);
        if (btnClose) btnClose.addEventListener('click', closePanel);
        if (overlay) overlay.addEventListener('click', closePanel);

        document.addEventListener('keydown', function (e) {
            if (e.key === 'Escape') closePanel();
        });
    }

    // --- PRIVACY TOGGLE ---
    function bindPrivacyToggle() {
        var btn = document.getElementById('btnPrivacyToggle');
        var content = document.getElementById('privacyContent');
        if (btn && content) {
            btn.addEventListener('click', function () {
                content.classList.toggle('show');
                btn.textContent = content.classList.contains('show') ? '개인정보취급방침 닫기' : '개인정보취급방침 보기';
            });
        }
    }

    // --- FORM SUBMIT ---
    function bindFormSubmit() {
        var form = document.getElementById('inquiryForm');
        if (form) {
            form.addEventListener('submit', function (e) {
                e.preventDefault();
                var check = document.getElementById('privacyCheck');
                if (!check || !check.checked) {
                    alert('개인정보 수집 및 이용에 동의해주세요.');
                    return;
                }
                alert('상담신청이 성공적으로 접수되었습니다. 감사합니다!');
                form.reset();
                document.getElementById('inquiryPanel').classList.remove('open');
                document.getElementById('panelOverlay').classList.remove('active');
            });
        }
    }

    // --- LOGO NAV CLICK ---
    function bindLogoClick() {
        var logo = document.querySelector('.logo');
        if (logo) {
            logo.addEventListener('click', function(e) {
                e.preventDefault();
                goToSection(0);
            });
        }
    }

    // --- DOM READY ---
    function onReady() {
        init();
    }

    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', onReady);
    } else {
        onReady();
    }

})();
