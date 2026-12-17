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

    initializeGallery();
});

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
