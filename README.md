# Richard Lim’s Portfolio

Start at `index.html` to browse Case, Experience, Tools, and Course / Awards.

## Update portfolio entries

Edit [portfolio-content.json](portfolio-content.json). Add an object to the matching array using an existing entry as a model.

- `cases` adds a dashboard card with an image preview. The featured funnel walkthrough lives in `index.html`.
- `experience` adds a role. Use `highlights` to add a career metric.
- `tools` adds a tool group. Add an item to an existing group to show another tool.
- `courses` adds a course or learning resource.
- `awards` adds a competition or award.

For entries with images, give the repository-relative path, alt text, and original width and height. Add new image files to `img/`.

Run the generator from the repository root after editing the data. Commit the updated content and `index.html` together.

```sh
node scripts/update-portfolio.mjs
node scripts/update-portfolio.mjs --check
```

The generator refreshes the marked content lists. The resulting `index.html` can be served directly by a static host.
