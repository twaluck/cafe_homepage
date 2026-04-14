/* ============================================
   Cafe KIKUYA — JavaScript
   Language Toggle, Animations, Lightbox, Nav
   ============================================ */

(function () {
    'use strict';

    // ==========================================
    // Language Toggle (EN ↔ JA)
    // ==========================================
    let currentLang = 'ja'; // default Japanese

    const langToggle = document.getElementById('langToggle');
    const langLabel = document.getElementById('langLabel');

    function setLanguage(lang) {
        currentLang = lang;
        const elements = document.querySelectorAll('[data-en][data-ja]');
        elements.forEach(el => {
            el.textContent = el.getAttribute(`data-${lang}`);
        });
        langLabel.textContent = lang === 'ja' ? 'EN' : '日本語';
        document.documentElement.lang = lang === 'ja' ? 'ja' : 'en';
    }

    langToggle.addEventListener('click', () => {
        const newLang = currentLang === 'ja' ? 'en' : 'ja';
        setLanguage(newLang);
    });

    // ==========================================
    // Navbar Scroll Effect
    // ==========================================
    const navbar = document.getElementById('navbar');
    let lastScroll = 0;

    function handleNavScroll() {
        const scrollY = window.scrollY;
        if (scrollY > 80) {
            navbar.classList.add('scrolled');
        } else {
            navbar.classList.remove('scrolled');
        }
        lastScroll = scrollY;
    }

    window.addEventListener('scroll', handleNavScroll, { passive: true });

    // ==========================================
    // Mobile Hamburger Menu
    // ==========================================
    const hamburger = document.getElementById('hamburger');
    const navLinks = document.getElementById('navLinks');

    hamburger.addEventListener('click', () => {
        hamburger.classList.toggle('active');
        navLinks.classList.toggle('open');
        document.body.style.overflow = navLinks.classList.contains('open') ? 'hidden' : '';
    });

    // Close mobile menu when a link is clicked
    navLinks.querySelectorAll('a').forEach(link => {
        link.addEventListener('click', () => {
            hamburger.classList.remove('active');
            navLinks.classList.remove('open');
            document.body.style.overflow = '';
        });
    });

    // ==========================================
    // Smooth Scroll for anchor links
    // ==========================================
    document.querySelectorAll('a[href^="#"]').forEach(anchor => {
        anchor.addEventListener('click', function (e) {
            e.preventDefault();
            const target = document.querySelector(this.getAttribute('href'));
            if (target) {
                const offset = 80;
                const top = target.getBoundingClientRect().top + window.scrollY - offset;
                window.scrollTo({ top, behavior: 'smooth' });
            }
        });
    });

    // ==========================================
    // Intersection Observer — Scroll Reveal
    // ==========================================
    const revealElements = document.querySelectorAll('.reveal');

    const revealObserver = new IntersectionObserver(
        (entries) => {
            entries.forEach(entry => {
                if (entry.isIntersecting) {
                    entry.target.classList.add('visible');
                    revealObserver.unobserve(entry.target);
                }
            });
        },
        {
            threshold: 0.15,
            rootMargin: '0px 0px -40px 0px'
        }
    );

    revealElements.forEach(el => revealObserver.observe(el));

    // ==========================================
    // Gallery Lightbox
    // ==========================================
    const lightbox = document.getElementById('lightbox');
    const lightboxImg = document.getElementById('lightboxImg');
    const lightboxCaption = document.getElementById('lightboxCaption');
    const lightboxClose = document.getElementById('lightboxClose');
    const lightboxPrev = document.getElementById('lightboxPrev');
    const lightboxNext = document.getElementById('lightboxNext');

    const galleryItems = document.querySelectorAll('.gallery-item');
    let currentImageIndex = 0;

    const galleryData = [];
    galleryItems.forEach((item, idx) => {
        const img = item.querySelector('img');
        const caption = item.querySelector('.gallery-overlay span');
        galleryData.push({
            src: img.src,
            alt: img.alt,
            caption: caption ? caption.textContent : ''
        });

        item.addEventListener('click', () => {
            openLightbox(idx);
        });
    });

    function openLightbox(index) {
        currentImageIndex = index;
        updateLightboxImage();
        lightbox.classList.add('active');
        document.body.style.overflow = 'hidden';
    }

    function closeLightbox() {
        lightbox.classList.remove('active');
        document.body.style.overflow = '';
    }

    function updateLightboxImage() {
        const data = galleryData[currentImageIndex];
        lightboxImg.src = data.src;
        lightboxImg.alt = data.alt;
        // Update caption based on current language
        const captionEl = galleryItems[currentImageIndex].querySelector('.gallery-overlay span');
        if (captionEl) {
            lightboxCaption.textContent = captionEl.getAttribute(`data-${currentLang}`) || captionEl.textContent;
        }
    }

    function nextImage() {
        currentImageIndex = (currentImageIndex + 1) % galleryData.length;
        updateLightboxImage();
    }

    function prevImage() {
        currentImageIndex = (currentImageIndex - 1 + galleryData.length) % galleryData.length;
        updateLightboxImage();
    }

    lightboxClose.addEventListener('click', closeLightbox);
    lightboxNext.addEventListener('click', nextImage);
    lightboxPrev.addEventListener('click', prevImage);

    lightbox.addEventListener('click', (e) => {
        if (e.target === lightbox) closeLightbox();
    });

    // Keyboard navigation for lightbox
    document.addEventListener('keydown', (e) => {
        if (!lightbox.classList.contains('active')) return;
        if (e.key === 'Escape') closeLightbox();
        if (e.key === 'ArrowRight') nextImage();
        if (e.key === 'ArrowLeft') prevImage();
    });

    // ==========================================
    // Active nav link highlighting
    // ==========================================
    const sections = document.querySelectorAll('section[id]');

    const navObserver = new IntersectionObserver(
        (entries) => {
            entries.forEach(entry => {
                if (entry.isIntersecting) {
                    const id = entry.target.getAttribute('id');
                    navLinks.querySelectorAll('a').forEach(link => {
                        link.style.color = '';
                        if (link.getAttribute('href') === `#${id}`) {
                            link.style.color = 'var(--clr-gold)';
                        }
                    });
                }
            });
        },
        {
            threshold: 0.3,
            rootMargin: '-80px 0px -50% 0px'
        }
    );

    sections.forEach(section => navObserver.observe(section));

})();
// Google Sheets menu loader (single source of truth)
const SHEET_URL = "https://docs.google.com/spreadsheets/d/e/2PACX-1vRXotIsJN9tQHOaAHKLeqtnSw0TfarU14HX2TTVP6TLIDKSXzCmkumk48ukxuT4nS-A-6NE7vctAbe7/pub?output=csv";

async function loadMenuFromSheet() {
    try {
        const res = await fetch(SHEET_URL);
        const text = await res.text();
        const rows = text.trim().split("\n").slice(1).filter(r => r.trim().length);

        rows.forEach(row => {
            const cols = row.split(",");

            const item = {
                name_ja: cols[1],
                description_ja: cols[3],
                price: cols[4],
                image: cols[5],
                category: cols[6],
                today_special: cols[7]
            };

            if (item.today_special && item.today_special.trim().toUpperCase() === "TRUE") {
                document.getElementById("special-img").src = item.image;
                document.getElementById("special-title").textContent = item.name_ja;
                document.getElementById("special-desc").textContent = item.description_ja;
                document.getElementById("special-price").textContent = "¥" + item.price;

                document.getElementById("daily-special-container").style.display = "block";
            }
        });

    } catch (e) {
        console.log("sheet load failed");
    }
}

document.addEventListener("DOMContentLoaded", loadMenuFromSheet);