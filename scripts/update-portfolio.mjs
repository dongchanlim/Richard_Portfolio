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

function imageSource({ src }) {
    return escape(src.split("/").map(encodeURIComponent).join("/"));
}

function renderImage(image) {
    return `<img src="${imageSource(image)}" alt="${escape(image.alt)}" width="${escape(image.width)}" height="${escape(image.height)}" loading="lazy">`;
}

const renderers = {
    cases: ({ title, tool, description, image }) => `<article class="content-card dashboard-card">
    <a class="dashboard-link" href="${imageSource(image)}" data-dashboard>
        <div class="card-image">${renderImage(image)}</div>
        <div class="card-copy">
            <p class="chip content-chip">${escape(tool)}</p>
            <h4>${escape(title)} <span class="arrow arrow-out" aria-hidden="true"></span></h4>
            <p>${escape(description)}</p>
        </div>
    </a>
</article>`,
    highlights: ({ value, label }) => `<div><dt>${escape(value)}</dt><dd>${escape(label)}</dd></div>`,
    experience: ({ period, company, role, description }) => `<li class="content-card experience-entry">
    <p class="chip content-chip">${escape(period)}</p>
    <div>
        <h3>${escape(company)}</h3>
        <p class="role">${escape(role)}</p>
        <p>${escape(description)}</p>
    </div>
</li>`,
    tools: ({ group, items }) => `<article class="content-card card-copy tool-group">
    <h3>${escape(group)}</h3>
    <ul class="chip-list" role="list">
${items.map((item) => `        <li class="chip content-chip">${escape(item)}</li>`).join("\n")}
    </ul>
</article>`,
    courses: ({ title, provider, description, image }) => `<article class="content-card">
    <div class="card-image">${renderImage(image)}</div>
    <div class="card-copy">
        <p class="chip content-chip">${escape(provider)}</p>
        <h4>${escape(title)}</h4>
        <p>${escape(description)}</p>
    </div>
</article>`,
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
