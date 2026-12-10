# Changelog

## v39 (2026-12-10): newsletter sign-up (on the preview branch until tested)
- New "Notes from the Heads" newsletter sign-up at the top of the footer. It is the client's Brevo form ("Website Sign-ups" list, double opt-in) rebuilt in the site's own fonts and colours: first name, email address, the required tick box to agree to newsletters, the optional Hästens tick box, the unsubscribe note and a Subscribe button. The heading, description, tick-box wording and messages are the client's own from Brevo.
- It sends to the client's Brevo form in the background and shows the result in place ("Thank you for signing up." or "Your subscription could not be saved. Please try again."). Brevo's hidden spam trap is included. If the background send cannot be made, the form posts the ordinary way and Brevo shows its own page.
- Two short messages are new wording (not the client's): "Please add a valid email address." and "Please tick the box to agree to receive our newsletter."
- On phones the two fields stack and the button is full width.
- No CAPTCHA yet: it has to be switched on in the Brevo form first (Cloudflare Turnstile recommended), then the keys are wired in here.
- This version is on the "preview" branch (preview.head-over-hills.pages.dev). It goes live when preview is merged into main.

## v38 (2026-12-04): go-live on headoverhillsluxuryretreat.co.za
- Go-live switch: search engines are allowed in (the staging "noindex" line is removed), and the address used when the page is shared or indexed (canonical and social share links, including the share image) now points at https://headoverhillsluxuryretreat.co.za/.
- Search engines can now read the pop-up text. The room descriptions, amenities, specials and activity details used to be stored in a way search engines skip, so the site could not be found for things like "Elephant Suite" or the golf special. The same text now sits in the page itself, hidden until its card is clicked. Nothing looks or behaves differently for visitors.
- Structured data added: a hidden label that tells search engines this is a five-star hotel, with its name, address, phone, email, the eight rooms, main facilities, social pages and the booking link. If the phone number or address changes, update it there too (top of index.html).
- New sitemap.xml and robots.txt, so search engines know the page exists and where the sitemap is.
- New _headers file (Cloudflare setting): the head-over-hills.pages.dev copy of the site is marked "do not list", so only the real domain appears in search results.

## v37 (2026-12-04)
- On desktop, Enquire buttons now land with the enquiry form in the middle of the screen, so the "Stay for the view" photo and heading show above it and the contact details beside it, instead of the page jumping so far down that only the form shows. Phones still land with the form at the top of the screen. The sunset photo now starts loading the moment Enquire is clicked, so it is already there when the page arrives.

## v36 (2026-12-04)
- Enquire buttons now take the visitor straight to the form. Clicking Enquire in any pop-up (rooms, specials, activities) closes the pop-up and scrolls the page down to the enquiry form at the same time, with the Enquiry field already filled in. Since v35's closing animation, the page had stopped scrolling, so visitors had to scroll down by hand. The Enquire Now buttons on the page itself now land on the form too, instead of the banner above it.
- New "Powered by CA Microsites, a Conversion Advantage platform" bar across the very bottom of the footer (dark strip, CA Microsites in bold, both names link to their websites). It replaces the smaller line that was there. On phones the text sits clear of the WhatsApp button.

## v35 (2026-12-04)
- Smooth entrance and exit for every pop-up (room and card pop-ups, the photo album and the Cookie Policy), because opening and closing felt harsh. Opening: the dark background fades in instead of appearing at once, and the pop-up rises gently into place (0.8 s; the photo album now fades in too instead of snapping open). Closing: the pop-up fades and drops slightly while the background fades away (0.45 s, a little quicker than opening), instead of vanishing. Works the same for the X button, clicking outside and the Esc key. Visitors with reduced motion switched on get a short plain fade instead. Layout unchanged.

## v34 (2026-12-04)
- No change to the website. The Cloudflare copy of the site (head-over-hills.pages.dev) is now connected to GitHub properly, so every push updates it automatically. This entry is the first push to confirm that.

## v33 (2026-12-04)
- New "Page not found" page (404.html). On the Cloudflare site, a mistyped or old address now shows a short branded page with a button back to the home page, instead of quietly showing the home page.

## v32 (2026-12-03)
- Enquiry form now sends through the Conversion Advantage form handler (ca-forms) instead of opening the visitor's email app. Pressing Submit shows "Sending…", then a thank-you message in place, and the form clears. Enquiries land in the ca-forms dashboard and by email to the recipients set there; replying to that email replies to the guest.
- If a send fails, the visitor sees a short message with a "Send it by email instead" link that opens a ready-written email, so no enquiry is lost.
- Fields are now called name, surname, email, phone, enquiry and message (these are the column names in the dashboard). A hidden spam-trap field was added.
- New wording on the page (not from the old site or the brand guide): "Sending…", "Thank you. Your enquiry has been sent and we will be in touch soon.", "Sorry, your enquiry could not be sent." and "Send it by email instead". Change these if the client prefers other words.

## v31 (2026-12-03)
- Phone-size photos: the large photos now come in smaller versions as well (800, 1200 or 1600 pixels wide, depending on where they are used) and each screen picks the one it needs. Phones and ordinary laptops get the smaller files; Retina and large screens still get the full-size photo. On a phone the photos on the page now add up to about 5.5 MB in the background instead of about 9 MB, and the hero photo is 117 KB instead of 241 KB.
- The photo lightbox no longer borrows the small tile version: it asks for the size that suits the screen.
- Note: full-screen photos (hero, the four "Wake to the ocean" photos, the Hästens scene) are served 1600 pixels wide on phones. Check them on a real phone; if they look soft, those six can go back to full size.

## v30 (2026-12-03): speed and clean-up audit
- Photos: every photo on the page is now WebP and none is over 1 MB (the largest is about 620 KB; the aerial photos were 1 to 1.7 MB each). Four Hästens row photos that had been saved without compression went from 0.5 to 1.7 MB each down to under 200 KB. Same pixel sizes as before.
- Loading: only the hero photo loads with the page. Once the page is up, every other photo is fetched quietly in page order, two at a time, so it is ready before the visitor scrolls to it and nothing pops in. Visitors on Data Saver or a very slow connection keep the browser's normal lazy loading. First load drops from about 6 to 7 MB to well under 1 MB.
- Pop-up galleries load two photos at a time and fetch ahead as the visitor moves through them (the Dining pop-up used to download all 18 photos, about 10 MB, on one tap). A pop-up's first photo is fetched as soon as its card is pointed at or touched.
- Fonts are now WOFF2 (about half the size) and the two main fonts are preloaded, so text settles sooner.
- Staging is hidden from search engines (noindex). Remove that one line in index.html at go-live.
- The Dolphin Room and Viewpoint Room galleries each showed one photo twice; the repeats are gone. Two album photos that were exact copies of card photos now share one file.
- Photo lightbox: swipe left or right on a touch screen to change photo; the next and previous photos are fetched in advance.
- Menu: if the menu is open and the screen grows past the burger size (tablet rotated), it now closes instead of being left open with no close button.
- The five stars are drawn as shapes instead of typed characters, so they look the same on Mac, Windows, iPhone and Android.
- The logo link in the header can no longer be tabbed to or clicked while it is invisible at the top of the page.
- GSAP and ScrollTrigger updated from 3.12.5 to 3.15.1, Lenis to 1.3.30.
- Removed unused code: the old Treatments and Weddings panel styles, snap rules on rows that no longer snap, an old single-file build helper, unused data attributes, and the dated review markers in comments. Internal names taken out of code comments.
- Deleted files: the JPG originals of every converted photo, the TTF and OTF font files, and the duplicate room and album photos.

## v29 (2026-12-03)
- Pop-ups are bigger so the text fits without scrolling, using the empty space around them (Megan's fix). Same layout as before: the pop-up can now grow to 1760 x 1120 px (was 1320 x 860 px) and fills the screen apart from a small margin. On large screens (2560 wide) every pop-up shows all its text at full size. At 1920 x 1080 everything fits, with only the Elephant Suite scaled very slightly (92%). On a 1440 x 900 laptop the long suites still scale down and the Elephant Suite needs a short scroll, because the screen itself is the limit there. Phones unchanged.

## v28 (2026-12-03)
- Pop-ups keep their original layout (photo 60%, text 40%, In-room service beside Bathroom and Amenities) with the text fitting better (Sean wants no scrolling). Slightly tighter spacing between list items, lines and headings, the pop-up is a touch taller (860 px instead of 820 px), and if the text still runs past the bottom it scales down in small steps, never below 82%. Shorter rooms such as the Oyster Room now show everything without scrolling; the rooms with the most text (Elephant, Captain's, Whale, Viewpoint, Pansy Shell) can still need a short scroll on laptops. Phones unchanged.
- v27 (new half-and-half layout) was not used; Megan preferred the original design.

## v27 (not used) (2026-12-03)
- Room pop-ups fit without scrolling on tablet, laptop and desktop (raised by Sean). The text now gets half the pop-up instead of 40%, spacing is tighter, In-room service runs across the full width in two columns with Bathroom and Amenities side by side below it, and the pop-up is a little taller. If a pop-up still runs over on a shorter screen, its text scales down in small steps (never below 82%) until it fits. Any other long pop-up (for example Treatments) gets the same wider layout when needed.
- Tested at 1920x940, 1440x900, 1440x790 and 1536x730 browser windows: every pop-up fits. On a very small laptop window (1366x650) only the Elephant Suite still scrolls slightly. Phones keep the photo on top with the text scrolling below.

## v26 (2026-12-02)
- No more repeated cards: the Accommodation, Experiences and Hästens photo rows used hidden copies of every card to loop endlessly, so after the last card the first ones came round again and looked duplicated. Each card now appears once. The drift glides to the last card, pauses 2.5 s, then eases back to the first (1.8 s) and carries on; it never rewinds under the mouse or while a pop-up is open. The arrows disappear at each end, and quick arrow clicks now add up instead of moving only one card.
- Button font: the Learn More links on the special, room and experience cards used Adam (the brand's accent font for small labels). They now use the client's Century Gothic in the same bold weight and spacing as every other button (raised by Sean).

## v25 (2026-12-01)
- Floating WhatsApp button is now a circle (was square), with a very soft shadow under it. On desktop it lifts 2 px when the mouse is over it. Same size, colour, position and number.

## v24 (2026-12-01)
- Floating WhatsApp button back in the bottom right corner on every screen, exactly as it was in v22 (the client asked for it back). Gallery food photos from v23 unchanged.

## v23 (2026-12-01)
- Floating WhatsApp button removed from every screen, so enquiries go to email and phone first. WhatsApp stays as the last line of the contact list.
- Gallery: the five old food photos (two desserts, a dessert with red wine, petit fours and a plated dish) swapped for the client's five new food photos not used in the Dining strip: lamb shank, line fish, warm pudding, chocolate fondant, and breakfast on the terrace with the Heads behind (in the large tile).

## v22 (2026-12-01): client feedback round
- Hero: new photo of Head over Hills on the cliff edge above the sea (client's full-size HOH3). A soft, barely visible shade sits behind the logo where it crosses the white house; phones crop so the house sits on the left and the logo over the sea.
- About (Head over Hills Luxury Retreat): deck loungers photo replaced with the terrace dining photo (HOH2).
- Hästens scene: the framed photo is now the bedroom opening onto the balcony (HOH1).
- Dining: View our Menu button removed (the menu changes often). The four strip photos are the client's new food photos; the Learn More gallery shows all nine new food photos and no longer shows the old dishes.
- Contact: new phone number +27 44 384 0384. Order is now email, phone, then WhatsApp last (same WhatsApp number).

## v21 (2026-11-24)
- FAQ to contact: removed the band of empty Midnight. The sunset photo now rises straight out of the FAQ's Slate fade (desktop, tablet and phone), with breathing room under Download Directions.
- Carousels slower and smoother: Accommodation drifts at 8 px a second on desktop and 6 on phones (was 13 and 9); the Hästens photos and Experiences drift at 4 (was 6). The drift now moves a fraction of a pixel every frame instead of ticking a whole pixel at a time, it eases to a stop when the mouse is over a row and eases back in afterwards, and the arrows glide one card over 1.6 s with a soft start and landing.

## v20 (2026-11-24)
- Experiences: Treatments and Weddings now sit in the same row as the other five cards on every screen size (they were two large panels underneath on desktop and tablet). They use the same card as the rest; their full text still opens in the Learn More pop-up.
- Desktop: the seven Experiences cards form a carousel like the Hästens photos, four in view, drifting at 6 px a second, with arrows, pause on hover and stop on click. Tablet shows three at a time; phones swipe as before, without drift.

## v19 (2026-11-24)
- Hästens photo row (desktop drift) slowed from 13 to 6 px a second. Its photos are about 2.6 times narrower than the Accommodation cards, so at the same pixel speed pictures went past much faster; it now feels as calm as Accommodation. Accommodation is unchanged.

## v18 (2026-11-24)
- Every sideways row (Specials, Experiences, Hästens photos, dining photos, wine cellar photos) now scrolls exactly like Accommodation: no card-by-card snapping, a free glide that coasts to a stop, and the swipe stays inside the row.

## v17 (2026-11-24)
- Photo Album opens on six photos with a View More Images button underneath; pressing it shows all 31 and the button goes away. Desktop: the two large photos sit side by side with four below, and the final row no longer has empty cells.
- Mobile menu copied from the Okutala staging site: full-screen Midnight panel wipes down from the top (1 s), the links rise in one by one in Abask, Book Now fades in last, the burger turns into a cross; closing wipes it back up. Escape closes it.

## v16 (2026-11-24)
- Carousels: one shared engine for every sideways row, based on Accommodation. Drift is half as fast (13 px/s desktop, 9 px/s phone) and the arrows glide one card at a time over 1.1 s. Autoplay: Accommodation on phones and desktop, the Hästens photo row on desktop only; Specials and Experiences no longer drift on phones (they swipe normally). Every row still pauses on hover and stops for good once touched, clicked or an arrow is used.
- FAQ and Awards: the Slate field now dissolves in from Midnight and back out again instead of starting and ending on a hard edge. Phones: the FAQ had lost its top and bottom padding, which cut the field off right under Download Directions; it now has room above and below.
- Hästens scene: the framed photo opened unevenly (bottom and left snapped open, leaving a gap) because the starting frame was read in shorthand; it now opens evenly on all four sides. Phones no longer pin this scene (the address bar resizing the screen made it jump); the photo opens smoothly as it scrolls in. Pinned scenes ignore address-bar resizes.
- Specials Pezula golf card reframed on the golfer.

## v15 (2026-11-24)
- Phones: the Specials and Experiences card rows now drift slowly on a seamless loop, like Accommodation.
- All card carousels (Accommodation, Specials, Experiences) stop for good once the visitor touches, swipes, taps a card or uses the arrows; they no longer start again by themselves. Desktop Accommodation still pauses while the mouse is over it.
- Hidden loop copies are only shown on phones; desktop grids are unchanged. Reduced-motion visitors get no drift.

## v14 (2026-11-24)
- Experiences Golf card reframed on the golfer (object-position 24%) so phones and tall cards show him and the swing, not just the club head.
- Phones: Treatments and Weddings now sit in the same swipe carousel as the five Experiences cards (seven cards in one row, same size and style). Desktop keeps the two large panels.

## v13 (2026-11-24)
- Favicon and home-screen icons made from the client's own social profile picture (CI pack, Logo/Social Media): 16, 32, 192 and 180 (Apple) sizes in img/meta.
- Social share image (img/meta/og-image.jpg, 1200x630): the sunset deck photo with the small white primary logo bottom left, kept away from the horizon as the guide asks. Open Graph and X card tags added, with the existing page title and description. Share URLs point at the staging address and must be changed when the site moves to its real domain.

## v12 (2026-11-24)
- Contact sunset photo now melts into Midnight evenly on every edge (top, left, right and bottom) at all screen widths, instead of fading on some sides and showing hard square edges on others. Phones fade top and bottom only so the narrow crop keeps its full width.

## v11 (2026-11-19)
- Cookie preferences view now lists Essential (always on), Analytics and Marketing, each with its own on/off switch, like the Conversion Advantage card. Choices save and are shown again when reopened from the footer.

## v10 (2026-11-19)
- Cookie consent replaced with a small corner card copied from the Conversion Advantage site, in Head over Hills colours and fonts: Midnight card, Abask title with "matters." in Lagoon Mist, Shell buttons (Accept all, Reject optional), Manage preferences switches the card to a preferences view in place. No overlay, no blur, page stays scrollable, focus is not taken on first visit. Footer Cookie Preferences opens the card on the preferences view. Old full-screen photo card and separate preferences panel removed.

## v9 (2026-11-19)
- Contact section now opens on the client's sunset deck photo (Knysna Heads), with "Stay for the view." over it and the form panel rising over the photo's lower edge on a Midnight field with a Lagoon Mist top rule. Phone: 4:5 crop, details and form stack below.

## v8 (2026-11-19)
- Contact form restyled to the CI: no blue box, hairline underline fields on Midnight, Adam labels in Shell, Lagoon Mist focus line, Knysna Blue Submit.
- Accommodation subline ("Experience the Charm & Magic of our Boutique Hotel") now sits on one line on desktop; wraps naturally on phones.

## v1 (2026-11-06)
First build on Brand Guide V2. Sections: hero, about, specials (8 pop-ups), Hästens scroll scene, accommodation (8 rooms, sideways scroll, gallery pop-ups), Moments to Remember (dining, Wine Cellar with its own mark and red accent, experiences, treatments, weddings), awards, photo album, FAQ, contact. GSAP + ScrollTrigger + Lenis.

## v2 (2026-11-06)
Added the 18 photos from the CI pack (kept in assets/ci-photos, sized to 2400 wide in src/img/new) alongside the old ones: a four-photo dining strip under Dining, eight more in the Dining pop-up, thirteen more in the Photo Album. HoH28 (a couple at sunset) left out, as the people are not known. Fixed strip photo heights and phone strip widths. Phone file 5.1 MB.

## v3 (2026-11-18) audit round
- Copy audit against headoverhills specials site: every line present. Only differences: brand spellings, two typos, dashes removed, bullets as a list.
- Added the 12 clean Hästens photos from the original site's Hästens section as a sideways row (with arrows) under the Hästens scene. The 6 Hästens banners with text printed on them stay out.
- Added all 16 new CI pack PIONEER photos: a four-photo scroll scene after About using the guide's experience-led line (Wake to the ocean. Linger over breakfast. Watch the light change over the Heads. Sleep deeply.), aerials in the Photo Album, platters in the Dining and Celebrations pop-ups. hoh3 moved from the album into the scene.
- Photo rows open in the lightbox. Nav background now updates during smooth scroll. Pinned scenes are created in page order.
- Every section of index.html, site.css, site.js and build_single.py marked with * (reviewed 2026-11-18).
- Phone file 4.92 MB, full file 58.5 MB.

## v4 (2026-11-18) rooms carousel
Megan: visitors should not be stuck on Accommodation while scrolling through the rooms. The pinned sideways scroll is gone. The room cards now drift slowly on their own (26 px a second on desktop, 18 on phones) and loop without end (a hidden second copy of the cards). Mouse over the row: it stops and works like a normal row (hover zoom, click opens the room, arrows, trackpad sideways). On phones a finger stops it; it carries on 4 seconds after letting go. It also stops while a pop-up is open, off screen, or on keyboard focus. Reduced motion: no drift, plain row with arrows. Files head-over-hills-20261118-1440-*.html, snapshot versions/v4.

## v5 (2026-11-18) colours checked against Brand Guide V2
- Buttons (Reserve your stay, Book Now, Enquire Now, View our Menu, Submit) and the WhatsApp button were Lagoon Mist fills. The guide says Mist is a glint of colour only and calls to action use Knysna Blue, so they are now Knysna Blue with white text (hover: white with Midnight Lagoon text).
- Pop-up arrows and close button hover in Knysna Blue instead of Mist.
- Off-brand darks (#0b0b20, #0a0a1c) replaced with Midnight Lagoon; the pop-up backdrop is now Midnight Lagoon too.
- Form error pinks replaced with white (bold text, thicker border). Wine Cellar button hover is white with Wine Cellar Red text instead of a darker red.
- Slate was unused: the Awards section now sits on a Slate field (guide: Shell + Slate = balance).
- Mist stays only where the guide allows it: stars, rules, underlines, the selected words ("view."), small labels, focus rings.
- The CSS now holds only the six brand colours plus white.

## v6 (2026-11-18) full brand guide pass and premium pop-ups
Brand Guide V2 re-read end to end and the site checked against every rule.
- Shell + Slate = balance: the FAQ now sits on a Slate field (as well as Awards). Shell stays the body text and thin-rule colour.
- Wine Cellar: the guide pairs the white lock-up with a Wine Cellar Red field, so the logo now sits on a red tile. Red stays inside the Wine Cellar only.
- Adam (the guide's secondary face for geometric labels, used sparingly) added for the "Learn More" labels and the small amenity headings. Font from the CI pack; web licence to confirm, like Century Gothic.
- 8-point rhythm: off-grid spacing (6, 12, 14, 18, 20, 88 px) moved to 8, 16, 24, 96.
- House rule: "luxury retreat" in lower case in running copy (About paragraph). The formal descriptor stays capitalised.
Card pop-ups redesigned:
- Larger window, photo side 60 percent. Photos fill the frame; a photo smaller than the frame sits on a soft blurred copy of itself instead of empty bands (never stretched past real size).
- Thin rule markers along the bottom of the photo show which photo you are on (Mist on the current one).
- Book Now and Enquire are pinned at the bottom, always in view; the copy scrolls above with soft fades and a thin Slate scroll bar instead of the white browser bar.
- Title with a short Mist rule beneath (red in the Wine Cellar pop-up); amenities as a tidy list with thin dividers.
- Arrows and close button: square, thin Shell outline, frosted, Knysna Blue on hover. Gentle opening motion.
Files head-over-hills-20261118-1643-*.html (phone 4.9 MB), snapshot versions/v6. Not on staging.

## v7 (2026-11-19) privacy and POPIA
Nothing else on the site changed.
- Cookie consent panel (bottom centre, ivory tint of Shell, Abask heading, brand buttons): Accept all, Reject optional, Manage preferences, plus Privacy Policy and Cookie Policy links. Bottom sheet on phones. Fades up; no motion with reduced motion on.
- Cookie preferences panel: Essential (always on). Analytics and Marketing exist in the code but are hidden while the site runs no tracking (Megan: no tracking for now; the old site's GTM-5RFZ7TPT was not carried over).
- Working consent engine in js/site.js: blocks scripts marked type="text/plain" data-consent="..." (and iframes with data-src) until consent, runs each once, stores the choice in localStorage (hoh-consent, with version 2026-11-19), restores it on return, re-asks when the version changes, clears that category's cookies and reloads on withdrawal. window.hohConsent.open() / get() / has().
- Cookie Policy panel (site's dark editorial style), based on what the site actually stores.
- Footer: Privacy Policy and Terms & Conditions (link to the client's own PDFs on headoverhills.co.za), Cookie Policy, Cookie Preferences.
- Enquiry form: privacy notice above Submit linking to the Privacy Policy. No marketing checkbox (the site offers no newsletter or marketing sign-up).
Files head-over-hills-20261119-0920-*.html (phone 4.96 MB), snapshot versions/v7.
- Fix (same day): the enquiry form's Submit button is now Midnight Lagoon on the Knysna Blue form (it was blue on blue since v5). Hover: white.
- Restyle (same day, Megan: "looks nothing like what I wanted"): the consent panel now follows the SUNSET reference closely. Attached flush to the bottom edge instead of floating, near-white (a 10 percent tint of Shell), short and wide (880 px, text on two lines), close cross top right (closes with optional cookies off), three small equal Knysna Blue buttons in light uppercase. Preferences panel matches. Bottom sheet on phones kept.
- Redesign (same day, Megan: the box should look like the reference "with an image of head over hills"): the consent panel is now a card like the SUNSET reference. A large rounded photo of Head over Hills (the aerial above the Heads, already on the site) with the white primary lock-up at the top and the white cookie box at the bottom centre; the page behind is softly blurred and does not scroll. Focus starts in the box and stays inside it; Escape or the cross closes with optional cookies off. On phones the photo is shifted to keep the house in view. The decorative wave shape from the reference was left out (the brand guide bans wave motifs).
