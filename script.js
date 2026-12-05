const dashboardDialog = document.querySelector(".dashboard-dialog");

if (typeof dashboardDialog?.showModal === "function") {
    const dialogTitle = dashboardDialog.querySelector("h2");
    const dialogImage = dashboardDialog.querySelector(".dialog-image");

    for (const link of document.querySelectorAll("[data-dashboard]")) {
        link.addEventListener("click", (event) => {
            if (event.defaultPrevented || event.button !== 0 || event.metaKey ||
                event.ctrlKey || event.shiftKey || event.altKey) {
                return;
            }

            const thumbnail = link.querySelector("img");
            const heading = link.querySelector("h4");
            dialogTitle.textContent = heading?.textContent.trim() ||
                "Marketing funnel dashboard";
            dialogImage.alt = thumbnail?.alt ||
                "Marketing funnel dashboard showing visits, signups, and purchases by channel";
            dialogImage.src = link.href;

            event.preventDefault();
            dashboardDialog.showModal();
        });
    }

    dashboardDialog.addEventListener("click", (event) => {
        if (event.target === dashboardDialog) {
            dashboardDialog.close();
        }
    });
}
