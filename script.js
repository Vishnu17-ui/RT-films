const themeStorageKey = "rt-films-theme";
const systemTheme = window.matchMedia("(prefers-color-scheme: light)");
let savedTheme = null;

try {
    savedTheme = window.localStorage.getItem(themeStorageKey);
} catch {
    // Keep the theme control usable when browser storage is unavailable.
}

let currentTheme = savedTheme === "light" || savedTheme === "dark"
    ? savedTheme
    : systemTheme.matches ? "light" : "dark";
let hasSavedTheme = savedTheme === "light" || savedTheme === "dark";

function updateTheme(theme, persist = false) {
    currentTheme = theme;
    document.documentElement.dataset.theme = theme;

    const toggle = document.getElementById("theme-toggle");
    if (toggle) {
        const nextTheme = theme === "dark" ? "light" : "dark";
        toggle.setAttribute("aria-label", `Switch to ${nextTheme} theme`);
        toggle.setAttribute("aria-pressed", String(theme === "dark"));
        toggle.setAttribute("title", `Switch to ${nextTheme} theme`);
    }

    if (persist) {
        hasSavedTheme = true;
        try {
            window.localStorage.setItem(themeStorageKey, theme);
        } catch {
            // The current page still changes theme when persistence is blocked.
        }
    }
}

updateTheme(currentTheme);

document.addEventListener("DOMContentLoaded", () => {
    const currentYear = document.getElementById("current-year");
    if (currentYear) currentYear.textContent = String(new Date().getFullYear());

    const themeToggle = document.getElementById("theme-toggle");
    if (themeToggle) {
        updateTheme(currentTheme);
        themeToggle.addEventListener("click", () => {
            updateTheme(currentTheme === "dark" ? "light" : "dark", true);
        });
    }

    if (!hasSavedTheme) {
        systemTheme.addEventListener("change", (event) => {
            if (!hasSavedTheme) updateTheme(event.matches ? "light" : "dark");
        });
    }

    initializeMobileNavigation();
    initializeHeroParallax();
    initializeGallery();
    initializeContactForm();
});

function initializeContactForm() {
    const form = document.querySelector(".contact-form form");
    if (!form) return;

    form.addEventListener("submit", (event) => {
        event.preventDefault();
        const name = form.elements.name?.value.trim();
        const email = form.elements.email?.value.trim();
        const message = form.elements.message?.value.trim();
        if (!name || !email || !message) return;

        const subject = encodeURIComponent(`RT Films inquiry from ${name}`);
        const body = encodeURIComponent(`Name: ${name}\nEmail: ${email}\n\n${message}`);
        window.location.href = `mailto:rtfilmsrare55@gmail.com?subject=${subject}&body=${body}`;
    });
}

function initializeMobileNavigation() {
    const navigation = document.querySelector("nav");
    const menuToggle = document.getElementById("menu-toggle");
    const menu = document.getElementById("primary-navigation");

    if (!navigation || !menuToggle || !menu) return;

    const mobileViewport = window.matchMedia("(max-width: 768px)");
    let isMenuOpen = false;
    menu.inert = mobileViewport.matches;

    function setMenuOpen(open, restoreFocus = false) {
        isMenuOpen = open;
        navigation.classList.toggle("menu-open", isMenuOpen);
        menuToggle.setAttribute("aria-expanded", String(isMenuOpen));
        menuToggle.setAttribute("aria-label", isMenuOpen ? "Close navigation menu" : "Open navigation menu");
        menu.inert = mobileViewport.matches && !isMenuOpen;

        if (restoreFocus) menuToggle.focus();
    }

    menuToggle.addEventListener("click", () => {
        setMenuOpen(!isMenuOpen);
    });

    menu.querySelectorAll("a").forEach((link) => {
        link.addEventListener("click", () => setMenuOpen(false));
    });

    document.addEventListener("keydown", (event) => {
        if (event.key === "Escape" && isMenuOpen) {
            event.preventDefault();
            setMenuOpen(false, true);
        }
    });

    document.addEventListener("pointerdown", (event) => {
        if (isMenuOpen && !navigation.contains(event.target)) setMenuOpen(false);
    });

    navigation.addEventListener("focusout", (event) => {
        if (isMenuOpen && !navigation.contains(event.relatedTarget)) setMenuOpen(false);
    });

    mobileViewport.addEventListener("change", (event) => {
        if (!event.matches) setMenuOpen(false);
        else setMenuOpen(isMenuOpen);
    });
}

