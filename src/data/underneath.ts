// Data for the Underneath figures and animations. Every step restates a sentence in the
// matching case study; `honesty` is printed with the figure and says what it does not claim.
// Inline markup: `code` only.

export interface Step { k: string; d: string }
export interface StepFigure { title: string; honesty: string; steps: Step[]; branch?: Step }

const transitionSteps: Step[] = [
  { k: 'Request', d: 'Authenticated with JWT and OTP verification.' },
  { k: 'Permissions', d: 'Role-based permission classes composed per endpoint, plus object ownership checks.' },
  { k: 'Row lock', d: 'The rows being changed are locked with `select_for_update`.' },
  { k: 'Transition', d: "Checked against the acting user's role and the record's current state." },
  { k: 'Commit + history', d: 'The new state is saved with a change-history entry: who made it and what it replaced.' },
];
const nonBlocking: Step = { k: 'Non-blocking work', d: "Anything that doesn't need to block the request goes through Cloud Tasks." };

export const figures: Record<string, StepFigure> = {
  transition: {
    title: 'One approval step, checked on the server',
    honesty: 'Conceptual. Each check is stated in this case study; the order drawn is illustrative, not a call trace. No internal stage or role names.',
    steps: transitionSteps,
    branch: nonBlocking,
  },
  writes: {
    title: 'How Stash saves a change',
    honesty: 'Drawn from "Writing only what changed". Conceptual; not a code diagram.',
    steps: [
      { k: 'State change', d: 'A single reducer store holds state; money rules are pure domain functions.' },
      { k: 'Diff', d: 'The new state is compared with the last saved baseline.' },
      { k: 'Changed rows only', d: 'Only rows that changed are written.' },
      { k: 'Serialised chain', d: 'All writes go through one serialised write chain into SQLite.' },
      { k: 'Baseline moves', d: 'Only a successful write becomes the new baseline.' },
    ],
    branch: { k: 'If a write fails', d: 'It never becomes the baseline, so it is retried on the next save instead of being silently forgotten.' },
  },
  'recomp-flow': {
    title: 'How Recomp saves a change',
    honesty: "Conceptual; drawn from 'One write path'. Not a code diagram.",
    steps: [
      { k: 'Queue', d: 'Every write goes through `getWriteQueue(db).run(...)`, which runs writes one at a time.' },
      { k: 'Transaction', d: 'Each write runs in a `BEGIN IMMEDIATE` transaction on a dedicated write connection.' },
      { k: 'Revision', d: 'The same transaction bumps `data_revision`.' },
      { k: 'Reload', d: 'Screens see the new revision and reload.' },
    ],
    branch: { k: 'If it fails', d: 'The transaction rolls back and the next write in the queue still runs.' },
  },
  'sleep-flow': {
    title: 'How Sleep Companion saves a change',
    honesty: "Conceptual; drawn from 'One write path', 'Time zones and daylight saving' and 'Rewards as reconciliation'. Not a code diagram.",
    steps: [
      { k: 'Queue the write', d: 'Every write goes through `getWriteQueue(db)`.' },
      { k: 'Open a transaction', d: 'The task runs inside `BEGIN IMMEDIATE … COMMIT` on a separate write connection.' },
      { k: 'Store the entry', d: 'The entry keeps UTC instants, its time zone, its offsets and its local wake date.' },
      { k: 'Reconcile rewards', d: '`reconcileRewards` recomputes the full list of awards and compares it with the ledger inside the same write transaction.' },
      { k: 'Commit', d: 'The queue increments `data_revision` before committing.' },
    ],
    branch: { k: 'If it fails', d: 'The queue rolls back on any error, so the entry, the rewards and the revision change together or not at all.' },
  },
};

