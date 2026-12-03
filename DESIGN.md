# CIRCLES: Design system (for AI coding agents)

Read before building ANY UI. References are in docs/design-refs/ (Pinterest "social app aesthetic" screenshots). Borrow the look, not the mechanics.

Implementation notes (where the code lives, and the deviations we chose) are at the bottom.

## 1. Direction in one paragraph

Soft, warm, photo-led mobile UI. Big rounded surfaces on pastel gradient backgrounds, pill buttons and chips, small avatars in rows and clusters, generous whitespace, calm type. It should feel like a friendly place to belong, not a feed to scroll. The memorable element is the circle of six: avatars arranged on a ring, used for the logo mark, table assignment, and circle home.

## 2. Do not copy these (they contradict the product)

- No feed, likes, follower counts, "posts", streaks or popularity numbers anywhere.
- No public profiles or search for people. Members only see their own circle (first name + optional photo).
- No stranger DMs. Communication stays in the circle's WhatsApp group.
- No photos of members without explicit consent; default to initials on pastel circles.

## 3. Where it applies (in build order)

- Public event page, registration flow, confirmation (M1-M2). Full treatment.
- Member token pages: circle home, survey (M3-M4). Full treatment, calmer.
- Host view: same tokens, denser, large tap targets.
- Admin: plain shadcn with these tokens; no gradients, no decoration. Function first.

## 4. Tokens

Define as CSS variables in src/app/globals.css; Tailwind reads them. Light is default; dark follows prefers-color-scheme.

```css
:root {
  --bg: #fff6f1; /* warm paper, behind everything */
  --surface: #ffffff;
  --surface-2: #fff0e8; /* tinted card */
  --ink: #1e1b2e;
  --ink-muted: #6f6a7d;
  --line: #f0e4dc;
  --coral: #ff5a3c; /* primary CTA, key moments */
  --coral-ink: #ffffff;
  --peach: #ffd9c7;
  --blush: #ffc9d6;
  --sky: #bfd8ff;
  --lilac: #d9d2ff;
  --ok: #1f9d6b;
  --warn: #c27a12;
  --bad: #d14343;
  --radius-sm: 12px;
  --radius-md: 20px;
  --radius-lg: 28px;
  --radius-pill: 999px;
  --shadow: 0 14px 40px rgba(30, 27, 46, 0.08);
  --mesh:
    radial-gradient(60% 50% at 15% 10%, var(--peach) 0, transparent 70%),
    radial-gradient(50% 50% at 90% 20%, var(--sky) 0, transparent 70%),
    radial-gradient(60% 50% at 60% 95%, var(--blush) 0, transparent 70%);
}
@media (prefers-color-scheme: dark) {
  :root {
    --bg: #12101c;
    --surface: #1c1a2b;
    --surface-2: #232139;
    --ink: #f4f1fa;
    --ink-muted: #a7a2b8;
    --line: rgba(255, 255, 255, 0.1);
    --coral: #ff7a5c;
    --peach: #5a3a33;
    --blush: #5a3347;
    --sky: #2f4468;
    --lilac: #3b3668;
    --shadow: 0 14px 40px rgba(0, 0, 0, 0.4);
  }
}
```

Contrast: body text must pass WCAG AA. White text on --coral is large/bold only (buttons 16px+ semibold); if it fails, darken coral to #E8432A.

## 5. Type

- Primary: Plus Jakarta Sans (400, 500, 600, 700). Rounded-feeling geometric sans; used for everything.
- Accent: Instrument Serif (italic) for the wordmark and one hero phrase per screen at most.
- Load both with next/font/google (self-hosted by Next); give real fallbacks (system-ui, Georgia).
- Scale (mobile): 34/38 display, 24/30 title, 18/26 lead, 16/24 body, 14/20 caption. Sentence case everywhere. No ALL CAPS labels. Line length under 70 characters.
- Weight carries hierarchy; avoid more than three sizes on one screen.

## 6. Shape, depth, spacing

- Cards: --radius-md (20px) for list cards, --radius-lg (28px) for hero and sheets. Buttons and chips: pill. Inputs: 16px.
- Depth: one soft shadow (--shadow) on floating things only (cards over mesh, tab bar, sheets). Flat on flat.
- Spacing: 4px grid; screen padding 20px; card padding 16-20px; section gap 24-32px.
- Backgrounds: --bg with --mesh behind the hero area only, fading to flat --bg below. Never put gradients behind body text.

## 7. Components to build (src/components/circles/)