function initializeHeroParallax() {
    const hero = document.querySelector(".hero");
    const video = hero?.querySelector(".video-hp");

    if (!hero || !video) return;

    const desktopPointer = window.matchMedia("(min-width: 769px) and (hover: hover) and (pointer: fine)");
    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
    let enabled = false;
    let frameId = null;
    let heroDocumentTop = 0;

    function updateParallax() {
        frameId = null;
        if (!enabled) return;

        const bounds = hero.getBoundingClientRect();
        const isVisible = bounds.bottom > 0 && bounds.top < window.innerHeight;
        if (!isVisible) return;

        const distance = Math.max(window.scrollY - heroDocumentTop, 0);
        const offset = Math.min(distance * 0.06, 24);
        video.style.setProperty("--hero-parallax-offset", `${offset.toFixed(2)}px`);
    }

    function scheduleUpdate() {
        if (!enabled || frameId !== null) return;
        frameId = window.requestAnimationFrame(updateParallax);
    }

    function handleResize() {
        heroDocumentTop = hero.getBoundingClientRect().top + window.scrollY;
        scheduleUpdate();
    }

    function updateEligibility() {
        const hasTouchInput = typeof navigator.maxTouchPoints === "number" && navigator.maxTouchPoints > 0;
        const shouldEnable = desktopPointer.matches && !reducedMotion.matches && !hasTouchInput;
        if (enabled === shouldEnable) return;

        enabled = shouldEnable;
        hero.classList.toggle("has-parallax", enabled);

        if (enabled) {
            heroDocumentTop = hero.getBoundingClientRect().top + window.scrollY;
            window.addEventListener("scroll", scheduleUpdate, { passive: true });
            window.addEventListener("resize", handleResize, { passive: true });
            scheduleUpdate();
        } else {
            window.removeEventListener("scroll", scheduleUpdate);
            window.removeEventListener("resize", handleResize);
            if (frameId !== null) window.cancelAnimationFrame(frameId);
            frameId = null;
            video.style.removeProperty("--hero-parallax-offset");
        }
    }

    desktopPointer.addEventListener("change", updateEligibility);
    reducedMotion.addEventListener("change", updateEligibility);
    updateEligibility();
}

function initializeGallery() {
    const items = document.querySelectorAll(".gallery-item");
    const lightbox = document.getElementById("lightbox");
    const lightboxImg = document.getElementById("lightboxImg");
    const closeBtn = document.querySelector(".close");
    const prevBtn = document.querySelector(".prev");
    const nextBtn = document.querySelector(".next");
    const dotsContainer = document.getElementById("dots");

    if (!items.length || !lightbox || !lightboxImg || !closeBtn || !prevBtn || !nextBtn || !dotsContainer) {
        return;
    }

    let currentIndex = 0;
    const totalImages = items.length;

    items.forEach((_, index) => {
        const dot = document.createElement("div");
        dot.classList.add("dot");
        if (index === 0) dot.classList.add("active");
        dot.addEventListener("click", () => goToImage(index));
        dotsContainer.appendChild(dot);
    });

    const dots = dotsContainer.querySelectorAll(".dot");

    function showImage(index) {
        currentIndex = (index + totalImages) % totalImages;
        const imageUrl = items[currentIndex].style.backgroundImage.slice(5, -2);
        lightboxImg.src = imageUrl;
        dots.forEach((dot, dotIndex) => {
            dot.classList.toggle("active", dotIndex === currentIndex);
        });
    }

    function goToImage(index) {
        showImage(index);
        lightbox.classList.add("active");
    }

    items.forEach((item, index) => {
        item.addEventListener("click", () => goToImage(index));
    });

    prevBtn.addEventListener("click", () => showImage(currentIndex - 1));
    nextBtn.addEventListener("click", () => showImage(currentIndex + 1));
    closeBtn.addEventListener("click", () => lightbox.classList.remove("active"));
    lightbox.addEventListener("click", (event) => {
        if (event.target === lightbox || event.target === lightboxImg) {
            lightbox.classList.remove("active");
        }
    });

    document.addEventListener("keydown", (event) => {
        if (!lightbox.classList.contains("active")) return;
        if (event.key === "ArrowLeft") showImage(currentIndex - 1);
        if (event.key === "ArrowRight") showImage(currentIndex + 1);
        if (event.key === "Escape") lightbox.classList.remove("active");
    });

    let touchStartX = 0;
    lightboxImg.addEventListener("touchstart", (event) => {
        touchStartX = event.touches[0].clientX;
    });
    lightboxImg.addEventListener("touchend", (event) => {
        const touchEndX = event.changedTouches[0].clientX;
        const difference = touchStartX - touchEndX;
        if (Math.abs(difference) > 50) {
            difference > 0 ? nextBtn.click() : prevBtn.click();
        }
    });
}
