import { useEffect, useState } from 'react';
import { useStore, usePeople } from '../store';
import { Theory } from '../components/ui';

const EXAMPLES = [
  'Can I boost a post for €200 without asking first?',
  'Which reporting template should I use for Monday?',
  'I scheduled a post with a typo. What should I do?',
];

export default function Questions() {
  const { state } = useStore();
  return state.view === 'manager' ? <Inbox /> : <Ask />;
}

function Ask() {
  const { state, dispatch } = useStore();
  const people = usePeople();
  const [text, setText] = useState(state.questionDraft || '');
  const [anonymous, setAnonymous] = useState(false);

  // A question started from "How to do the job" arrives as a draft; keep it once.
  useEffect(() => {
    if (state.questionDraft) dispatch({ type: 'clearDraft' });
  }, [state.questionDraft, dispatch]);

  return (
    <div className="page">
      <header className="page-head">
        <h1 tabIndex={-1}>Ask a question</h1>
        <p className="lede">No question is too small in your first 90 days. {people.managerFirst} answers here.</p>
        <Theory id="psychSafety" />
      </header>

      <form
        className="panel ask"
        onSubmit={(e) => {
          e.preventDefault();
          if (!text.trim()) return;
          dispatch({ type: 'askQuestion', text: text.trim(), anonymous });
          setText('');
          setAnonymous(false);
        }}
      >
        <label className="lbl">
          Your question
          <textarea className="input" rows={3} value={text} onChange={(e) => setText(e.target.value)} placeholder="What are you unsure about?" />
        </label>
        <div className="examples">
          <span className="muted">Examples:</span>
          {EXAMPLES.map((ex) => (
            <button key={ex} type="button" className="topic" onClick={() => setText(ex)}>
              {ex}
            </button>
          ))}
        </div>
        <div className="ask-foot">
          <label className="check">
            <input type="checkbox" checked={anonymous} onChange={(e) => setAnonymous(e.target.checked)} />
            Send without my name
          </label>
          <button type="submit" className="btn-primary" disabled={!text.trim()}>
            Send question
          </button>
        </div>
        {anonymous && (
          <p className="muted small">
            {people.managerFirst} sees the question but not who asked. In a larger team, anonymous questions are pooled so
            they can’t be traced back.
          </p>
        )}
      </form>

      <QuestionList questions={state.questions} people={people} mine />
    </div>
  );
}

function Inbox() {
  const { state } = useStore();
  const people = usePeople();
  const open = state.questions.filter((q) => !q.answer).length;
  return (
    <div className="page">
      <header className="page-head">
        <h1 tabIndex={-1}>Questions inbox</h1>
        <p className="lede">
          {open === 0 ? 'No open questions.' : `${open} ${open === 1 ? 'question needs' : 'questions need'} an answer.`} Quick,
          kind answers make it safe to keep asking.
        </p>
        <Theory id="psychSafety" />
      </header>
      {state.questions.length === 0 ? (
        <section className="panel">
          <p>
            Questions from {people.employeeFirst} appear here. For the demo: switch to the employee view and send one from
            Ask a question.
          </p>
        </section>
      ) : (
        <QuestionList questions={state.questions} people={people} />
      )}
    </div>
  );
}

function QuestionList({ questions, people, mine }) {
  if (!questions.length) return null;
  return (
    <section className="questions">
      <h2>{mine ? 'Your questions' : 'All questions'}</h2>
      <ul className="q-list">
        {questions.map((q) => (
          <QuestionItem key={q.id} q={q} people={people} mine={mine} />
        ))}
      </ul>
    </section>
  );
}

function QuestionItem({ q, people, mine }) {
  const { dispatch } = useStore();
  const [answer, setAnswer] = useState('');
  const from = mine ? (q.anonymous ? 'You, sent without your name' : 'You') : q.anonymous ? 'Anonymous' : people.employee;
  return (
    <li className={`q-item ${q.answer ? 'is-answered' : 'is-open'}`}>
      <div className="q-meta">
        <span>{from}</span>
        <span className="muted">Day {q.day}</span>
        <span className={`q-state ${q.answer ? 'is-answered' : ''}`}>{q.answer ? 'Answered' : 'Waiting for an answer'}</span>
      </div>
      <p className="q-text">{q.text}</p>
      {q.answer ? (
        <div className="q-answer">
          <span className="resolution-by">{people.managerFirst}, day {q.answeredDay}</span>
          <p>{q.answer}</p>
        </div>
      ) : (
        !mine && (
          <form
            className="resolve-form"
            onSubmit={(e) => {
              e.preventDefault();
              if (answer.trim()) dispatch({ type: 'answerQuestion', id: q.id, answer: answer.trim() });
            }}
          >
            <label className="lbl">
              Your answer
              <textarea className="input" rows={2} value={answer} onChange={(e) => setAnswer(e.target.value)} placeholder="Answer in plain words." />
            </label>
            <div className="resolve-actions">
              <span />
              <button type="submit" className="btn-primary" disabled={!answer.trim()}>
                Send answer
              </button>
            </div>
          </form>
        )
      )}
    </li>
  );
}
