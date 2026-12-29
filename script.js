const heroAnswer = document.getElementById("hero-answer");
const heroTopicList = document.getElementById("hero-topics");
const heroTopicPicker = document.querySelector(".hero-topic-picker");
const heroTopicToggle = heroTopicPicker.querySelector(".hero-topic-toggle");
const heroTopicLabel = heroTopicPicker.querySelector(".hero-topic-label");
const defaultTopicLabel = heroTopicLabel.textContent;
let openTopic = null;

function closeHeroTopicPicker() {
    heroTopicToggle.setAttribute("aria-expanded", "false");
}

heroTopicToggle.hidden = false;
heroTopicToggle.addEventListener("click", () => {
    const expanded = heroTopicToggle.getAttribute("aria-expanded") === "true";
    heroTopicPicker.classList.remove("opens-above");
    heroTopicToggle.setAttribute("aria-expanded", String(!expanded));
    if (!expanded && heroTopicList.getBoundingClientRect().bottom > window.innerHeight) {
        heroTopicPicker.classList.add("opens-above");
    }
});
heroTopicPicker.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && heroTopicToggle.getAttribute("aria-expanded") === "true" && heroTopicToggle.offsetWidth) {
        event.preventDefault();
        heroTopicToggle.focus();
        closeHeroTopicPicker();
    }
});
heroTopicPicker.addEventListener("focusout", (event) => {
    if (!heroTopicPicker.contains(event.relatedTarget)) {
        closeHeroTopicPicker();
    }
});
document.addEventListener("click", (event) => {
    if (!heroTopicPicker.contains(event.target)) {
        closeHeroTopicPicker();
    }
});

for (const topic of heroTopicList.querySelectorAll("[data-hero-topic]")) {
    const preview = document.getElementById(topic.dataset.heroTopic);
    topic.setAttribute("aria-controls", heroAnswer.id);
    topic.setAttribute("aria-expanded", "false");

    topic.addEventListener("click", (event) => {
        if (event.defaultPrevented || event.button !== 0 || event.metaKey ||
            event.ctrlKey || event.shiftKey || event.altKey) {
            return;
        }

        event.preventDefault();
        openTopic?.setAttribute("aria-expanded", "false");

        openTopic = topic === openTopic ? null : topic;
        if (openTopic) {
            openTopic.setAttribute("aria-expanded", "true");
            heroAnswer.replaceChildren(preview.content.cloneNode(true));
            translateTree(heroAnswer);
        } else {
            heroAnswer.replaceChildren();
        }

        heroTopicLabel.textContent = openTopic ? originalText(openTopic.firstChild).trim() : defaultTopicLabel;
        if (openTopic?.dataset.ko) {
            heroTopicLabel.dataset.ko = openTopic.dataset.ko;
        } else {
            delete heroTopicLabel.dataset.ko;
        }
        translateTree(heroTopicPicker);
        if (heroTopicToggle.offsetWidth) {
            heroTopicToggle.focus({ preventScroll: true });
            closeHeroTopicPicker();
        }
    });
}

const sectionNav = document.querySelector("[data-section-nav]");

if (sectionNav) {
    const header = sectionNav.closest("header");
    const page = document.documentElement;
    const sections = Array.from(sectionNav.querySelectorAll(".nav-links a, .nav-contact"), (link) => ({
        link,
        target: document.getElementById(link.hash.slice(1)),
    })).filter(({ target }) => target);
    let activeLink;
    let updateScheduled = false;

    function updateActiveSection() {
        updateScheduled = false;
        const scrollPadding = Number.parseFloat(getComputedStyle(page).scrollPaddingTop) || 0;
        const readingLine = Math.max(header.getBoundingClientRect().bottom, scrollPadding) + 2;
        const atBottom = window.scrollY > 0 && window.scrollY + window.innerHeight >= page.scrollHeight - 1;
        // The footer can be too short to reach the reading line.
        const current = atBottom ? sections.at(-1) : sections.findLast(({ target }) =>
            target.getBoundingClientRect().top <= readingLine);
        const nextLink = current?.link;

        if (activeLink !== nextLink) {
            activeLink?.removeAttribute("aria-current");
            nextLink?.setAttribute("aria-current", "location");
            activeLink = nextLink;
        }
    }

    function scheduleSectionUpdate() {
        if (!updateScheduled) {
            updateScheduled = true;
            requestAnimationFrame(updateActiveSection);
        }
    }

    window.addEventListener("scroll", scheduleSectionUpdate, { passive: true });
    window.addEventListener("resize", scheduleSectionUpdate);
    const layoutObserver = new ResizeObserver(scheduleSectionUpdate);
    layoutObserver.observe(header);
    layoutObserver.observe(document.body);
    updateActiveSection();
}

