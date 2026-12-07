# LOP build log

How the LOP onboarding app was built with an AI assistant (Claude), from the first prompt to the published version. Built on 7 December 2026.

---

## 1. The first prompt

We started from our own concept text and asked the AI to work it out with us:

> FIRST90 is a personalized onboarding platform that helps new employees go from completing their first tasks with a manager's guidance to taking independent ownership of an area of work within 90 days. […] Role Card […] 30–60–90 Day Path […] Smart Feedback & Progress […] E3 theory is built into the app. Fayol's principles are reflected in the Role Card fields. Situational leadership is reflected in how the manager's role changes across the three stages. Psychological safety is supported by giving employees a way to raise questions and ask for help. […]
>
> *elaborate more on this work app.* (with the `/grill-me` command)

The AI first interviewed us in two rounds of questions. Our answers set the direction:

| Decision | Our answer |
|---|---|
| What it is | A demo |
| Output | A written spec first, then a working prototype |
| Tech | An app we can change later and upload to GitHub (Vite + React) |
| How the plan is made | Rule-based templates from the Role Card (no AI call inside the app) |
| Demo person | Maya Novak, Junior Marketing Specialist, reporting to Tomas Berg, Marketing Lead |
| Two users | One app with a Manager / Employee switch |
| Check-ins | The same 6 statements for both, rated 1–5; a gap of 2 or more is flagged |
| Extras | Team Map, "Ask a question" (anonymous option), gap resolution, locked OKR and Growth trackers |

Then we stopped the questions and asked: *"create a prompt that is working using the frontend-design. don't make it ugly and hard to read. make it professional and well done."* The AI wrote the build brief (`PROMPT.md`) and built the first version from it.

---

## 2. The three biggest changes

### Change 1: Redesign for clarity
**Why:** after the first version we told the AI *"there's too much information right now and it's not very optimized and it doesn't look very well."*

**What changed:**
- The crowded top bar (view switch, day switch, theory toggle, reset) was removed. Demo-only controls moved into a floating **Demo guide** that shows the next step of the demo with a button that does it.
- The sidebar got a clear **Viewing as Tomas / Maya** switch and grouped navigation (Plan, Learn, Talk, Coming later).
- The **Overview** went from five panels to two: "Who leads the work" and one "Up next" list.
- The **90-day plan** became collapsible: only the current stage is open.
- Theory notes are now **off by default** and switched on when presenting.

### Change 2: "How to do the job" guides
**Why:** we asked for a section that explains to the employee *how* to do the job and *who to ask*, for example how to cold call in sales.

**What changed:** a new page with step-by-step guides per skill, each with "Learn it from" (the right colleague and what to ask them), "What good looks like", "Common mistakes" and "Useful material". It covers Maya's marketing role and a **Sales (example)** role with cold calling, handling objections, qualifying leads, follow-up emails and the CRM. Buttons start a pre-filled question or jump to the colleague on the Team Map.

### Change 3: Managers add their own tasks and deliverables
**Why:** we asked that the manager can add more tasks and deliverables.

**What changed:** in each stage of the 90-day plan the manager can add a **task** or a **deliverable** with a due day (inside that stage), and edit or remove any item. Deliverables show "Due by day …" to the employee, appear first in "Up next", and turn red when late. Items the manager added survive when the plan is regenerated from the Role Card.

*Smaller changes:* the name changed from FIRST90 to **LOP**; the app was committed to Git and prepared for GitHub; it was published as a Claude artifact.

---

## 3. What the AI got wrong, and how we fixed it

