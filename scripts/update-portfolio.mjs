import { readFileSync, writeFileSync } from "node:fs";

const indexPath = new URL("../index.html", import.meta.url);
const contentPath = new URL("../portfolio-content.json", import.meta.url);
const content = JSON.parse(readFileSync(contentPath, "utf8"));
const index = readFileSync(indexPath, "utf8");

const escape = (value) => String(value)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");

function assetPath(src) {
    return escape(src.split("/").map(encodeURIComponent).join("/"));
}

function renderImage(image) {
    return `<img src="${assetPath(image.src)}" alt="${escape(image.alt)}" width="${escape(image.width)}" height="${escape(image.height)}" loading="lazy">`;
}

function renderCase({ title, tool, tags = [], description, image, walkthrough, walkthroughLabel = "Watch walkthrough" }) {
    const poster = assetPath(image.src);
    const chips = [tool, ...tags].map((label) => `            <p class="chip content-chip">${escape(label)}</p>`).join("\n");
    const videoLink = walkthrough ? `
    <div class="dashboard-actions">
        <a class="text-link" href="${assetPath(walkthrough)}" data-dashboard="video" data-dashboard-title="${escape(title)} walkthrough" data-dashboard-poster="${poster}">${escape(walkthroughLabel)} <span class="arrow arrow-out" aria-hidden="true"></span></a>
    </div>` : "";

    return `<article class="content-card dashboard-card">
    <a class="dashboard-link" href="${poster}" data-dashboard>
        <div class="card-image">${renderImage(image)}</div>
        <div class="card-copy">
${chips}
            <h4>${escape(title)} <span class="arrow arrow-out" aria-hidden="true"></span></h4>
            <p>${escape(description)}</p>
        </div>
    </a>${videoLink}
</article>`;
}

function renderCourse({ title, provider, description, image, url }) {
    const heading = url
        ? `<a class="card-title-link" href="${escape(url)}">${escape(title)} <span class="arrow arrow-out" aria-hidden="true"></span></a>`
        : escape(title);
    return `<article class="content-card">
    <div class="card-image">${renderImage(image)}</div>
    <div class="card-copy">
        <p class="chip content-chip">${escape(provider)}</p>
        <h4>${heading}</h4>
        <p>${escape(description)}</p>
    </div>
</article>`;
}

function renderExperience({ period, company, role, location, description, details = [] }) {
    const roleLine = location ? `${role} · ${location}` : role;
    const highlights = details.length ? `
        <details class="experience-details">
            <summary aria-label="Role highlights at ${escape(company)}">Role highlights</summary>
            <ul>
${details.map((detail) => `                <li>${escape(detail)}</li>`).join("\n")}
            </ul>
        </details>` : "";

    return `<li class="content-card experience-entry">
    <p class="chip content-chip">${escape(period)}</p>
    <div>
        <h3>${escape(company)}</h3>
        <p class="role">${escape(roleLine)}</p>
        <p>${escape(description)}</p>${highlights}
    </div>
</li>`;
}

const renderers = {
    cases: renderCase,
    highlights: ({ value, label }) => `<div><dt>${escape(value)}</dt><dd>${escape(label)}</dd></div>`,
    experience: renderExperience,
    tools: ({ group, items }) => `<article class="content-card card-copy tool-group">
    <h3>${escape(group)}</h3>
    <ul class="chip-list" role="list">
${items.map((item) => `        <li class="chip content-chip">${escape(item)}</li>`).join("\n")}
    </ul>
</article>`,
    courses: renderCourse,
    awards: ({ title, placement, description }) => `<article class="content-card card-copy">
    <p class="chip content-chip">${escape(placement)}</p>
    <h4>${escape(title)}</h4>
    <p>${escape(description)}</p>
</article>`,
};

let nextIndex = index;

for (const [key, render] of Object.entries(renderers)) {
    const start = `<!-- BEGIN ${key} -->`;
    const end = `<!-- END ${key} -->`;
    const block = new RegExp(`^([ ]*)${start}\\r?\\n[\\s\\S]*?^\\1${end}$`, "gm");
    if ([...nextIndex.matchAll(block)].length !== 1) {
        throw new Error(`Expected one ${key} block in index.html.`);
    }
    const markup = content[key].map(render).join("\n");

    nextIndex = nextIndex.replace(block, (_, indent) => {
        const lines = markup ? markup.replace(/^/gm, indent) + "\n" : "";
        return `${indent}${start}\n${lines}${indent}${end}`;
    });
}

if (nextIndex !== index) {
    if (process.argv.includes("--check")) {
        console.error("index.html is stale. Run node scripts/update-portfolio.mjs.");
        process.exitCode = 1;
    } else {
        writeFileSync(indexPath, nextIndex, "utf8");
    }
}
