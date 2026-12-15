# Changelog

All notable changes to this site. Versions follow semantic versioning: major for a redesign or a change of structure, minor for new pages, projects or sections, patch for fixes and wording.

## 1.3.2 (2026-12-15)

### Changed
- The contact form runs on Web3Forms: a message is sent in a few seconds (FormSubmit took 40 to 50 seconds) and arrives by email.
- "Sent" appears only once the form service confirms the message was delivered. While it sends, the button is locked so a second click cannot send it twice, a bar shows it is working, and after 5 seconds a note asks the visitor to keep the page open; the form gives up after 90 seconds.
- If sending fails, the visitor's text stays in the form with an error, so they can press Send again.
- The sending, sent and failed messages are redrawn as a framed panel with a mark for each state.

### Added
- Email typo check: a common address host misspelled by a letter or two (hotmial.com, gmail.con) gets a "Did you mean ...?" with a one-click fix.
- An optional "Another way to reach you" field (LinkedIn profile or website), so a reply is still possible if the email is wrong.
- A note under the Send button pointing to LinkedIn and email.

## 1.3.1 (2026-12-15)

### Fixed
- Contact form messages now arrive by email. The form uses FormSubmit instead of Formspree, whose spam filter held every message.

## 1.3.0 (2026-12-15)

### Added
- Dark mode, in the same design as light.
- Charts, tables and drawings for the project pages, redrawn as vectors in the site style, so their text matches the site, stays sharp at any zoom and follows light and dark mode. Slots waiting for a render show "Image to come".
- Solar PV cooling: the simulation step reordered so each COMSOL study sits beside the pipe layout it led to, with the report's case letters in the captions; one results figure for both pipe layouts (cell temperature and pumping power against water inlet velocity, one colour per bend count) and a chart of the cell temperature spread as panels are added in series, rebuilt from the report's appendix tables.
- Pipe Bending: a drawing of both pipe sections on the rig, and the rig with its parts named.
- Click any figure to see it larger.
- Autonomous Overnight Builds, a project of its own in Personal projects, now at 23 builds. The site now has 27 projects in 5 groups.
- Engineering background: topographic stress lines, different on every page, kept clear of text and pictures.

### Changed
- Project figures sit under the process step they belong to; single figures in neighbouring steps sit side by side; covers and figures show whole instead of cropped; captions are centred.
- Axle cover shows the three axle types side by side, with close-ups of the hub, the dropper bracket and the tube end in place of the repeated single axles; Mug cover shows the four models, with more views below.
- Render backgrounds redone for the axles and the Arduino enclosure.
- One see-through header on every page, with a red dot before the current page.
- Contact uses the same page style and header as the rest of the site; its clock and heading are in the same red.
- Red buttons glow on hover and keyboard focus; outlined buttons turn red; form fields draw a red line on focus.
- Previous and next project buttons move the way they point on hover.
- Timeline: both mechanical design engineer roles first.
- Footer links and the LinkedIn link have 44 px tap targets.

### Fixed
- The large display words no longer lose their last letter on tablets and phones.
- On phones, the header no longer runs past the screen edge on About and Contact.
- The PID cover chart shows its full time axis.

## 1.2.1 (2026-11-24)

### Fixed
- AI and Automation page: the charts, the project details row and the "And 12 more" line now end at the same right edge.

## 1.2.0 (2026-11-24)

### Added
- AI and Automation page: how the vault and the AI workflow work, with the main workflow chart, the vault in numbers, a chart of how information moves inside it, the rules that keep it reliable, the skills in 3 groups, a multi-agent chart, the overnight build program and how the vault was built.
- New group, Personal projects, with 2 pages: AI and Automation (with a workflow diagram centred on the vault, showing the AI agents reading facts from it and writing decisions, logs and new notes back, and a paragraph about the vault) and RISE Career and Learning Network (with a link to its landing page). The site now has 26 projects in 5 groups.

### Changed
- Project counts, group list and previous and next links follow the new order.

## 1.1.0 (2026-11-23)

### Added
- 4 new projects: Modular Trailer Axle System, Dual-Phone Camera Rig, Multi-Color Embossed Text Tower and Compression Test Data Analysis. The site now has 24 projects in 4 groups.
- Client reviews section on every project page that has reviews, newest first, each labelled with country and month.
- Home page client reviews: 8 reviews, one per project, with "Read more" for long reviews.

- About page Tools section: 15 core tools in 6 groups, each with how often it is used (Daily, Regular, Project use) and a key, plus a secondary "Also used" line.
- About page intro laid out as three chapters (Background, How I work, Outside work) with the key points of each shown at a glance.

### Changed
- Project order updated to the new locked list; previous and next links follow it.
- Client reviews are shown exactly as the clients wrote them.
- Home statement now ends "One engineer, from first concept to a part ready to make."
- Clients note now reads "Clients on 4 continents".
- Handheld Food Dispenser client label: "Client in Saudi Arabia".
- Home statement laid out as an oversized lead line, a process line and a sign-off. The process line marks research and simulation as steps used when the project needs them (simulation is also a project of its own) and shows the loop from refinement back to prototyping.
- Home page lists the main tools next to the areas of expertise: SolidWorks, Fusion 360, KeyShot, Ansys.
- Button arrows are now sharp vector icons instead of font characters.
- About page Focus lists the full range of work, one area per line: CAD Modeling & Rendering, Design for Manufacturing (DFM), Additive Manufacturing & 3D Printed Prototypes, Mechanisms & Reverse Engineering, Structural Analysis (FEA), Thermal & Fluid Systems, Control & Energy Systems.

### Fixed
- The home stats always read "190+ PROJECTS": the count no longer depends on the globe animation, never starts from 0 and always ends at 190.
- A missing first letter in one client review ("Outstanding Experience!").

### Removed
- Email link in the footer. Email stays on the Contact page.

## 1.0.0 (2026-11-23)

### Added
- First public release: home page with an interactive client globe, About page with timeline, experience and recognition, Contact page with a form, and 20 project pages including 6 case studies.