- CircleRing: 3-8 avatars on a ring (default 6), optional highlight on one, used as logo mark, table assignment, circle home hero. Pure SVG/CSS, no images required.
- Avatar: round, initials on a pastel (peach|blush|sky|lilac, derived from id), optional photo (only with consent), sizes 24/32/48/72.
- AvatarRow: horizontal scroll of avatars with first names underneath ("Your circle"); a small dot for checked in / present.
- EventCard: tall rounded card, photo or mesh header, date chip (pill), place, one primary action.
- SessionCard: week number, time, place, topic, "Add to calendar", WhatsApp group button.
- Chip / ChipGroup: pill toggles for evenings, languages, preferences. Selected = ink background, unselected = surface with line.
- Button: primary coral pill, secondary surface pill with line, ghost. 48px min height, full width on mobile.
- StepFlow: top progress dots + back arrow, one question per screen, big type, sticky bottom CTA.
- BottomTabBar (member PWA, later): floating pill, 4 items (Home, Circle, Plan, You), icon + label.
- Sheet: bottom sheet with 28px top radius for confirmations and payment.
- Empty and error states: friendly one-line message that says what to do next. No apologies, no jokes.

## 8. Screens, mapped from the references

Registration (like the "together" onboarding flow in the refs):

- Welcome: mesh hero, CircleRing, "Make friends where you live", one CTA.
- About you: name, age (18+ gate), city, language chips.
- Your evenings: chip group of days.
- How you like to meet: quieter/outgoing slider (1-5, friendly labels), women-only toggle, "coming with a friend?".
- Consent: two plain-language checkboxes, link to privacy notice.
- Deposit: order summary sheet, Razorpay.
- Confirmation: CircleRing animates into place with your table; calendar button.

Member home: greeting, next session card, AvatarRow "Your circle", WhatsApp group button, balance due (only if any), survey prompt when due.

Survey: one question per screen, large tap targets, progress dots, no login. Friend selection shows avatars of circle members.

## 9. Motion

- One orchestrated moment: on confirmation, the six avatars settle around the ring with a short spring.
- Interaction feedback only: press scale 0.98, sheet slide, chip select. 150-250ms.
- Respect prefers-reduced-motion: no movement, instant state change.
- No scroll-triggered fade-ins or hover effects on every card.

## 10. Imagery and copy

- Photography: real small groups, candid, warm light. Until we have consented photos, use mesh gradients and initials. Never use stock photos of identifiable people without a licence.
- Voice: warm, plain, second person, short. "Your first circle meets Tuesday at 6:30." Not "Welcome aboard, superstar!".
- Name things by what they do: "Your circle", "Pay balance", "Add to calendar".

## 11. Quality bar

- Design at 390px width, test 360px and 430px, then widen gracefully (max content width 480px for member pages; 1120px for admin).
- Tap targets >= 44px, visible focus ring (2px coral outline, 2px offset), AA contrast in light and dark.
- Lighthouse mobile performance >= 90 on public pages. Fonts subset, images next/image with explicit sizes.
- Every screen has loading, empty and error states.

## 12. Prompt for the agent

Read DESIGN.md and look at docs/design-refs/. Set up the tokens in globals.css, load the two fonts, and build CircleRing, Avatar, Chip, Button, StepFlow and EventCard with a /design page that shows them in light and dark. Do not build any feed, likes, follower counts or public profiles. Stop and show me the /design page before using them in M1.

---

## Implementation notes

- Tokens: `src/app/globals.css`. Tailwind utilities map to them (`bg-bg`, `bg-surface`, `text-ink`, `text-ink-muted`, `border-line`, `bg-coral`, `rounded-md`/`lg`/`pill`, `shadow-soft`, `bg-mesh`).
- Forcing a theme on a subtree: `data-theme="light"` or `data-theme="dark"` (used by `/design` to show both side by side). Without it, the OS setting decides.
- **CTA contrast (deviation, see docs/decisions.md D-019):** white on `#FF5A3C` is 3.1:1 and on the suggested `#E8432A` is 4.0:1. Both fail AA for 16px semibold text (needs 4.5:1). Buttons use `--cta` instead: light `#D63A1E` with white text (4.7:1), dark `#FF7A5C` with `#12101C` text (7.3:1). `--coral` stays `#FF5A3C` for non-text accents (ring highlight, focus ring). `tests/unit/contrast.test.ts` checks the token pairs.
- Components: `src/components/circles/`.
