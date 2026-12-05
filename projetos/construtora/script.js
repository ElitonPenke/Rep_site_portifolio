const navToggle = document.querySelector(".nav-toggle");
const navigation = document.querySelector(".primary-navigation");
const currentYear = document.querySelector("#current-year");

document.body.classList.add("has-js");

if (currentYear) {
    currentYear.textContent = new Date().getFullYear();
}

if (navToggle && navigation) {
    navToggle.addEventListener("click", () => {
        const isOpen = navToggle.getAttribute("aria-expanded") === "true";
        navToggle.setAttribute("aria-expanded", String(!isOpen));
        navToggle.setAttribute("aria-label", isOpen ? "Abrir menu" : "Fechar menu");
        navToggle.innerHTML = `<i class="bi ${isOpen ? "bi-list" : "bi-x-lg"}" aria-hidden="true"></i>`;
        navigation.classList.toggle("is-open", !isOpen);
    });

    navigation.querySelectorAll("a").forEach((link) => {
        link.addEventListener("click", () => {
            navToggle.setAttribute("aria-expanded", "false");
            navToggle.setAttribute("aria-label", "Abrir menu");
            navToggle.innerHTML = '<i class="bi bi-list" aria-hidden="true"></i>';
            navigation.classList.remove("is-open");
        });
    });

    document.addEventListener("keydown", (event) => {
        if (event.key === "Escape" && navigation.classList.contains("is-open")) {
            navToggle.setAttribute("aria-expanded", "false");
            navToggle.setAttribute("aria-label", "Abrir menu");
            navToggle.innerHTML = '<i class="bi bi-list" aria-hidden="true"></i>';
            navigation.classList.remove("is-open");
            navToggle.focus();
        }
    });
}

const revealElements = document.querySelectorAll(".reveal");
const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

if (reduceMotion || !("IntersectionObserver" in window)) {
    revealElements.forEach((element) => element.classList.add("is-visible"));
} else {
    const revealObserver = new IntersectionObserver((entries, observer) => {
        entries.forEach((entry) => {
            if (entry.isIntersecting) {
                entry.target.classList.add("is-visible");
                observer.unobserve(entry.target);
            }
        });
    }, { threshold: 0.12 });

    revealElements.forEach((element) => revealObserver.observe(element));
}

document.querySelectorAll(".project-thumbnail").forEach((thumbnail) => {
    thumbnail.addEventListener("click", () => {
        const card = thumbnail.closest(".portfolio-card");
        const mainImage = card.querySelector(".project-main-image img");

        mainImage.src = thumbnail.dataset.image;
        mainImage.alt = thumbnail.dataset.alt;

        card.querySelectorAll(".project-thumbnail").forEach((item) => {
            const isActive = item === thumbnail;
            item.classList.toggle("is-active", isActive);
            item.setAttribute("aria-pressed", String(isActive));
        });
    });
});

const portfolioViewport = document.querySelector(".portfolio-viewport");
const portfolioTrack = document.querySelector(".portfolio-track");
const portfolioCards = Array.from(document.querySelectorAll(".portfolio-card"));
const previousProjectButton = document.querySelector(".carousel-previous");
const nextProjectButton = document.querySelector(".carousel-next");
const carouselPagination = document.querySelector(".carousel-pagination");
let currentProjectIndex = 0;
let carouselPageStarts = [];

function getCarouselStep() {
    if (!portfolioViewport || !portfolioTrack || portfolioCards.length === 0) {
        return 1;
    }

    const cardWidth = portfolioCards[0].getBoundingClientRect().width;
    const gap = Number.parseFloat(window.getComputedStyle(portfolioTrack).gap) || 0;
    return Math.max(1, Math.floor((portfolioViewport.clientWidth + gap) / (cardWidth + gap)));
}

function getCarouselPageStarts() {
    const step = getCarouselStep();
    const maximumStart = Math.max(0, portfolioCards.length - step);
    const starts = [];

    for (let index = 0; index <= maximumStart; index += step) {
        starts.push(index);
    }

    if (starts[starts.length - 1] !== maximumStart) {
        starts.push(maximumStart);
    }

    return starts;
}

function getActiveCarouselPage() {
    let activePage = 0;

    carouselPageStarts.forEach((start, index) => {
        if (currentProjectIndex >= start) {
            activePage = index;
        }
    });

    return activePage;
}

function updateCarouselControls() {
    if (!previousProjectButton || !nextProjectButton) {
        return;
    }

    const activePage = getActiveCarouselPage();
    previousProjectButton.disabled = activePage === 0;
    nextProjectButton.disabled = activePage === carouselPageStarts.length - 1;

    carouselPagination?.querySelectorAll(".carousel-dot").forEach((dot, index) => {
        const isActive = index === activePage;
        dot.classList.toggle("is-active", isActive);
        dot.setAttribute("aria-current", isActive ? "true" : "false");
    });
}

function scrollToProject(index) {
    if (!portfolioViewport || portfolioCards.length === 0) {
        return;
    }

    currentProjectIndex = Math.max(0, Math.min(index, portfolioCards.length - 1));
    portfolioViewport.scrollTo({
        left: portfolioCards[currentProjectIndex].offsetLeft,
        behavior: reduceMotion ? "auto" : "smooth"
    });
    updateCarouselControls();
}

function renderCarouselPagination() {
    if (!carouselPagination) {
        return;
    }

    carouselPageStarts = getCarouselPageStarts();
    carouselPagination.replaceChildren();

    carouselPageStarts.forEach((start, index) => {
        const dot = document.createElement("button");
        dot.type = "button";
        dot.className = "carousel-dot";
        dot.setAttribute("aria-label", `Ir para o grupo de projetos ${index + 1}`);
        dot.addEventListener("click", () => scrollToProject(start));
        carouselPagination.append(dot);
    });

    updateCarouselControls();
}

function moveCarousel(direction) {
    const activePage = getActiveCarouselPage();
    const targetPage = Math.max(0, Math.min(activePage + direction, carouselPageStarts.length - 1));
    scrollToProject(carouselPageStarts[targetPage] || 0);
}

if (portfolioViewport && portfolioCards.length > 0) {
    previousProjectButton?.addEventListener("click", () => moveCarousel(-1));
    nextProjectButton?.addEventListener("click", () => moveCarousel(1));
    portfolioViewport.addEventListener("scroll", () => {
        window.requestAnimationFrame(() => {
            const viewportLeft = portfolioViewport.getBoundingClientRect().left;
            let closestIndex = 0;
            let closestDistance = Number.POSITIVE_INFINITY;

            portfolioCards.forEach((card, index) => {
                const distance = Math.abs(card.getBoundingClientRect().left - viewportLeft);
                if (distance < closestDistance) {
                    closestDistance = distance;
                    closestIndex = index;
                }
            });

            currentProjectIndex = closestIndex;
            updateCarouselControls();
        });
    });

    renderCarouselPagination();
    window.addEventListener("resize", renderCarouselPagination);
}
