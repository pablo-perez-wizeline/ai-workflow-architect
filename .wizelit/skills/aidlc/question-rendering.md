# Question Rendering — Wizelit harness annex

This file defines how THIS harness renders the structured questions that
`.wizelit/aidlc-common/protocols/stage-protocol.md` section "Structured questions" requires.
The protocol and stage files are harness-neutral: they say *present a
structured question* and carry a fenced ` ```question ` spec block. This annex
is the one place that binds that contract to a concrete mechanism.

## Never echo the spec (non-negotiable)

A ` ```question ` fenced block is **INPUT to the `ask_user_question` tool, never
output to render**. The orchestrator MUST translate every ` ```question ` spec
into an actual `ask_user_question` tool call, and MUST NEVER echo, print, paste,
or "quote back" the fenced block, or any of its field lines (`prompt:`,
`header:`, `multiSelect:`, `options:`, `label:`, `description:`), into the chat
transcript. The user must never see the raw fence; they see only the IDE's or
CLI's own question prompt.

Echoing the fence as literal text is a **protocol violation**, not a stylistic
choice. It:

- produces a non-interactive wall of text the user cannot click or select;
- loses the built-in "Other" escape hatch that `ask_user_question` provides;
- is inconsistent with every correct rendering elsewhere in the same session.

If you find yourself about to write a triple-backtick `question` block into your
reply, STOP: that content belongs inside an `ask_user_question` tool call, not in
the message body.

This applies to **every** structured-question site, including but not limited to:

- approval gates (every stage completion);
- the questions interaction-mode choice (Guide me / I'll edit the file / Chat),
  when `directive.answer_mode.ask` is true (otherwise print its one-line
  `notice` and use `answer_mode.mode`; stage-protocol.md §3 Step 2);
- the ladder prompt (autonomy mode after the walking skeleton);
- halt-and-ask on Bolt failure (Retry / Skip / Abort);
- consolidated-summary confirmation before artifact generation;
- the §13 learnings gate (keep / heading / promote-to-team).

(Literal ` ```question ` fences legitimately remain in framework documentation
like THIS file and the stage-protocol because they are authoring specs, not chat
output. In the stage-protocol those specs are normative prompt templates: when
the surrounding instruction requires a question, their content MUST be rendered
through this annex. This annex's mapping examples are illustrative. The
prohibition is about echoing raw fences in live orchestration turns.)

## Mechanism

On Wizelit, every structured question renders via the **`ask_user_question`
tool** (Claude Code's `AskUserQuestion` schema with Wizelit's limits: at most
4 questions per call and 6 options per question, a header of at most 30
characters, a question of at most 500, an option label of at most 100 and its
description of at most 400): the fenced ` ```question ` spec is the input, the
tool call is the output, never the other way around. The IDE shows it as a form
and the `wizelit` CLI as a picker. Map the spec fields 1:1:

| Spec field | ask_user_question field |
|------------|----------------------|
| `prompt` | `questions[0].question` |
| `header` | `questions[0].header` |
| `multiSelect` | `questions[0].multiSelect` |
| `options[].label` | `questions[0].options[].label` |
| `options[].description` | `questions[0].options[].description` |

Example — this spec:

```question
prompt: "[Stage Name] complete. How would you like to proceed?"
header: Approval
multiSelect: false
options:
  - label: Approve
    description: Continue to [next stage]
  - label: Request Changes
    description: Provide revision feedback
```

renders as:

```
ask_user_question({
  questions: [{
    question: "[Stage Name] complete. How would you like to proceed?",
    header: "Approval",
    multiSelect: false,
    options: [
      { label: "Approve", description: "Continue to [next stage]" },
      { label: "Request Changes", description: "Provide revision feedback" }
    ]
  }]
})
```

## Mandatory consolidated-summary checkpoint

This checkpoint applies only when `directive.ceremony.summary_confirmation === "on"`. When it is `"off"`, generate directly from the answers: no summary-confirmation prompt, confirmation entry, or receipt. Required stage questions and other human decisions, including Plan Approval and the stage approval gate, are unchanged.

After guided or chat file-backed Q&A (and whenever a stage definition requires
it explicitly, such as Requirements Analysis), the stage protocol requires a
separate confirmation before any stage artifact is generated. Append or update
`## Consolidated Summary Confirmation` in the questions file with the summary,
the prompt, both options without A/B file-letter prefixes, and a blank
`[Answer]:` tag, then render the two semantic options through
`ask_user_question`. Put the summary bullets in chat right above the call, in the
same message, so the person reads what they confirm: a question holds at most
500 characters, so the summary never goes inside it.

```
- <each answer, as a summary bullet>

ask_user_question({
  questions: [{
    question: "Does this all look correct before I generate the artifact?",
    header: "Confirm",
    multiSelect: false,
    options: [
      {
        label: "Looks correct",
        description: "Generate the artifact from these answers"
      },
      {
        label: "Request changes",
        description: "Revise one or more answers before generation"
      }
    ]
  }]
})
```

