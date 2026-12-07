# LOP: build prompt

Use this prompt (with the `frontend-design` skill) to rebuild or extend the LOP demo app.

---

## Product

LOP is a personalized onboarding platform. It takes a new employee from doing their first tasks with a manager's guidance to independently owning an area of work within 90 days.

Theory built into the product:

| Theory | Where it shows up |
|---|---|
| Fayol's principles | Role Card fields: division of work (responsibilities), unity of command (reports to), authority and responsibility (decision rights), the gangplank (works with), unity of direction (success measures); esprit de corps (Team Map) |
| Situational leadership (Hersey & Blanchard) | The manager's role changes per stage: Learn = Directing, Contribute = Coaching, Own = Delegating |
| Psychological safety (Edmondson) | "Ask a question" with an anonymous option, and a check-in statement on feeling safe to ask |
| E3 theory | The whole Learn, Contribute, Own path and the check-ins that compare both perspectives |

## The demo scenario (must work end to end)

1. **Manager (Tomas Berg)** opens the app (empty state) and clicks **Use example role**. The Role Card fills in for *Maya Novak, Junior Marketing Specialist*, who reports to *Tomas Berg, Marketing Lead*.
2. Manager clicks **Generate 90-day plan**. Tasks are generated with rule-based templates from the Role Card:
   - each responsibility becomes three tasks: *Observe* (Learn), *Do, with review* (Contribute), *Own* (Own)
   - collaborators become "Meet" tasks in Learn
   - decision rights become a review task in Learn, a first independent decision and an approval proposal in Contribute
   - success measures become an agreement task in Learn and a results review in Own
3. The manager can **add, edit and remove tasks and deliverables** in any stage. A deliverable has a **due day** inside its stage. Hand-added items are kept when the plan is regenerated.
4. A **simulated day** (1 / 30 / 60 / 90) moves time forward and unlocks stages and check-ins.
5. At day 30, both people answer the **same 6 statements** on a 1–5 scale. Each statement is tied to one Role Card field. Answers stay hidden until both are in. A difference of **2 or more points is flagged**.
   - Sample answers produce the key gap: Tomas rates "knows which decisions need approval" as 5, Maya rates it 2.
6. The flagged gap becomes a **1:1 agenda** item showing what the Role Card says. The manager writes what they agreed (for example "Boosting posts under €500 a month is your call") and marks it resolved.
7. **How to do the job**: step-by-step guides for the role's everyday skills (content calendar, LinkedIn posts, paid campaigns, design briefs, weekly report, asking for approval), each with *who to learn it from*, what good looks like, common mistakes and useful material. A second role, **Sales (example)**, covers cold calling, objections, qualifying leads, follow-up emails and the CRM.
8. **Team Map** shows six sample colleagues around Maya (manager, onboarding buddy, collaborators, wider team) with a search on "Ask me about" topics.
9. **Questions**: the employee sends a question (anonymously if they choose); it appears in the manager's inbox to be answered. Guides can start a question pre-filled.
10. **OKR Tracker** and **Growth Tracker** appear under "Coming later" as locked pages.

## Interface

- **Sidebar**: logo; "Viewing as" switch with Tomas (manager) and Maya (new hire); navigation grouped as Plan (Overview, Role Card, 90-day path), Learn (How to do the job, Team Map), Talk (Check-ins, Questions); "Coming later" with the locked pages. On phones it collapses behind a Menu button.
- **Demo guide**: a dark floating card in the bottom-right corner that shows the next demo step with a button that does it (7 steps: Role Card, plan, day 30, Tomas's check-in, Maya's check-in, resolve the gap, open the guides). Expanding it shows all steps plus the demo-only controls: simulated day, theory toggle, Start over. The product screens hold no demo controls.
- **Overview**: two blocks only. "Who leads the work" (the handover chart, with progress per stage in its legend) and "Up next" (one list: open gaps, open check-in, questions, due deliverables, then current-stage tasks).
- **90-day path**: collapsible stages; only the current one is open. Each stage header shows a progress ring, the manager's style and "x of y done".
- Theory chips (for example "Fayol: unity of command") are **off by default** and switched on from the Demo guide.
- All state persists in `localStorage`; Start over returns to the empty start.

## Visual direction

- English UI, professional, calm and easy to read. Light theme. Show less at once: one main job per screen.
- One colour per stage: Learn blue `#2D5BA3`, Contribute amber `#A86C12`, Own green `#2F7A55`. Flag red `#B8382E`.
- Base: cool stone background `#F2F3EF`, white surfaces, ink `#172033`, muted text `#5B6475`.
- Type: Bricolage Grotesque for headings, Hanken Grotesk for body.
- The one memorable element: the **handover chart**, a 90-day area chart where the manager-led share shrinks and the employee-owned share grows, with a marker on the current day.
- Sentence case everywhere, no all-caps labels, plain verbs on buttons, the same button name everywhere, visible keyboard focus, respects reduced motion, works on phones.

## Tech

- Vite + React, plain JavaScript, plain CSS. No backend.
- Structure: `src/data.js` (sample data, stages, statements, theory), `src/playbook.js` (job guides), `src/plan.js` (generator), `src/store.jsx` (state + localStorage), `src/components/*` (Demo guide, handover chart, shared UI), `src/views/*` (one file per screen).
- No API keys or secrets anywhere; everything runs in the browser.
