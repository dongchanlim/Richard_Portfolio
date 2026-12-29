# Richard Lim’s Portfolio

Start at `index.html` to browse Case, Experience, Tools, and Course / Awards.

## Languages

The EN / 한국어 toggle in the header switches the page language and remembers the choice. Add `?lang=ko` or `?lang=en` to a link to open a specific language.

English lives in `index.html` and `portfolio-content.json`. Korean lives in [i18n.js](i18n.js), keyed by the exact English string. When you add or edit English text, update its entry there, or that text stays in English. To word one element differently from the shared entry, give it a `data-ko` attribute.

## Update portfolio entries

Edit [portfolio-content.json](portfolio-content.json). Add an object to the matching array using an existing entry as a model.

- `cases` adds a dashboard card with an image preview. Use `tags` for extra chips and `walkthrough` for a video link. Use `walkthroughLabel` to customize the link text. The featured AE101 case lives in `index.html`.
- `experience` adds a role. An optional `details` array adds expandable role highlights. Use `highlights` to add a career metric.
- `tools` adds a tool group. Add an item to an existing group to show another tool.
- `courses` adds a course or learning resource. Set `url` to link its title.
- `awards` adds a competition or award.

For entries with images, give the repository-relative path, alt text, and original width and height. Add new image files to `img/`.

The dashboard, course, and award rows show previous and next controls when their cards exceed the available width.

Run the generator from the repository root after editing the data. Commit the updated content and `index.html` together.

```sh
node scripts/update-portfolio.mjs
node scripts/update-portfolio.mjs --check
```

The generator refreshes the marked content lists. The resulting `index.html` can be served directly by a static host.