| What went wrong | How it was found | Fix |
|---|---|---|
| The first version showed too much at once and looked busy. | Our own review of the app. | The redesign in change 1. |
| The "Day 1" marker on the chart covered the "Tomas leads" label. | AI screenshot check. | Marker label moved above the chart. |
| Grammar error in the manager view: "**You is** available for guidance". | AI screenshot check. | Separate wording for "you" and for a name. |
| On the Team Map, the bottom colleague (Sara Kim) was cut off. | AI screenshot check. | Map given more room at the bottom. |
| Manager and employee markers in the check-in comparison were two similar blues. | AI screenshot check. | Employee marker made green, matching "Maya owns" on the chart. |
| A stray focus line appeared under page titles. | AI screenshot check. | Focus outline removed for titles that get focus automatically. |
| The pre-filled question from the job guides read awkwardly ("I'd like to ask about to listen in…"). | AI test in the browser. | Rewrote the question template. |
| The **edit form for tasks was broken**: its fields were invisible, because the styles for task rows also applied to the form. | AI test in the browser. | Form taken out of the task-row styling. |
| Confirmation pop-ups ("Are you sure?") **don't work inside a Claude artifact**, so Reset, Regenerate and Remove would have done nothing there. | Found before publishing, from the artifact rules. | Replaced with a two-click confirm: the button turns red and asks for a second click. |
| During testing the AI clicked the wrong control once (it switched the theory notes off) because it misread screenshot coordinates. | Next screenshot. | Switched back; later tests used element references instead of coordinates. |
| The saved build prompt (`PROMPT.md`) still described the first version. | When we asked for the prompt. | Prompt rewritten to match the current app. |
| **Pushing to GitHub failed**: no GitHub tool or login on the Mac, and the AI is not allowed to type passwords or tokens. | `git push` asked for a username. | We sign in ourselves; as a backup the AI made a clean **LOP upload** folder for drag-and-drop upload on github.com. |
| The AI did not define **E3 theory** inside the app, because our text didn't explain it. | Our review. | Kept honest: E3 is shown through the app's structure (see below), not as a definition the AI might get wrong. |

We also asked the AI not to leak sensitive data. Before every commit it scanned the files for API keys, tokens, passwords and personal emails (none found), excluded `node_modules`, `dist` and local settings, and used GitHub's private "noreply" address instead of a personal email.

---

## 4. The course model inside the app, and where the user sees it

Theory notes appear as small chips on the features they explain. They are **off by default**; switch them on in **Demo guide → Show the theory behind each feature**. Click a chip to read a one-sentence explanation.

### Fayol's principles of management
| Principle | Where in the app | Who sees it |
|---|---|---|
| Division of work | **Role Card → Responsibilities** | Manager writes, employee reads |
| Unity of command | **Role Card → Reports to** (one manager) | Both |
| Authority and responsibility | **Role Card → Decision rights**: "Can decide alone" vs "Needs approval" | Both |
| The gangplank (direct contact between colleagues) | **Role Card → Works with**, and "Learn it from" in **How to do the job** | Both |
| Unity of direction | **Role Card → Success measures** | Both |
| Esprit de corps | **Team Map**: who is who and what to ask them | Both |

Each Role Card field is also linked to one **check-in statement**, so Fayol's structure is what gets measured at day 30, 60 and 90.

### Situational leadership (Hersey & Blanchard)
| Stage | Manager style | Where in the app |
|---|---|---|
| Learn (days 1–30) | Directing | **Overview → "Who leads the work"** chart; **90-day plan** stage headers ("Tomas is directing"); tasks marked *Observe* |
| Contribute (days 31–60) | Coaching | Same places; tasks marked *Do, with review* |
| Own (days 61–90) | Delegating | Same places; tasks marked *Own* |

The **handover chart** on the Overview is the main picture of this model: the manager-led area shrinks and the employee-owned area grows across the 90 days, with a marker on today.

### Psychological safety (Edmondson)
- **Ask a question** (employee): questions can be sent **without your name**; the manager answers in **Questions**.
- Check-in statement: *"I feel safe asking questions and admitting mistakes."*
- **How to do the job** guides end each skill with who to ask, so asking is the expected route.

### E3 theory
Shown through the app's structure rather than as a label:
- The whole **Learn → Contribute → Own** path on the **Overview** and in the **90-day plan**.
- The **two-sided check-ins**: manager and employee rate the same statements, and the app flags where they differ (**Check-ins → How you each see it** and the **1:1 agenda**).

---

## Where to find things

| What | Where |
|---|---|
| The app (local) | `npm install`, then `npm run dev` (see `README.md`) |
| The app (online) | Claude artifact "LOP" (private to the owner until shared) |
| The build prompt | `PROMPT.md` |
| The code | `src/` (`views/` holds one file per screen; `playbook.js` holds the job guides) |