const portfolioMotion = document.documentElement.classList.contains("portfolio-motion");
const canLiftCards = matchMedia("(hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)");

if (portfolioMotion && matchMedia("(prefers-reduced-motion: no-preference)").matches) {
    const observer = new IntersectionObserver((entries) => {
        for (const entry of entries) {
            if (entry.isIntersecting) {
                entry.target.classList.add("motion-revealed");
                observer.unobserve(entry.target);
            }
        }
    }, { threshold: 0.22 });

    document.querySelectorAll(".section-head, .case-study, #cases-cards, .proof, .tool-grid, .contact-panel")
        .forEach((section) => observer.observe(section));
}

const dashboardDialog = document.querySelector(".dashboard-dialog");

if (typeof dashboardDialog?.showModal === "function") {
    const dialogTitle = dashboardDialog.querySelector("h2");
    const dialogImage = dashboardDialog.querySelector(".dialog-image");
    const dialogVideo = dashboardDialog.querySelector(".dialog-video");

    for (const link of document.querySelectorAll("[data-dashboard]")) {
        link.addEventListener("click", (event) => {
            if (event.defaultPrevented || event.button !== 0 || event.metaKey ||
                event.ctrlKey || event.shiftKey || event.altKey) {
                return;
            }

            const thumbnail = link.querySelector("img");
            const heading = link.querySelector("h4");
            const isVideo = link.dataset.dashboard === "video";

            dialogTitle.textContent = link.dataset.dashboardTitle || heading?.textContent.trim() || "Dashboard preview";
            dialogImage.hidden = isVideo;
            dialogVideo.hidden = !isVideo;
            if (isVideo) {
                dialogVideo.poster = link.dataset.dashboardPoster;
                dialogVideo.src = link.href;
            } else {
                dialogImage.alt = link.dataset.dashboardAlt || thumbnail?.alt || "";
                dialogImage.src = link.href;
            }

            event.preventDefault();
            dashboardDialog.showModal();
        });
    }

    dashboardDialog.addEventListener("click", (event) => {
        if (event.target === dashboardDialog) {
            dashboardDialog.close();
        }
    });

    dashboardDialog.addEventListener("close", () => {
        if (dialogVideo.hasAttribute("src")) {
            dialogVideo.pause();
            dialogVideo.removeAttribute("src");
            dialogVideo.load();
        }
    });
}

for (const carousel of document.querySelectorAll("[data-card-carousel]")) {
    const row = carousel.querySelector(".card-row");
    const [previous, next] = carousel.querySelectorAll("[data-card-scroll]");
    let scrollTimer;

    function updateControls() {
        const maxScroll = row.scrollWidth - row.clientWidth;
        const overflows = maxScroll > 1;
        previous.hidden = next.hidden = !overflows;
        previous.disabled = row.scrollLeft <= 1;
        next.disabled = row.scrollLeft >= maxScroll - 1;
        row.tabIndex = overflows ? 0 : -1;
    }

    for (const control of [previous, next]) {
        control.addEventListener("click", () => {
            const [first, second] = row.children;
            const step = second.offsetLeft - first.offsetLeft;
            row.scrollBy({ left: Number(control.dataset.cardScroll) * step });
        });
    }

    new ResizeObserver(updateControls).observe(row);
    row.addEventListener("scroll", () => {
        updateControls();
        if (portfolioMotion && canLiftCards.matches) {
            row.classList.add("is-scrolling");
            clearTimeout(scrollTimer);
            scrollTimer = setTimeout(() => { row.classList.remove("is-scrolling"); }, 160);
        }
    }, { passive: true });
    updateControls();
}

startLanguageToggle();