/* ---------- the hero band: one click, three scenarios ---------- */
export type StepResult = 'ok' | 'fail' | 'stop' | 'retry' | 'park' | 'branch';
export interface Scenario {
  key: 'ok' | 'denied' | 'retry';
  label: string;
  final: string;
  /** Step at which the record's new state is committed (99 = never). */
  commit: number;
  steps: (Step & { r: StepResult })[];
  /** What the person sees after each step. `<b>` allowed. */
  status: string[];
  honesty: string;
}

export const scenarios: Scenario[] = [
  {
    key: 'ok', label: 'Happy path', final: 'S2', commit: 5,
    steps: [...transitionSteps.map((s) => ({ ...s, r: 'ok' as const })), { ...nonBlocking, r: 'branch' }],
    status: ['Sending…', 'Checking who you are…', 'Checking what you may do…', 'Holding the record…', '<b>Approved.</b> Saved with who and when.', '<b>Approved.</b> Anything slow carries on in the background.'],
    honesty: 'Illustrative. The checks restate the Scholarship Platform case study ("One approval step, checked on the server"); the order is drawn for clarity, not taken from a call trace. Generic states S1 → S2; no internal stage or role names.',
  },
  {
    key: 'denied', label: 'Not allowed', final: 'S1', commit: 99,
    steps: [
      { ...transitionSteps[0], r: 'ok' }, { ...transitionSteps[1], r: 'ok' }, { ...transitionSteps[2], r: 'ok' },
      { k: 'Transition', d: "Checked against the acting user's role and the record's current state, and not allowed from here.", r: 'fail' },
      { k: 'Nothing saved', d: 'The move is refused: the record keeps its state and no change is written.', r: 'stop' },
    ],
    status: ['Sending…', 'Checking who you are…', 'Checking what you may do…', "Checking the record's state…", "<b>Can't approve.</b> This record isn't at that stage."],
    honesty: 'Illustrative failure. It shows what "every transition is checked on the server against the acting user\'s role and the record\'s current state" means when a move isn\'t allowed. Generic states.',
  },
  {
    key: 'retry', label: 'Background failure', final: 'S2', commit: 5,
    steps: [
      ...transitionSteps.map((s) => ({ ...s, r: 'ok' as const })),
      { k: 'Background work', d: 'The slow part fails, but the approval is already saved.', r: 'fail' },
      { k: 'Retry, backing off', d: 'It is tried again later, with growing gaps between attempts.', r: 'retry' },
      { k: 'Dead letter', d: 'Work that keeps failing is parked for alerting and replay.', r: 'park' },
    ],
    status: ['Sending…', 'Checking who you are…', 'Checking what you may do…', 'Holding the record…', '<b>Approved.</b> Saved with who and when.', '<b>Approved.</b> Nothing for you to do.', '<b>Approved.</b> Nothing for you to do.', '<b>Approved.</b> You were never kept waiting.'],
    honesty: "Illustrative failure. The retry and dead-letter path is the general write pattern from this site's earlier hero figure; it is not a stated configuration of the scholarship system.",
  },
];

/* ---------- two people, one record ---------- */
export const race = {
  a: ['Sending…', 'Holding the record', '<b>Approved.</b> Saved with history.', '<b>Approved.</b>', '<b>Approved.</b>'],
  b: ['Sending…', 'Waiting for the record', 'Waiting for the record', "Checking against the record's state now…", "Sees <b>S2</b>: A's approval is already there."],
  state: ['S1', 'S1', 'S2', 'S2', 'S2'],
  lock: ['free', 'held by A', 'held by A', 'held by B', 'free'],
  note: [
    'Both press Approve at the same instant.',
    "A's request locks the record's row (`select_for_update`). B's request has to wait.",
    "A's transition is checked and saved, with a history entry.",
    "The lock passes to B. B's request reads the record as it is now.",
    "B sees the result of A's approval instead of overwriting it.",
  ],
};

/** Escape text, then turn `code` into <code>. */
export function inlineCode(s: string): string {
  return s
    .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
    .replace(/`([^`]+)`/g, '<code>$1</code>');
}
