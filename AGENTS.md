# Repository Instructions

After each development change, start or verify local previews using `python review_local.py` and provide links for desktop (http://127.0.0.1:8765/), mobile (http://127.0.0.1:8765/mobile) and Android browser preview (http://127.0.0.1:8766/). Keep the Android web assets current for affected tools. Identify native features that require device testing. Do not generate APKs unless requested.

When creating, modifying, reviewing, or testing any plate-development calculator page in this repository, read and follow [PLATE-DEVELOPMENT-PAGE-RULES.md](PLATE-DEVELOPMENT-PAGE-RULES.md) before editing the implementation.

Treat that file as the shared baseline for plate-development inputs, mid-surface geometry, orthographic views, complete developed patterns, dimensions, DXF, print/PDF, colours, annotations, local review, and acceptance checks. A later explicit instruction from the user overrides the baseline for the affected page.

Do not apply the plate-development rules to unrelated calculator pages.

## Legal review for the website and Android app

For each development change, identify the legal, platform, licensing, and technical standards requirements it affects. Review applicable requirements before release and revisit them when adding markets, distribution channels, data collection, payments, or calculators.

- **Markets and jurisdictions.** Record where the business operates, where the website is available and marketed, and where the Android app is distributed. Determine which national and regional requirements apply to those activities. Use current official sources and record effective dates.
- **Privacy and data handling.** Verify what each platform and its third-party services collect, use, share, transfer, retain, and delete. Include cookies, analytics, ads, crash reporting, SDKs, accounts, and saved calculator inputs where present. Check applicable requirements for notices, consent, user rights, retention, deletion, and international transfers. Verify disclosures against actual behavior.
- **Android distribution.** Check the current rules for each app store used. For Google Play, verify that Data safety declarations, permissions, SDK behavior, the privacy policy, the store listing, and any required account deletion flows match the release build.
- **Accessibility and commercial terms.** Identify applicable accessibility requirements and test the affected flows. Where paid features are offered, check applicable pricing, tax, renewal, cancellation, refund, and disclosure requirements.
- **Industrial codes and standards.** For each calculator that cites a standard or claims compliance, record the issuing body, edition, applicable clauses, and any local adoption or amendments. Verify formulas, units, assumptions, input limits, and outputs against authorized references and independent test cases. Substantiate claims such as “code compliant” or “approved for fabrication” before publishing.
- **Intellectual property and licensing.** Verify rights to use and distribute third-party code, images, fonts, logos, diagrams, tables, and standards excerpts on each platform. Record and fulfill applicable attribution and redistribution conditions.

Before release, record the jurisdiction or organization, official source and version, why each requirement applies, what was reviewed or tested, the result, and the reviewer. Refer uncertain legal interpretations to qualified counsel for the relevant jurisdiction and resolve applicable release blockers before publishing.
