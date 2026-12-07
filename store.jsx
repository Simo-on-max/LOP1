import { createContext, useContext, useEffect, useReducer } from 'react';
import { EMPTY_CARD, SAMPLE_CARD, CHECKPOINTS, firstName } from './data';
import { generatePlan } from './plan';

const STORAGE_KEY = 'lop-demo-v2';
const clone = (v) => JSON.parse(JSON.stringify(v));
const uid = () => Math.random().toString(36).slice(2, 10);

export function initialState() {
  return {
    view: 'manager',
    page: 'overview',
    day: 1,
    showTheory: false,
    visited: [],
    roleCard: clone(EMPTY_CARD),
    planGenerated: false,
    planStale: false,
    tasks: [],
    checkins: Object.fromEntries(CHECKPOINTS.map((c) => [c, { manager: null, employee: null }])),
    resolutions: {},
    questions: [],
    questionDraft: '',
    teamFocus: null,
    toast: null,
  };
}

function load() {
  try {
    const saved = JSON.parse(localStorage.getItem(STORAGE_KEY));
    if (saved && typeof saved === 'object') return { ...initialState(), ...saved, toast: null };
  } catch {
    /* ignore broken storage */
  }
  return initialState();
}

function toast(state, text) {
  return { ...state, toast: { id: uid(), text } };
}

function reducer(state, action) {
  switch (action.type) {
    case 'setView':
      return { ...state, view: action.view };
    case 'setPage':
      return {
        ...state,
        page: action.page,
        visited: (state.visited || []).includes(action.page) ? state.visited : [...(state.visited || []), action.page],
      };
    case 'setDay':
      return toast({ ...state, day: action.day }, `Moved to day ${action.day}`);
    case 'toggleTheory':
      return { ...state, showTheory: !state.showTheory };

    case 'updateCard':
      return {
        ...state,
        roleCard: { ...state.roleCard, ...action.patch },
        planStale: state.planGenerated ? true : state.planStale,
      };
    case 'fillSample':
      return toast(
        { ...state, roleCard: clone(SAMPLE_CARD), planStale: state.planGenerated, page: 'role' },
        'Example role filled in',
      );
    case 'generatePlan':
      return toast(
        {
          ...state,
          // Keep tasks and deliverables the manager added by hand.
          tasks: [...generatePlan(state.roleCard), ...state.tasks.filter((t) => t.custom)],
          planGenerated: true,
          planStale: false,
          page: 'path',
        },
        'Plan generated from the Role Card',
      );

    case 'toggleTask':
      return {
        ...state,
        tasks: state.tasks.map((t) => (t.id === action.id ? { ...t, done: !t.done } : t)),
      };
    case 'addTask': {
      const task = { id: `c${uid()}`, done: false, custom: true, source: 'Added by manager', ...action.task };
      return toast({ ...state, tasks: [...state.tasks, task] }, task.kind === 'deliverable' ? 'Deliverable added' : 'Task added');
    }
    case 'updateTask':
      return toast(
        { ...state, tasks: state.tasks.map((t) => (t.id === action.id ? { ...t, ...action.patch } : t)) },
        'Changes saved',
      );
    case 'deleteTask':
      return toast({ ...state, tasks: state.tasks.filter((t) => t.id !== action.id) }, 'Removed from the plan');
    case 'completeStage':
      return toast(
        { ...state, tasks: state.tasks.map((t) => (t.stage === action.stage ? { ...t, done: true } : t)) },
        'All tasks in this stage marked as done',
      );

    case 'submitCheckin': {
      const cp = action.checkpoint;
      const checkins = {
        ...state.checkins,
        [cp]: { ...state.checkins[cp], [action.who]: { answers: action.answers, day: state.day } },
      };
      return toast({ ...state, checkins }, `Day ${cp} check-in submitted`);
    }
    case 'resolveGap':
      return toast(
        {
          ...state,
          resolutions: {
            ...state.resolutions,
            [action.key]: { note: action.note, resolved: true, day: state.day },
          },
        },
        'Gap marked as resolved',
      );
    case 'reopenGap': {
      const resolutions = { ...state.resolutions };
      delete resolutions[action.key];
      return { ...state, resolutions };
    }

    case 'askQuestion':
      return toast(
        {
          ...state,
          questions: [
            { id: uid(), text: action.text, anonymous: action.anonymous, day: state.day, answer: null },
            ...state.questions,
          ],
        },
        'Question sent',
      );
    case 'answerQuestion':
      return toast(
        {
          ...state,
          questions: state.questions.map((q) =>
            q.id === action.id ? { ...q, answer: action.answer, answeredDay: state.day } : q,
          ),
        },
        'Answer sent',
      );

    case 'draftQuestion':
      return { ...state, questionDraft: action.text, page: 'questions' };
    case 'clearDraft':
      return { ...state, questionDraft: '' };
    case 'focusTeam':
      return { ...state, teamFocus: action.id, page: 'team' };

    case 'reset':
      return toast(initialState(), 'Demo reset');
    case 'clearToast':
      return { ...state, toast: null };
    default:
      return state;
  }
}

const StoreContext = createContext(null);

export function StoreProvider({ children }) {
  const [state, dispatch] = useReducer(reducer, undefined, load);

  useEffect(() => {
    const { toast: _t, ...persist } = state;
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(persist));
    } catch {
      /* storage can be unavailable (private mode, sandboxed viewers); the demo still works for this visit */
    }
  }, [state]);

  return <StoreContext.Provider value={{ state, dispatch }}>{children}</StoreContext.Provider>;
}

export function useStore() {
  return useContext(StoreContext);
}

// Derived values used across screens.
export function gapKey(checkpoint, statementId) {
  return `${checkpoint}:${statementId}`;
}

export function computeGaps(state) {
  const gaps = [];
  for (const cp of [30, 60, 90]) {
    const { manager, employee } = state.checkins[cp];
    if (!manager || !employee) continue;
    for (const [sid, m] of Object.entries(manager.answers)) {
      const e = employee.answers[sid];
      if (Math.abs(m - e) >= 2) {
        const key = gapKey(cp, sid);
        gaps.push({ key, checkpoint: cp, statementId: sid, manager: m, employee: e, resolution: state.resolutions[key] });
      }
    }
  }
  return gaps;
}

export function usePeople() {
  const { state } = useStore();
  const c = state.roleCard;
  return {
    employee: c.employeeName.trim() || 'New hire',
    employeeFirst: firstName(c.employeeName, 'the new hire'),
    manager: c.reportsToName.trim() || 'Manager',
    managerFirst: firstName(c.reportsToName, 'the manager'),
  };
}

