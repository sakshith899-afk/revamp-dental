# Revamp Dental — Premium Redesign

A fast, premium single-page site for Revamp Dental (Miyapur, Hyderabad). Built to do one job: get a visitor to book a call.

Style: "Editorial Clinical" — warm off-white + near-black ink + brand-red accent (matched to the logo's red butterfly), Fraunces serif + Familjen Grotesk. Inspired by the two top-ranked dental sites on Awwwards (Aventura Dental, LAVA Dental).

Includes: horizontal curtain intro, real bundled treatment photos with a click-to-expand lightbox, a "Patient Stories" section with the clinic's own YouTube videos in a pop-up player, mobile menu, and a form-first mobile layout.

## Files
- `index.html` — the page
- `css/styles.css` — all styling
- `js/main.js` — intro animation, counters, treatment hover viewer, team drag, quotes, FAQ, magnetic buttons, custom cursor, form handling

## 1. Connect the booking form (required — 2 minutes)
The form is the whole point of the site. Right now it is not connected.

1. Go to https://web3forms.com and enter your email (`revampaesthetics23@gmail.com`). It is free. You get an **Access Key**.
2. Open `index.html`, find **both** lines that say:
   ```html
   <input type="hidden" name="access_key" value="YOUR-WEB3FORMS-ACCESS-KEY" />
   ```
   Replace `YOUR-WEB3FORMS-ACCESS-KEY` with your real key in both places.
3. Done. Every booking now lands in your email inbox.

Want leads on WhatsApp instead/as well? Tell me and I'll swap the form to send straight to WhatsApp.

## 2. Preview locally
Just double-click `index.html`. (Animations and fonts load from the internet, so stay online.)

## 3. Put it live
Easiest free options:
- **Netlify Drop**: drag this whole folder onto https://app.netlify.com/drop
- **Cloudflare Pages**: upload the folder
- Or any host — it's plain HTML, no build step.

Then point `revampdental.com` at it.

## Notes
- Doctor and treatment photos currently load from the existing revampdental.com site. For best speed, we can download and bundle them locally later.
- Replace the partner-brand logos in the trust strip with the real ones if you have higher-res versions.
- Fully responsive, accessible, respects reduced-motion.
