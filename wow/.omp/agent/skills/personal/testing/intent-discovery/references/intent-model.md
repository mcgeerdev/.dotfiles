# Intent model

`intent-model.json` is the source of truth. The HTML pages are a view of it. Write it as one JSON object with exactly these top-level keys.

## Schema

```json
{
  "subject": { "name": "", "type": "organization|product|capability|objective", "described": "one-sentence neutral description" },
  "intents": [
    {
      "id": "kebab-case-slug",
      "title": "short noun phrase",
      "statement": "one or two sentences, one focus",
      "kind": "purpose|goal|objective",
      "status": "confirmed|supported|hypothesized|contested|unknown",
      "evidence": [ { "source": "url, file path, PR, ticket or message link", "note": "what it shows", "basis": "stated|inferred", "date": "YYYY-MM-DD" } ],
      "open_questions": [ "string" ]
    }
  ],
  "links": [
    { "from": "intent-id", "to": "intent-id", "direction": "toward|against", "rationale": "one sentence", "evidence": [ "source ref" ], "status": "confirmed|supported|hypothesized|contested|unknown" }
  ],
  "capabilities": [
    { "id": "cap-<kebab-id>", "title": "max 6 words", "statement": "<Party> can <one thing>.", "product": "product-id",
      "state": "live|limited|built", "where": "plain words", "status": "confirmed|supported|hypothesized|unknown",
      "objectives": [ { "id": "objective-id", "direction": "toward|against", "note": "one sentence: why" } ],
      "evidence": [ { "source": "repo path + line, PR, ticket, message link or URL", "says": "short quote or fact", "basis": "stated|inferred", "date": "YYYY-MM-DD" } ] }
  ],
  "principles": [
    { "id": "kebab-case-slug", "title": "short noun phrase", "statement": "<Subject> cares about ...", "derived_from": [ "intent-id" ], "rationale": "what shows it, and what contradicts it if contested", "evidence": [ "source ref" ], "status": "confirmed|supported|hypothesized|contested|unknown" }
  ],
  "products": [ { "id": "kebab-case-slug", "name": "display name", "colour": "#rrggbb", "described": "one sentence: what it is" } ],
  "stakeholders": [ { "id": "kebab-case-slug", "name": "", "why_it_matters_to_them": "one sentence", "goals": [ "goal-id" ] } ],
  "questions_for_humans": [ { "question": "", "current_answer": "", "why_needed": "", "audience": "authorized stakeholder role" } ],
  "suggestions": [
    { "id": "s-<topic>-<n>", "level": "goal|objective|capability", "target": "id of the item it attaches to",
      "kind": "new-objective|new-capability|change-capability", "statement": "one sentence in the target level's voice",
      "rationale": "one or two sentences tied to the gap", "gap": [ "capability id, objective id, or findings file § section" ],
      "sources": [ { "title": "", "url": "https://...", "says": "what it says that supports the suggestion" } ],
      "confidence": "high|medium|low" }
  ],
  "team_focus": [
    { "team": "application|sre", "sentence": "One sentence naming both points.",
      "points": [ { "text": "short", "serves": [ "capability or objective id" ], "sources": [ { "title": "", "url": "https://...", "says": "" } ] } ] }
  ]
}
```

The `|` lists are the allowed literals. Pick one; never write the whole list or invent a new value. When the user names other teams, `team` takes their names instead of `application|sre`.

## Levels

| Level | Where | Question it answers | Statement form |
| --- | --- | --- | --- |
| Purpose | `intents`, kind `purpose` | What do several goals share? | Completes "<Subject> exists so that …" |
| Goal | `intents`, kind `goal` | What do several objectives share? | A change in the world or value for someone |
| Objective | `intents`, kind `objective` | What does the subject intend, one thing at a time? | One focus, one sentence |
| Capability | `capabilities` | What can the subject do today, and for whom? | "<Party> can <one thing>." |

The **overarching purpose** is the purpose with the strongest status (`confirmed`, `supported`, `hypothesized`, `contested`, `unknown`). On a tie, take the one with more `stated` evidence, then more independent sources. If a tie remains, pick one, say why on the index page, and add a question for humans.

## Fields

### `intents[]`

- `id`: unique kebab-case slug. Never rename an id once written. Pages, links and capabilities depend on it. When an idea moves level, keep its id and change `kind`.
- `statement`: one focus. For a purpose, write it so "<Subject> exists so that <statement, first letter lower-cased>" reads as a sentence.
- `evidence[].basis`: `stated` when a source says it outright, `inferred` when you derived it from behavior. Never upgrade `inferred` to `stated`. A decision-maker stating a goal in a ticket or chat counts as `stated`.
- `evidence[].date`: publication or send date if known, otherwise the read date.
- `open_questions`: still worth researching. Questions only a human can answer go in `questions_for_humans`.
- Intents carry no product field. Products come from capabilities.

### `links[]`

- Allowed: `objective` → `goal`, and `goal` → `purpose`. Nothing else. Capabilities link to objectives through their own `objectives[]`.
- `direction`: `toward` when the source advances the target, `against` when it works against it.
- Every objective needs at least one link. A goal with no purpose link is **off purpose**. That is allowed, and it is a finding.
- Every link needs all six fields. An empty `evidence` array forces `hypothesized` or `unknown`.
- A link's status follows the status of its `from` item (the objective or goal) unless the link itself is in dispute.

### `capabilities[]`

