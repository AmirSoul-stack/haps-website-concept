# High Altitude Property Services — Website Concept

A concept redesign of the High Altitude Property Services (HAPS) website, written for owners of luxury second homes in Aspen, Snowmass, Woody Creek and the Vail Valley who are choosing a property manager.

**This is a preview, not the live site.** Every page carries a "Concept preview" banner, a `noindex` tag, and `robots.txt` blocks search engines, so it never competes with highaltitudepropertyservices.com.

## Pages

| Page | File |
| --- | --- |
| Home | `index.html` |
| Services | `services.html` |
| How We Work | `how-we-work.html` |
| Seasonal Care Calendar | `seasonal-calendar.html` |
| About | `about.html` |
| Areas We Serve | `areas.html` |
| Private Consultation | `contact.html` |
| Landing page (no menu, for referrals and ads) | `consultation/index.html` |

## How it is built

Plain HTML, CSS and a small script. No build step: open `index.html` in a browser, or view the published GitHub Pages link.

- `assets/css/styles.css` — design system and layout
- `assets/js/main.js` — mobile menu and form thank-you
- `assets/img/` — compressed photos and logo
- `docs/content-inventory.md` — every fact used on the site, with items still to confirm marked CONFIRM

## Status

Phase 4 of 5: final review done — zero accessibility violations (WCAG 2 AA), all links checked. Facts still to confirm are tagged on the page and listed in docs/content-inventory.md.

## Landing page and referral links

`consultation/` is a no-menu landing page built for conversion: pain-point headline, short form, free Seasonal Readiness Check offer, proof and next steps. It is not linked from the main menu; share it directly.

Add `?ref=` to the link to track who sent a lead, for example
`https://amirsoul-stack.github.io/haps-website-concept/consultation/?ref=jane-smith`
pre-fills "Who referred you?" and records the source in a hidden field. `?utm_source=` works for ads and social posts.

Forms are in concept mode: they check the fields and show a thank-you, but send nothing. See the marked line in `assets/js/main.js` to connect a form service.
