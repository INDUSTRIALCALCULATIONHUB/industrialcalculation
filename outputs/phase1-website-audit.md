# Phase 1 website audit

## Phase 1 correction status

The findings and CSV files below describe the original audit. The local corrections removed all 11 stale search aliases, restored browse paths to 15 directories and 42 guides, grouped 329 library links into five expandable sections, improved mobile search, and revised visitor-facing wording and metadata. The final link traversal reached all 712 pages. All 710 distinct search destinations resolve locally. The previous GitHub Pages run for 3a4d14e succeeded. The corrections are local for manual publication.

All 168 individual calculator files match the Git index. The Heat Transfer and Silo & Bunker canonical corrections, Pipe Flow labels and calculator wording remain deferred by instruction. Phase 2 is on hold.

Scope review by Codex against the repository legal checklist and page-format standard. The changes use existing internal links, text and native HTML controls. No new data flows, third-party assets, paid features, formula changes or market expansion were introduced. Browser checks covered desktop and mobile search, keyboard-accessible disclosure controls and navigation.

## Original audit

**Review decision**  Resolve the public deployment and broken destinations first. Use the page inventory to plan template and editorial work before expanding the calculator collection.

Reviewed by Codex on 30 December 2026 against local commit `3a4d14e`. The web inventory contains 712 tracked HTML pages. Android assets, three design prototypes and the standalone preview are outside this review.

- [Page inventory and checks](phase1-pages.csv)
- [Exact URL corrections](phase1-url-corrections.csv)

## Priority 1 · Publishing and navigation

| Finding | Evidence | Action and acceptance check |
|---|---|---|
| Public release incomplete | The live directory returned 200 but lacked the new catalog mount. The navigation script returned 404. The homepage, site search script and Duct Weight page differed from local files. The sitemap matched. [GitHub Pages run](https://github.com/INDUSTRIALCALCULATIONHUB/industrialcalculation/actions/runs/52815167511) was queued at inspection. | Verify the published commit and recheck production before treating local results as live. Confirm both scripts, catalog CSS, 14 categories and the Wet FGD route on the public domain. |
| Broken search destinations | 11 distinct invalid local paths in the runtime index duplicate 10 valid guides. Searching for “centrifugal pump” reproduced adjacent broken and working results. Ten paths add “and” in the fluid mechanics slug. Two combine two duct directories, with one path exhibiting both problems. | Remove only the stale aliases in site-search.js. Verify that every result resolves and the same guide appears once. See URL corrections. |
| Incorrect canonical URLs | Heat Transfer and Silo & Bunker Sizing point to URLs ending in -calculator.html that returned public HTTP 404. | Set the canonical paths to /heat-transfer.html and /silo-bunker-sizing.html and check their metadata and sitemap references together. |
| Topics outside normal browsing | 655 pages were reachable from Home using HTML anchors and catalog destinations. The remaining 57 comprise 15 topic directories and 42 guides. The 42 guides are in search and the sitemap. All 15 directories are absent from search and 12 are also absent from the sitemap. | Check each directory against the approved hierarchy. Link intended topics from the correct parent and verify a path from Home. Retain deliberate indexing exclusions. Filter reachable=False. |
| Pipe Flow controls | Across flow, velocity and diameter modes, d, v and q have visible text without associated labels. dUnit, vUnit and qUnit lack individual names. Four controls appear per mode. | Associate the labels with inputs and name each unit selector. Check keyboard and screen-reader output after every mode change. |

## Priority 2 · Visual and content consistency

- **Homepage length.** At 360 px wide the page measured 54,737 CSS pixels tall. At 1,440 px it measured 16,441. The knowledge library contains 329 links. Retain prominent tools, show a shorter selection of articles and link to a browsable library with accessible navigation to every guide.
- **Mobile search.** At 360 px the dedicated search page stacks the global search and a second narrow search field. The entered “Pipe Diameter” query scrolled out of view on the left. Give the query a full row and place its button below when space is limited. Check long queries and keyboard focus.
- **Public wording.** 395 pages matched editorial review phrases, including 346 guide-template pages, 32 information or directory pages and 17 calculators. The homepage still describes future additions under the frozen hierarchy. Duct Weight labels itself an existing calculator. Replace process notes with purpose, scope or practical guidance. Review matches in context, especially future-tense references to withheld data.
- **Calculator content.** Of 168 tool pages, 147 use the common example/reset form. Only 11 have detectable reference headings and 11 have FAQ wording. 102 include an external HTTPS link in their main content. A missing heading does not establish missing attribution. Distinguish preset inputs from a worked example. For Phase 2, prioritize explanatory methods, units, assumptions, applicable limits, sources, a real review date and one independently checked example. Start with Wind Load and Pipe Flow, then verify the shared template on other disciplines.
- **Metadata.** Four title pairs repeat across disciplines (Pumps, Cooling Systems, Non-Metallic Materials and Wet Scrubbers). Add discipline context. Twelve pages share a generic description. Android privacy lacks a meta description. Use page-specific descriptions.
- **Index coverage.** All 686 sitemap destinations exist locally. Review the 26 omitted pages individually, including the calculator directory, Plate Weight and the three development tools. Search carries noindex. Keep local-only or unapproved tools excluded until approved. Review the 18 pages outside search separately. No sitemap edits were made.

## Verification and scope

- Rendered 712 local pages over loopback in Chromium at 360 × 850 and 1,440 × 850. All 1,424 default views had a visible brand, header search, expected desktop links or mobile menu, one visible H1, six visible footer links, copyright and a back-to-top control in the DOM. No uncaught page errors, missing local image files or horizontal document overflow were detected. Pipe Flow was the sole default-view label flag.
- Visually sampled the homepage, Duct Weight, a Wet Scrubbers guide, Wet FGD, Wind Load, Search and Rectangle-to-Round. Tested menu opening on four mobile views and sampled footer hit targets and back-to-top behavior on six page types. The homepage is the root and the other 711 pages include breadcrumb markup.
- Tested 47 catalog routes at both widths. All 171 entries matched their configured destinations across 168 pages and three shared modes. All category and subcategory pictures decoded. The Pipe Diameter search result linked to the correct mode.
- Examined 19,559 HTML anchor occurrences. Local target and fragment checks returned no missing static destinations. Search-generated paths were tested separately. All 101 distinct local resource paths checked were present. No duplicate DOM IDs in static markup, missing image alt attributes or invalid JSON-LD syntax were found. 179 pages have no JSON-LD block. Assess applicability by template.
- Browser tests blocked external requests. Public checks were limited to the listed samples and canonical targets. Live advertising, consent, third-party links, native app behavior, technical formula validation, export geometry, licensing and full accessibility conformance are outside these results.

## Reading the inventory

Each row is a local path. Filter layout_360 or layout_1440 for exceptions. Pass applies only to the automated default-view checks. The kind field groups guide-style pages by references-list markup, with calculator membership taken from the catalog. Static word counts exclude JavaScript-generated content. Copy, example, limits, FAQ, reference and date fields are text signals for review. Counts above one in title_copies and description_copies indicate repeated values. Empty issue fields mean no match in the corresponding check.