- `id` starts with `cap-` and never collides with an intent id.
- `statement`: exactly one sentence containing "can". No technology or vendor names; those go in `evidence`.
- `product`: exactly one product id. Use the non-product bucket for the subject's own operations.
- `state` and `status` follow `methodology.md`. `contested` is not used for capabilities; conflicting evidence is `unknown`.
- `objectives[]`: at least one entry. Only objective ids, never goals or purposes. Each entry has a `note` saying why, as the capability exists now.
- `where`: where it runs, and what limits it ("released to prod, but no payment flow uses it").

### Proposed objectives

Researchers may reference an objective not yet in the model, only inside `findings/cap-<topic>.capabilities.json`, as `{ "id": "NEW:<kebab-id>", "direction": "toward", "note": "…" }` in a capability's `objectives[]`. The capability's own `id` always stays `cap-<kebab-id>`. They describe each one under `## Proposed objectives` in their notes file, one bullet each:

```markdown
- `NEW:<kebab-id>`: <one-sentence objective, one focus>. Goals: +<goal-id> −<goal-id>. Evidence: <capability ids or sources>.
```

At merge, the lead resolves every `NEW:` reference to a new or existing objective id. `intent-model.json` never contains a `NEW:` id.

### `principles[]`

- `statement` starts "<Subject> cares about". It is a value, not a rule or a feature. Keep contradictions out of the statement and put them in `rationale`.
- `derived_from` lists objectives or goals that exist in `intents`.

### `products[]`

- One entry per product, plus any non-product bucket you use (for example "Company").
- `colour` is a distinct, mid-saturation hex colour. Avoid every hue that carries meaning in `visualization.md`: no blues, no oranges, no purples, and not the grey used for unserved titles.

### `stakeholders[]`

People or groups the goals matter to. `goals` lists the goals they care about.

### `questions_for_humans[]`

- `question`: about purpose, goals, values, outcomes, priorities or stakeholders. Never technical.
- `current_answer`: the answer the model assumes until someone answers. Never empty.
- `why_needed`: which judgment the evidence could not settle.
- `audience`: the role that can answer with authority.

### `suggestions[]`

- `level` and `kind` pair up: `goal` with `new-objective`, `objective` with `new-capability`, `capability` with `change-capability`. Purposes get none.
- `target` is an existing goal, objective or capability id matching `level`.
- `gap` has at least one internal reference. `sources` has at least one external source with an `https` URL that the researcher opened.
- A suggestion is never evidence. It sets no status and adds no intent or capability. If people act on it, the next sweep finds the result as evidence.

### `team_focus[]`

- One entry per team. `sentence` is one sentence that names both points.
- `points` has exactly two entries. Each `serves` existing capability or objective ids and cites at least one external source.

## Validation

Before rendering, check:

- top-level keys are exactly the ten above;
- ids are unique across intents and capabilities; every `kind`, `status`, `basis`, `direction`, `state`, `level`, `confidence` and `team` value is allowed;
- links run only objective → goal or goal → purpose, and every objective has one;
- every capability has one "can" sentence, a known product, a state, a `where`, at least one objective link, and evidence (or status `hypothesized` or `unknown`);
- no `NEW:` id remains anywhere in the model;
- every suggestion's `level` and `kind` pair up, its `target` matches its `level`, it has a gap and an `https` source, and no target has more than its cap (two per goal, one per objective or capability);
- every team has a one-sentence focus and exactly two points, each serving existing ids with a source;
- every product colour stays clear of the meaning colours;
- every principle starts "<Subject> cares about" and its `derived_from` ids exist;
- no intent or link is `confirmed` without a stakeholder or primary source, and no capability is `confirmed` on config alone;
- no statement runs past two sentences.

## Migrating older models

**From a model with missions, purposes and intentions** (the v5 vocabulary):

1. Rename the kinds: `mission` becomes `purpose`, `purpose` becomes `goal`, `intention` becomes `objective`. Keep every id.
2. Rename `capabilities[].intentions` to `objectives` and `stakeholders[].purposes` to `goals`.
3. Rename suggestion levels (`purpose` to `goal`, `intention` to `objective`) and the kind `new-intention` to `new-objective`.
4. Replace the level words in authored prose: link rationales, capability link notes, questions, principle rationales, suggestions and team focus. Leave evidence quotes as written.
5. Delete `mission.html`, `purposes.html` and `intentions.html`, then render.

**From a model with `changes`** (the v4 layout: the levels plus dated changes):

1. Keep purposes, goals, objectives, links, principles, stakeholders and questions with their ids.
2. Remove `changes`. They answer "how did we get here?", which this model no longer asks. Keep the change findings files as history and as leads for the capability sweeps.
3. Remove each objective's `tags`. Products come from capabilities now.
4. Run capability sweeps and merge them. Do not convert changes into capabilities. A change shows something happened, not that it runs now.
5. Add empty `suggestions` and `team_focus`, then run the second wave.

**From a model with typed kinds** (`organizational`, `outcome`, `stakeholder-value`, `product`, `capability`, `system`) and typed relationships (`EXISTS_TO`, `CONTRIBUTES_TO`, `ENABLES_OUTCOME`, `MATTERS_TO`, `CONFLICTS_WITH`, `DEPENDS_ON_INTENT`):

1. `organizational` items become purposes or goals; `outcome` and `stakeholder-value` items become goals. Keep their ids.
2. `product` items become entries in `products`. Split what they say about why into atomic objectives.
3. `capability` items become objectives when they state an aim, split if they have more than one focus. What the subject can actually do today comes from the capability sweeps.
4. `system` items become sources for the capability sweeps. What they say about why moves to the objectives they serve.
5. `CONFLICTS_WITH` becomes `against` links from the objectives that cause the conflict. `MATTERS_TO` moves to `stakeholders[].goals`.

Log every migrated, split or removed id in `research-log.md`.
