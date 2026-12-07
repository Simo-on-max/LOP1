# LOP

A personalized onboarding platform that takes a new employee from first tasks with a manager's guidance to independently owning an area of work within 90 days.

This repository is a working demo: one scenario runs end to end in the browser, with no backend.

## The demo scenario

1. **Manager view, Overview.** Click **Fill sample data**. The Role Card fills in for *Maya Novak, Junior Marketing Specialist*, who reports to *Tomas Berg*.
2. **Role Card.** Click **Generate 90-day plan**. Every responsibility becomes an *Observe* (Learn), a *Do, with review* (Contribute) and an *Own* task.
3. **90-day path.** Tick a few tasks, or use **Mark all as done (demo)**.
4. **Header: Day 30.** The Contribute stage and the day 30 check-in open.
5. **Check-ins.** Click **Use sample answers (demo)** and **Submit check-in**. Switch **View as** to *Employee* and do the same.
6. The comparison flags **decision rights**: Tomas rated it 5, Maya rated it 2. Switch back to *Manager*, click **Use example note** and **Mark as resolved**.
7. **Team Map.** Search for "budget" to find who to ask.
8. **How to do the job.** Step-by-step guides for the role's everyday skills, with who to learn each one from. Includes a Sales example with cold calling.
9. **Ask a question** (employee) sends a question to the **Questions inbox** (manager), anonymously if chosen.

**Reset demo** in the header returns everything to the empty start. All data lives in the browser's `localStorage`.

## Theory in the product

Turn on **Show theory** to see small chips on the features they explain.

| Theory | Feature |
|---|---|
| Fayol: division of work, unity of command, authority and responsibility, the gangplank, unity of direction | Role Card fields |
| Fayol: esprit de corps | Team Map |
| Situational leadership | Manager style per stage: directing, coaching, delegating (the handover chart) |
| Psychological safety | Ask a question, anonymous option, the check-in statement on feeling safe |

## Run it locally

Needs Node.js 18 or newer.

```bash
npm install
```

```bash
npm run dev
```

Then open the address it prints (usually http://localhost:5173).

## Publish on GitHub Pages (optional)

The repository is private. GitHub Pages for a private repository needs a paid GitHub plan (Pro, Team or Enterprise).

1. On GitHub: **Settings → Pages → Build and deployment → Source: GitHub Actions**.
2. **Actions → Deploy to GitHub Pages → Run workflow** builds and publishes the app.

## Project structure

```
src/
  playbook.js        job guides per role: steps, experts, good practice
  data.js            sample data, stages, check-in statements, theory notes
  plan.js            rule-based 30-60-90 plan generator
  store.jsx          app state, actions and localStorage
  App.jsx            header, sidebar, page switching
  components/
    ui.jsx           theory chip, segmented control, list editors, toast
    HandoverBand.jsx the 90-day "who leads the work" chart
  views/             one file per screen
  styles.css         design tokens and all styles
PROMPT.md            the full build brief
```

## Changing the demo

- **Job guides (How to do the job):** edit or add roles in `src/playbook.js`.
- **Another role or person:** edit `SAMPLE_CARD` and `TEAM` in `src/data.js`.
- **Check-in statements or the gap threshold:** `STATEMENTS` and `GAP_THRESHOLD` in `src/data.js`.
- **How the plan is generated:** `src/plan.js`.
- **Colours and fonts:** the variables at the top of `src/styles.css`.
