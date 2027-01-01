# Repository Instructions

After each development change, start or verify local previews using `python review_local.py` and provide links for desktop (http://127.0.0.1:8765/), mobile (http://127.0.0.1:8765/mobile) and Android browser preview (http://127.0.0.1:8766/). Keep the Android web assets current for affected tools. Identify native features that require device testing. Do not generate APKs unless requested.

When creating, modifying, reviewing, or testing any plate-development calculator page in this repository, read and follow [PLATE-DEVELOPMENT-PAGE-RULES.md](PLATE-DEVELOPMENT-PAGE-RULES.md) before editing the implementation.

Treat that file as the shared baseline for plate-development inputs, mid-surface geometry, orthographic views, complete developed patterns, dimensions, DXF, print/PDF, colours, annotations, local review, and acceptance checks. A later explicit instruction from the user overrides the baseline for the affected page.

Do not apply the plate-development rules to unrelated calculator pages.

## Layout for all new and updated tools

Follow the converter layout on desktop web, mobile web and Android. Use Length Converter and Velocity Converter as references. Keep a single search field in the existing platform header area. Keep the related tool list before detailed calculation explanations.

- Mobile web and Android use this vertical order
  1. Header and search, then website breadcrumbs or the Android Back link
  2. Tool title and short description
  3. Compact, relevant diagram and example where applicable
  4. Mode selection where applicable, inputs and units
  5. Results and brief engineering guidance
  6. Expanded list of related tools in the group, with matching icons and the current tool highlighted
  7. Calculation basis, variable definitions and units, worked steps, assumptions, limitations, applications and references as applicable
- Desktop web places the title and description on the left and the illustration on the right. Below, place inputs, results and brief guidance in the left column. Start the right column with the expanded related tool list, followed by the calculation basis. Longer guides can span both columns below the workspace.
- Keep sections expanded by default. Only collapse a section when the user explicitly closes it. Preserve tool-specific requirements including the plate-development baseline.
- On all three previews, verify the affected pages' rendered order with results populated, initial link visibility before interaction, current-tool highlighting and navigation to another tool.

## Unit converter navigation

On every converter page, keep **All Unit Converters** expanded on initial load on desktop web, mobile web and Android. Show every converter with its matching icon, highlight the current converter and link directly to all others. Only collapse the list when the user explicitly closes it. Never auto-collapse it based on screen width, orientation or platform.

After changes affecting this list or its layout, verify on all three previews that the affected pages show the full list without tapping the heading, that the current converter is highlighted and that switching converters works. Check actual visibility before interacting with the list.

## Legal review for the website and Android app

For each development change, identify the legal, platform, licensing, and technical standards requirements it affects. Review applicable requirements before release and revisit them when adding markets, distribution channels, data collection, payments, or calculators.

- **Markets and jurisdictions.** Record where the business operates, where the website is available and marketed, and where the Android app is distributed. Determine which national and regional requirements apply to those activities. Use current official sources and record effective dates.
- **Privacy and data handling.** Verify what each platform and its third-party services collect, use, share, transfer, retain, and delete. Include cookies, analytics, ads, crash reporting, SDKs, accounts, and saved calculator inputs where present. Check applicable requirements for notices, consent, user rights, retention, deletion, and international transfers. Verify disclosures against actual behavior.
- **Android distribution.** Check the current rules for each app store used. For Google Play, verify that Data safety declarations, permissions, SDK behavior, the privacy policy, the store listing, and any required account deletion flows match the release build.
- **Accessibility and commercial terms.** Identify applicable accessibility requirements and test the affected flows. Where paid features are offered, check applicable pricing, tax, renewal, cancellation, refund, and disclosure requirements.
- **Industrial codes and standards.** For each calculator that cites a standard or claims compliance, record the issuing body, edition, applicable clauses, and any local adoption or amendments. Verify formulas, units, assumptions, input limits, and outputs against authorized references and independent test cases. Substantiate claims such as “code compliant” or “approved for fabrication” before publishing.
- **Intellectual property and licensing.** Verify rights to use and distribute third-party code, images, fonts, logos, diagrams, tables, and standards excerpts on each platform. Record and fulfill applicable attribution and redistribution conditions.

Before release, record the jurisdiction or organization, official source and version, why each requirement applies, what was reviewed or tested, the result, and the reviewer. Refer uncertain legal interpretations to qualified counsel for the relevant jurisdiction and resolve applicable release blockers before publishing.