This is a mandatory human checkpoint, not the stage approval gate. Before
rendering it, run the checkpoint-specific `aidlc-log.ts decision` command from
`SKILL.md`, including the exact `--questions-file` and any `--unit` / `--single`
identity. END THE TURN after presenting it and wait for the user's response.
Then persist `[Answer]: Looks correct` or `[Answer]: Request changes` exactly
and run the matching checkpoint-specific `aidlc-log.ts answer` command. Strip
any source letter, punctuation, and option description before writing:
`[Answer]: A. Looks correct`, `[Answer]: 1. Looks correct`, `[Answer]: A`, and
a self-selected answer are invalid. On Request changes, when their reply
already says what should change, those words are the feedback; otherwise ask
**"What should change?"** and END THE TURN again, and do not update any answer
until that feedback arrives. Then record the feedback, update the affected answers, reset this tag
to blank, and present the consolidated summary again. Do not generate the
artifact until the file contains the human's explicit `[Answer]: Looks correct`
and the receipt command succeeds. Never merge this checkpoint with the later
reviewer, learnings, or approval steps.

## Harness-specific behaviors

- **Approval gate `[next stage]`**: on an approval question, render the
  `Continue to [next stage]` placeholder from the `next_stage` field verbatim
  (e.g. `Continue to NFR Requirements`): the one on the reply that opened the
  gate (`report --result awaiting-approval` or `revised`), which includes any
  plan change made during the stage, else the run-stage directive's. Render
  `Complete workflow` when `next_stage` is null. Never guess the next stage.
- **One gate at a time**: ask an approval gate, Plan Approval or the summary
  confirmation alone in its call, never batched with another question.
- **Batching limits**: max 4 questions per `ask_user_question` call, max 6
  options per question, and **at least 2 options per question**. Never send a
  one-option call. A single-choice question with 7+ options (such as the scope
  list) renders as the numbered list below, so every choice is visible at once;
  a multi-select with 7+ options splits across calls of at most 6 options,
  never leaving fewer than 2 in a call (7 options: A-D, then E-G).
  The questions file retains the full option set as the authoritative record.
- **"Other" escape**: `ask_user_question` adds an "Other" free-text field to
  every question, so do NOT add an explicit Other option to the spec's options
  list. That row is named "Other", so that is its name whenever you mention it
  to the person. (Questions *files* still end every question with
  `X. Other (please specify)` per protocol §3 — the file format is
  harness-neutral.)
- **Answer capture**: the result is
  `{"answers": {"<question>": "<answer>"}}`. An answer that is one of the
  option labels is the user's selection: record that label verbatim (protocol:
  never summarize User Input). A free-text reply that clearly matches an option
  counts as that option. A reply in their own words that answers the question is
  their answer: record it as the "Other" answer, in their words. Only a reply
  that asks about the question or wants to talk it through is discussed first;
  then take what they settle on. With `multiSelect: true` the chosen labels arrive joined with `, `,
  followed by any text the user typed. A label can itself contain a comma, so
  don't split on it: match the offered labels against the answer, longest
  first, and treat whatever is left as an Other answer.
- **Dismissed questions**: when the user closes or cancels the prompt, or it
  times out, the tool returns an error. That is not an answer: never infer a
  choice, report an outcome, or write an `[Answer]:` tag from it. Re-present the
  same question once as numbered prose (below) and END THE TURN.
- **Malformed calls**: an error that names a field (`questions[1].options has
  more than 6 options`, `header is too long`) means the call broke a limit. It
  is not a dismissal: fix the call and call again. Split a call that asks too
  much, and move long text of your own into chat right above the call. Never
  shorten or reword text the engine wrote: when it does not fit, show the whole
  question as numbered prose (below) instead.
- **Sessions that can't ask**: when the tool reports that it is not available
  in this session, render every structured question as numbered prose instead,
  for the rest of the session.

## Numbered-prose fallback

For dismissed questions, sessions that can't ask, single-choice questions with
7+ options, and engine text over the tool's limits. Render the spec as numbered options in chat and
let the user answer with a number or free text:

```question
prompt: "[Stage Name] complete. How would you like to proceed?"
header: Approval
multiSelect: false
options:
  - label: Approve
    description: Continue to [next stage]
  - label: Request Changes
    description: Provide revision feedback
```

becomes:

```
**Approval** — [Stage Name] complete. How would you like to proceed?

1. **Approve** — Continue to [next stage]
2. **Request Changes** — Provide revision feedback
3. **Other** — describe what you want instead

Reply with a number (or just tell me).
```

- **Bold the header**, then the prompt, then the numbered options in spec
  order. When a question has a recommended option, list it FIRST and append
  "(Recommended)" to its label.
- **Fresh local numbering**: start every question at `1`, independent of
  numbered content earlier in the message or another question in the batch.
  Use unordered bullets for immediately preceding summaries. Visible `1` maps
  to the first source option label, `2` to the second, and so on.
- **Always append an "Other" escape** as the final number.
- **multiSelect: true** → say "Reply with all numbers that apply (e.g. 1, 3)."
- **Several questions in one message** are labelled Q1, Q2, and so on, and the
  message ends with: "Reply with each question's number and the number of your choice (for example Q1: 2, Q2: 1), or just tell me." Never give an example answer with letters.
- **No emergent options**: render exactly the spec's options (+ Other). The
  NO EMERGENT BEHAVIOR rule applies to the rendering, not just the spec.
- Map the user's number back to the exact option label before recording it.
