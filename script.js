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
        } else {
            heroAnswer.replaceChildren();
        }

        heroTopicLabel.textContent = openTopic?.textContent.trim() || defaultTopicLabel;
        if (heroTopicToggle.offsetWidth) {
            heroTopicToggle.focus({ preventScroll: true });
            closeHeroTopicPicker();
        }
    });
}

const scrollGuide = document.querySelector(".scroll-guide");
const canLiftCards = matchMedia("(hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)");

if (scrollGuide) {
    const progress = scrollGuide.querySelector("progress");
    const sectionLabel = scrollGuide.querySelector(".scroll-guide-section");
    const header = document.querySelector(".site-header");
    const chapterLinks = [...header.querySelectorAll(".nav-links a, .nav-contact")];
    const chapters = chapterLinks.map((link) => document.querySelector(link.hash));
    let currentChapter = -2;
    let framePending = false;

    function updateScrollGuide() {
        const scrollableHeight = document.documentElement.scrollHeight - innerHeight;
        progress.value = scrollableHeight > 0 ? scrollY / scrollableHeight * 100 : 0;

        const readingLine = header.getBoundingClientRect().bottom + 44;
        const atEnd = scrollableHeight > 0 && scrollY >= scrollableHeight - 1;
        const visibleChapter = atEnd
            ? chapters.length - 1
            : chapters.findLastIndex((chapter) => chapter.getBoundingClientRect().top <= readingLine);

        if (visibleChapter !== currentChapter) {
            chapterLinks[currentChapter]?.removeAttribute("aria-current");
            chapterLinks[visibleChapter]?.setAttribute("aria-current", "location");
            sectionLabel.textContent = chapterLinks[visibleChapter]?.textContent.trim() || "Portfolio";
            currentChapter = visibleChapter;
        }

        framePending = false;
    }

    function queueGuideUpdate() {
        if (!framePending) {
            framePending = true;
            requestAnimationFrame(updateScrollGuide);
        }
    }

    document.documentElement.classList.add("portfolio-motion");
    scrollGuide.hidden = false;
    new ResizeObserver(queueGuideUpdate).observe(document.body);
    window.addEventListener("scroll", queueGuideUpdate, { passive: true });
    window.addEventListener("resize", queueGuideUpdate);
    updateScrollGuide();

    if (matchMedia("(prefers-reduced-motion: no-preference)").matches) {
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
        if (scrollGuide && canLiftCards.matches) {
            row.classList.add("is-scrolling");
            clearTimeout(scrollTimer);
            scrollTimer = setTimeout(() => { row.classList.remove("is-scrolling"); }, 160);
        }
    }, { passive: true });
    updateControls();
}
