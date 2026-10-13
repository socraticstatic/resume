# Resume Project

Micah Boswell's resume optimization workspace. Uses Rezi MCP for resume management and ATS optimization.

## Design Tools (auto-activated)

Design skills fire automatically on frontend work via the `frontend-design-enforcer` hook. No invocation needed.

- **Impeccable** (18 sub-skills) - Primary design skill. Typography, color, layout, motion, audit, polish.
- **Taste Skill** (7 variants) - Anti-slop framework. Premium OLED aesthetic, metric-based rules.
- **Awesome Design MD** (59 brands) - Drop-in brand design systems. Say "build like Stripe" or "match Linear's style."
- **UI UX Pro Max** (7 sub-skills) - Design intelligence engine. 50+ styles, 161 palettes, 57 font pairings, design system generation.

## Context

See `~/CLAUDE.md` for full career history, professional context, and AT&T role details. Key facts:

- 30+ years UX/product design
- Current: Experience Lead, DNI at AT&T (cloud management platforms, API portals, network dashboards)
- Prior: CareerFoundry (mentor/advisory board), Wells Fargo (via Granite Solutions), Treverity (VP Experience Design), Citi, GE Nuclear, U.S. Mint, Hitachi Vantara, The Richards Group, Dell, Broadlane (Creative Director), Perot Systems, IMC2/NCH/GSK
- Pier 1, Home Depot, Chuck E. Cheese were Richards Group *clients*, not employers. Never worked at Toyota, Myspace, or TubeMogul.
- Source of truth for career and project facts: `~/Developer/career-data/data/` (`career.json` roles, dates, titles, awards and certifications; `facts.md` claims bank; `resume.json` bullets; `projects.json` project registry). Before pushing career copy, `node ~/Developer/career-data/bin/career-lint.mjs --live --surface retro` must exit 0. The `micah-career` skill covers this site. `index.html` is derived from it and `npm test` fails on drift (dates, project names, forbidden claims). Do not assert an employer or a project that is not in those files.
- The same data feeds conscious-shell.com (`scripts/sync-projects-from-registry.mjs` there generates the portfolio_projects migration) and the career-data pipeline. Change the data, then regenerate; never edit a surface by hand.
- Founded Sportsgunner. 13 years independent consulting between full-time roles.
- Portfolio: conscious-shell.com
- GitHub: socraticstatic
- Tools: Adobe Creative Suite, DaVinci Resolve, Cinema 4D, Figma, Sketch, Axure
