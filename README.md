# &together – static demo site (DEMO ONLY)

**This is a demo for client review. It is not for production.** Every page has
`<meta name="robots" content="noindex, nofollow">`, `robots.txt` disallows everything, and there is no sitemap.
No analytics, tracking, external scripts, iframes, embeds or external links. Nothing is sent anywhere.

## Pages

| URL | File | Design source |
|---|---|---|
| `/` | `index.html` | `designs/src/home-combined.html` (desktop), `home-combined-mobile.html` (mobile), `home-a-mobile-menu.html` (open menu) |
| `/our-story/` | `our-story/index.html` | `designs/malewicz-updated/src/our-story.html` |
| `/our-purpose/` | `our-purpose/index.html` | `…/our-purpose.html` |
| `/our-approach/` | `our-approach/index.html` | `…/our-approach.html` |
| `/our-fees/` | `our-fees/index.html` | `…/our-fees.html` |
| `/faqs/` | `faqs/index.html` | `…/faqs.html` |
| `/our-team/` | `our-team/index.html` | `…/our-team.html` |
| `/contact/` | `contact/index.html` | `…/contact.html` |

All links are relative, so the site works under a sub-path such as GitHub Pages `/and-together-demo/`. `.nojekyll` is included.

## Preview locally

```sh
python3 -m http.server 8766
# open http://localhost:8766/
```

## How it's built

- `assets/css/site.css` is the one stylesheet. It merges `site.css`, `a.css`, `m.css` and `mw.css` from the designs. Desktop values come from the 1440 px designs, and mobile (≤760 px) follows `home-combined-mobile.html`. Inner pages have no mobile designs, so they use the homepage's mobile patterns: the same header, the same olive menu panel, stacked sections, full-width 56 px buttons and the same type scale. The site works from 360 px up with no horizontal scroll.
- `assets/js/site.js` handles:
  - the mobile menu (`aria-expanded`, Escape closes it, focus moves to Close, Tab stays inside the panel, focus returns to the burger)
  - desktop dropdowns
  - the FAQ accordion
  - the booking card's day/time selection
  - stopping the booking form from submitting: it shows "Demo only – not sent" and there is no `action`
  - inert links
- `build/build.py` writes the 8 `index.html` files from `build/pages/*.html` with one shared header, menu and footer. Run `python3 build/build.py` after editing a page body. The generated HTML is committed, so no build step is needed to serve the site.
- **Fonts:** the design CSS loaded Libre Caslon Text and Inter from local font files on the design box, not from Google Fonts. Those same files (SIL Open Font License) were converted to WOFF2 and self-hosted in `assets/fonts/`, so there is no Google Fonts link and no network request. They are stand-ins for the licensed brand fonts.
- **Images:** only the client's own images from `designs/src/img` are used: the two logos, the two founder portraits and the two brand-film stills. The favicon is the olive logo SVG.

## Deviations from the designs (and why)

- **Footer link row has "Our purpose" added.** The brief requires the footer row to link all 8 pages. The design row has no Our purpose, and Home is reached through the footer logo.
- **Links to things not in this demo are visible but inert** (`href="#" aria-disabled="true"`): About you, &insights, Who we're for, Meet Matthew and Meet Mohneet, Watch our story and Watch the film, Ask us for an example financial plan, the press and podcast links, Privacy, Complaints and Instagram. "Meet both founders" goes to Our team. "Read the fees FAQs" goes to the FAQs "Money and fees" group. The FAQ chips jump to their groups. Header "Book a call" and all "Book your 15-minute call" buttons go to Contact.
- **Collapsed FAQ questions can't be opened.** The design source has no answer text for them, so none was added (live answers were not used, partly because the live cost answer conflicts with the fee wording). They show "+" as designed and are marked `aria-disabled`. The three open answers in the design can be toggled.
- **The email address is plain text**, not a mailto link (including the arrow-styled text on Contact and FAQs).
- **Booking card:** the days and times are the illustrative ones from the design. Choosing a slot updates "Your call". "Choose a time" shows "Demo only – not sent".
- **Mobile footer legal line:** `home-combined-mobile.html` writes "Registered Office - 165 - 167 … SS6 7QA · © 2026". Every page uses the desktop and inner-page wording ("Registered Office: 165–167 … SS6 7QA. © 2026") so it is the same everywhere.
- **Accessibility additions:** a skip link, landmarks, alt text and `:focus-visible` outlines, none of which are visible in the PNGs. The fee comparison is a real `<table>`.

## Client to confirm (from designs/malewicz-updated/NOTES.md open items)

**For the client**
1. Fee total: "typically under 1%" (Our fees) against "around 1% per year" (FAQs). The designs use the Our fees wording everywhere.
2. Footnote for "speculation*" on Our approach (supply it, or the asterisk stays off).
3. Booking tool, response time and phone number (none exist on the site, so none are shown). Whether a calendar can be used at all; otherwise Contact Version B.
4. Real client quotes (consented and approved); none on these pages.
5. "Over two decades" against "35+ years" (not used) and the audience sentence (£1m–£20m creative/service).
6. Matthew's chair title; 78% against 80% for Mohneet; "$50bn" against "£50+bn" confirmation.
7. Rights for the founder portraits and brand-film stills (open since T-060). Film still 1 appears to show Mohneet; confirm before relying on the video as "the founders".
8. A worked fee example in £ (copy.md): not drawn.
9. Licensed brand typefaces (Libre Caslon Text and Inter are stand-ins).

**For compliance (New Leaf)**
- "&together: typically under 1%", "Up to 0.7%" and "Up to 0.7% pa" with their qualifier, and the comparator column with its source line (2.4%, ~1%, up to 1.25%, 1.9%).
- "Just a strategy that works" (Our purpose, live) and "low-cost, broad-based index funds outperform more often than not" (Our approach, shown).
- $50bn and £50+bn on Our team; "400+ advisers on market update calls".
- Crypto wording after softening; "No in-house funds / No commissions" kicker claims.
