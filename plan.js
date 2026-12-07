// Rule-based plan generator: turns a Role Card into a 30-60-90 task list.
// A full version could swap this for an LLM; the template keeps the demo predictable.
import { firstName } from './data';

let seq = 0;
const id = () => `t${Date.now().toString(36)}${(seq++).toString(36)}`;

const clean = (list) => list.map((s) => (typeof s === 'string' ? s.trim() : s)).filter(Boolean);

export function generatePlan(card) {
  const manager = firstName(card.reportsToName, 'your manager');
  const responsibilities = clean(card.responsibilities);
  const collaborators = card.collaborators.filter((c) => c.name.trim());
  const decideAlone = clean(card.decideAlone);
  const needsApproval = clean(card.needsApproval);
  const measures = clean(card.successMeasures);

  const tasks = [];
  const add = (stage, title, detail, mode, source) =>
    tasks.push({ id: id(), stage, title, detail, mode, source, done: false });

  // Learn: Directing. The manager shows, the employee observes and asks.
  add('learn', `Go through your Role Card with ${manager}`, 'Agree on what the role is for and correct anything that’s unclear.', 'Meet', 'Role Card');
  responsibilities.forEach((r) =>
    add('learn', r, `Watch ${manager} do this once and write down what you’d do differently.`, 'Observe', 'Responsibilities'),
  );
  collaborators.forEach((c) => add('learn', `Meet ${c.name}`, c.reason, 'Meet', 'Works with'));
  if (decideAlone.length || needsApproval.length) {
    add('learn', `Walk through decision rights with ${manager}`, 'Which decisions are yours, which need approval, and how to ask for it.', 'Meet', 'Decision rights');
  }
  if (measures.length) {
    add('learn', 'Agree how success is measured', measures.join('; ') + '.', 'Meet', 'Success measures');
  }

  // Contribute: Coaching. The employee does real work, the manager reviews.
  responsibilities.forEach((r) =>
    add('contribute', r, `You do the work; ${manager} reviews it before it goes out.`, 'Do, with review', 'Responsibilities'),
  );
  if (decideAlone.length) {
    add('contribute', 'Make your first decision on your own', decideAlone[0] + '.', 'Decide', 'Decision rights');
  }
  if (needsApproval.length) {
    add('contribute', 'Bring a proposal that needs approval', `${needsApproval[0]}: prepare the case and ask ${manager}.`, 'Propose', 'Decision rights');
  }

  // Own: Delegating. The employee runs the area and reports outcomes.
  responsibilities.forEach((r) =>
    add('own', r, `You run this end to end and report results in your 1:1 with ${manager}.`, 'Own', 'Responsibilities'),
  );
  if (measures.length) {
    add('own', 'Present your 90-day results', `Show where you stand on: ${measures.join('; ')}.`, 'Present', 'Success measures');
  }
  add('own', 'Agree your area for the next quarter', `Confirm with ${manager} what you now own and what comes next.`, 'Meet', 'Role Card');

  return tasks;
}
