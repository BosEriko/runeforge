# Design prompt for Stitch

Paste the prompt below into [Stitch](https://stitch.withgoogle.com). It describes every screen and the real content each one shows, so the design can be built with the current data model.

---

## Prompt

Design a responsive web app called **Runeforge**: a site that publishes practical software engineering challenges three times a week, picked from what employers are hiring for right now. Developers build a challenge, push it to a public GitHub repository and share the link with the community.

**Audience and tone.** Working developers and job seekers who want portfolio projects. The feel is a developer tool: calm, dense with information but easy to scan, closer to GitHub than to a marketing site. A light touch of fantasy through the name and logo: a glowing rune on an indigo-to-violet square, like a mage's forge. Keep the fantasy in the brand mark and small accents, not in the layout or typography.

**Style.**
- Light and dark themes, with a toggle in the header. Dark: near-black canvas (#0d1117), slightly lighter panels (#151b23), grey borders (#3d444d), off-white text. Light: white canvas, very light grey panels (#f6f8fa), soft grey borders.
- Accent blue for links and focus. Green for primary buttons.
- Difficulty colors used everywhere a difficulty appears: beginner green, intermediate amber, advanced red.
- System sans-serif for text, monospace for IDs, week numbers and repository names.
- Rounded corners around 6px, thin 1px borders, no heavy shadows, generous but not airy spacing.
- Must work at 375px wide with no horizontal scrolling.

**Schedule.** Every week has three challenges, each published at 08:00 Manila time (00:00 UTC): Monday is beginner (3–6 hours), Wednesday is intermediate (6–12 hours), Friday is advanced (10–16 hours). Each challenge has an ID like `2026-W48-fri`.

### Screen 1: Homepage

1. **Header:** rune logo and "Runeforge" wordmark on the left; theme toggle and "Sign in with GitHub" button on the right (or the user's avatar with a menu once signed in).
2. **Intro:** a heading "Engineering challenges, three times a week" and one sentence explaining the Monday / Wednesday / Friday difficulty rhythm.
3. **Latest challenge card,** the most prominent element on the page:
   - Card header: "Latest challenge" with a lightning icon, and "Friday · 2026-W48" on the right.
   - Title as a large link: "Build a GitOps Policy Gate for Deployments", with a pill showing "Advanced" in red.
   - A two-line summary.
   - Skill chips: "Kubernetes", "OPA", "Argo CD", "GitHub Actions".
   - A thin horizontal bar split into colored segments, one per build phase, sized by hours.
   - Meta row: category dot "DevOps", "~14h", "Nov 27, 2026", "2026-W48 · Fri".
   - A green "Start challenge" button.
4. **All challenges** section with a "List / Calendar" segmented toggle on the right.
   - **List view:** stacked rows in one bordered box. Each row has the title link, the difficulty pill, a two-line summary, up to five skill chips and the meta row.
   - **Calendar view:** one month at a time, with previous / next month buttons and the month name between them. A legend shows "Mon · Beginner", "Wed · Intermediate", "Fri · Advanced" with colored squares. The grid has a narrow first column with the week number (W45, W46…) and seven day columns, Monday to Sunday. Today's date number sits in a filled accent circle. Monday, Wednesday and Friday cells hold the challenge: a small block with a left border in the difficulty color, a faint tint of the same color and the title clamped to three lines. Other days are visually quieter. Future Monday / Wednesday / Friday cells show a dashed outline reading "Upcoming · Beginner". A past slot with no challenge reads "No challenge" in muted text. On phones, only the Monday, Wednesday and Friday columns are shown.
5. **Footer:** small muted text.

Example challenges for the list and calendar (week, day, difficulty, title):
- W48 Fri, advanced: "Build a GitOps Policy Gate for Deployments"
- W48 Wed, intermediate: "Tune a Multi-Tenant Reporting Query"
- W48 Mon, beginner: "Validate Partner Events at a TypeScript Boundary"
- W47 Fri, advanced: "Evaluate a Support-Ticket AI Assistant"
- W47 Wed, intermediate: "Benchmark a Read-Through Catalog Cache"
- W47 Mon, beginner: "Budget Mobile Page Performance"
- W46 Fri, advanced: "Prove a Safe Kubernetes Rollback"
- W46 Wed, intermediate: "Trace a Slow Checkout Across Services"
- W46 Mon, beginner: "Reconcile Supplier CSV Imports"

### Screen 2: Challenge detail

URL shape: `/challenges/2026-w48-fri--gitops-deployment-policy-gate`.

1. **Header:** a breadcrumb "challenges / 2026-W48 / Friday" in muted text, then the title as a large heading with the difficulty pill next to it, and a thin divider below.
2. **Two-column layout** on desktop: a wide main column (about 70%) and a sidebar (about 30%). On mobile the sidebar comes first, then the main column.

**Main column**, a stack of bordered cards, each with a small icon and title in a subtle header bar:

- **The challenge:** a short scenario paragraph in slightly larger text, e.g. "Your platform team deploys dozens of services through Argo CD, but nothing stops a manifest without resource limits or with a public load balancer from reaching production. Build a policy gate that blocks unsafe deployments before they merge." Below it, a small uppercase label "What you'll learn" and a two-column grid of 3–5 tinted tiles, each with a lightbulb icon and a short phrase such as "Write admission policies in Rego".
- **Requirements:** the header shows "6 core · 2 stretch" on the right. The body is a list split into two groups, each with a small grey label row ("Core 6", "Stretch goals 2"). Each requirement row has an icon (green check for core, purple star for stretch), a bold title such as "Block missing resource limits" and a one-line muted detail saying how to tell it's done.
- **Deliverables:** a two-column grid of 3–5 bordered tiles, each with a small numbered square in accent color, a bold title ("Public GitHub repository", "README with design decisions", "Policy test report") and a one-line detail.
- **Weekend plan:** "~14 hours" on the right of the header. A thick segmented time bar, a legend of phase names with percentages, then a vertical timeline: numbered colored circles on a thin line, each with the phase name, hours ("3h") and a one-sentence description. Phases such as "Design & setup", "Policy engine", "CI integration", "Testing", "Docs & polish".
- **Why this matters now:** a grid of 2–4 stat tiles, each with a big number ("38%"), a label ("of platform job postings mention policy-as-code") and a small source link with the site's domain. Below, two or three sentences of plain text.
- **Community submissions:** the header shows a count badge. If signed out: a sentence and a green "Sign in with GitHub to submit" button. If signed in: a single repository input with a GitHub icon that also opens a dropdown of the user's five most recent repositories (name on the left, "Created Nov 28" or "Already submitted" on the right), an optional "What did you build?" textarea with a character count, and a green "Submit repository" button. Below, a list of submissions: avatar, repository name as a bold link, "@username", a short description, and "Edit" / remove buttons on the user's own entries. An empty state reads "No submissions yet. Be the first."

**Sidebar**, separated sections with thin dividers rather than cards:

- **About:** the summary in larger text, skill chips, then icon rows for category, difficulty, "About 14 hours" and "Published Nov 27, 2026".
- **Skill focus:** each skill name with five small squares filled like a GitHub contribution graph (1 to 5 levels of green), and a tiny "Light ▢▢▢▢▢ Core" legend.
- **Suggested repo names:** five monospace names, each with a copy icon and a small "+ Create" link that opens GitHub's new-repository form, e.g. `policy-gate`, `deploy-guard`, `rego-sentinel`, `gitops-warden`, `manifest-ward`.
- **Resources:** links with a link icon, the page title and the domain underneath in muted text.

### Screen 3: Not found

A simple centered message for an unknown challenge, with a link back to all challenges.

### Deliverables from Stitch

- Homepage in list view and in calendar view.
- Challenge detail, signed out and signed in with the repository dropdown open.
- Each of those in light and dark themes, at desktop (1280px) and mobile (375px) widths.
