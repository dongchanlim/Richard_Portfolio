const heroAnswer = document.getElementById("hero-answer");
const heroTopics = document.querySelectorAll("[data-hero-topic]");
let openTopic = null;

for (const topic of heroTopics) {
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

        if (topic === openTopic) {
            heroAnswer.replaceChildren();
            openTopic = null;
            return;
        }

        topic.setAttribute("aria-expanded", "true");
        heroAnswer.replaceChildren(preview.content.cloneNode(true));
        openTopic = topic;
    });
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
    row.addEventListener("scroll", updateControls, { passive: true });
    updateControls();
}
