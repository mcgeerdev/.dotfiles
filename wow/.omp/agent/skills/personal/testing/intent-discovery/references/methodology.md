# Methodology

How to break a subject into atomic intent, inventory what it can do today, judge what drives toward what, and suggest what would close the gaps.

## Atomic decomposition

Every purpose, goal, objective, capability and principle has a single focus.

1. **Write objectives first.** Each is one thing the subject intends, in one sentence: "Businesses check a person against official records." If the sentence needs "and" to join two aims, split it into two objectives.
2. **Split when one focus misses the idea.** "Approve each share" and "Accept each credential offered" are both about the person deciding, yet one is about data leaving and the other about data arriving. Keep them as two objectives.
3. **Merge up when focus is shared.** When several objectives share a focus, that shared focus is a goal. When several goals share a focus, that shared focus is a purpose.
4. **Never force convergence.** If goals fall into groups with no shared focus that any source states, keep several purposes. Record which one the evidence ranks first in `questions_for_humans` instead of inventing a decree above them.
5. **Business objectives count.** Revenue, cost, security, reliability and compliance objectives are real. If no purpose explains them, their goal is off purpose. Show that on the purpose page.
6. **Opposing objectives are separate items.** "Organizations run wallets for users" and "People hold their own keys" are both objectives. Link the first to the goal it works against with direction `against`.

Each distinct goal the subject claims for itself becomes its own item with `stated` evidence. Restatements of a claim add evidence; they do not add items. When the subject replaces a claim, keep the id, rewrite the statement, keep the old evidence with a note, and set status from the new evidence.

## Question bank

Apply every question to each purpose, goal and objective:

1. Why does this exist?
2. Why does that matter?
3. Who does it matter to, and why?
4. What would be lost if it did not exist?
5. What greater goal does it contribute to?
6. Is this an objective, or an existing solution?
7. Are there conflicting, overlapping or unrecognized objectives here?
8. Does this align with the purpose it claims to serve?

Answers to 1, 2 and 5 become parent goals or purposes. Answers to 3 become stakeholders. Answers to 7 become new objectives, or links with direction `against`.

## Solution or objective

If "why does this exist?" names the thing itself ("it exists to provide X", where X is the product), you are looking at a solution. Ask what problem returns if it disappears. If evidence names that problem, record it as the parent. If nothing names it, record the solution's goal as `hypothesized` or `unknown` and add a question for humans. Products are never objectives. They own the capabilities that serve objectives.

## Capability sweeps

A capability is one thing the subject can do today for a named party: "<Party> can <do one thing>." The party is a person, a business, an issuer, a verifier, an authority, a partner, or the subject itself.

- **Grain.** What a customer, partner or operator would notice. Not an endpoint, a library or a config switch. Skip shared libraries, test harnesses and demos unless a named party uses them.
- **What, not how.** No technology or vendor names in the title or statement, including chat apps, cloud services and machine words such as "cluster". The subject's own product names are fine. Technology goes in evidence.
- **Current only.** Removed or archived capabilities are history. Mention them in notes only when their absence leaves an objective unserved.
- **Sources.** Product code with its deployment config shows what exists and where it is released. Infrastructure shows which environments are production and what operations exist. Partner repositories show what the subject builds for others. Tracker, chat and public pages show what runs for whom, and capabilities that live outside the repositories you can read.

### State

| State | Rule |
| --- | --- |
| `live` | Running in production for real users, customers or partners. |
| `limited` | Running only in non-production, pilot, sandbox or programme environments, or switched off in production. Also any production feature that evidence shows nobody uses. |
| `built` | Code exists but no environment releases it. |

Unknown usage stays `live` on config evidence. `where` says, in plain words, where it runs and anything that limits it.

### Capability status

Status is confidence that the capability exists in the stated state.

- `confirmed`: an operator or stakeholder states it runs in that state, for example in a runbook, an operator's message or a customer contract. Config alone is not enough.
- `supported`: code plus deployment config shows it, or two independent internal sources agree.
- `hypothesized`: one internal claim (a ticket or a message) says it runs, with nothing in code or config to back it.
- `unknown`: the evidence conflicts. Say what conflicts.

A website, deck or doc page alone does not make a capability. Record that claim as evidence on the objective it promises.

### Direction

- `toward`: the capability, as it exists now, delivers or advances the objective.
- `against`: the capability, as it exists now, undercuts the objective. A business accepting a credential into a person's wallet without the person deciding works against "the person accepts or declines each credential offered".
- **Map to the objective as stated, not to its neighbourhood.** Listing jobs does not show that employers use credentials. A capability that delivers only a slice of the objective (deleting a photo is not deleting your data) does not serve it. If the fit is loose, leave the link out. If no objective fits, propose `NEW:<id>`.
- One capability may serve several objectives in different directions.

### Merging

- Merge the same capability found by two sweeps into one record with all the evidence.
- When sweeps disagree on state, deployment config and production operations evidence win over code, tickets and pages.
- A production cloud account is not a production deployment. Check what the environment is called and who uses it.

## Coverage

Compute each objective's coverage from its capabilities:

| Coverage | Rule |
| --- | --- |
| `served` | At least one `live` capability drives toward it. |
| `partial` | Only `limited` or `built` capabilities drive toward it. |
| `unserved` | Nothing drives toward it. |

An objective is also **undermined** when at least one `live` capability works against it.

## The two views

- **Goal view.** An objective linked `toward` a goal drives it when it is `served` and its live capabilities toward it outnumber its live capabilities against it. Otherwise it does not drive the goal. Say which reason applies: "undermined", "only in pilot, test or unreleased code", "nothing serves it now", or "works against it" when the link is `against`.
- **Purpose view.** A goal drives a purpose when its link is `toward`, at least one objective drives the goal, and driving objectives are at least as many as non-driving ones (objectives linked `against` the goal count as non-driving). Otherwise it does not drive the purpose; say why.
- **Objective view.** Driving toward: the `live` capabilities toward it. Not driving: capabilities against it, in any state, plus capabilities toward it that are not live yet, each with its reason.

## Intent and link status

Status on intents and links is confidence that the item exists as stated, not importance.

| Status | Meaning |
| --- | --- |
| `confirmed` | An authorized stakeholder or unambiguous primary source verified it. |
| `supported` | Two or more independent pieces of evidence agree. |
| `hypothesized` | Plausible, evidence pending. |
| `contested` | Evidence disagrees. Cite both sides. |
| `unknown` | Looked, found nothing. |

Coverage does not set an objective's status. An unserved objective the subject states plainly is still `supported`; it is a stated aim with nothing serving it, and that gap is the finding.

## Products

A product serves an objective through its capabilities. Every capability belongs to exactly one product. Use a non-product bucket, such as "Company", for the subject's own operations: security, reliability, cost, billing. A product with no capability now still appears, with "no capability now", and the gap between what it promises and what runs belongs in the questions for humans.

## Principles

A principle is a value the subject keeps acting on: "<Subject> cares about ...". Principles are looser than goals and may cut across them.

1. After the challenge pass, look for values that recur across objectives. Good places to look: where one objective wins over another in what runs today, what the subject protects when something has to give, and where WHY chains stopped.
2. Write each as one value statement, specific to the subject.
3. Trace it with `derived_from` to the objectives or goals that show it.
4. Status: `supported` when capabilities at several objectives or two or more independent decisions show it. `hypothesized` when only stated language shows it. `contested` when live capabilities contradict it; the rationale names what contradicts it.

Aim for three to eight principles. More usually means some restate objectives.

## Suggestions

Suggestions are a second wave, run after the model settles. They answer "what would close this gap?" with research, not opinion.

| Level | Kind | Statement voice | Where to look |
| --- | --- | --- | --- |
| Goal | `new-objective` | An objective: one aim, WHY only | Goals with few driving objectives, aims the subject states but nothing intends |
| Objective | `new-capability` | A capability: "<Party> can …" | Unserved, partial or undermined objectives |
| Capability | `change-capability` | What to change about it | Capabilities that work against an objective, are stuck in `limited`, or carry an operational gap |

Purposes get no suggestions.

- **Gap first.** Each suggestion names the internal gap it closes: capability ids, objective ids, or a findings file and section.
- **Research-backed.** Each cites at least one external source the researcher opened and read: a standard, a law or regulator document, a programme document, official research, or a published engineering study. Quote or paraphrase what it says that supports the suggestion. No vendor marketing and no unsourced blogs.
- **Not a duplicate.** Check the model first. A suggestion that restates an existing objective or capability is rejected.
- **Few and strong.** At most two per goal, one per objective, one per capability. Prefer the gaps that stop a goal from driving its purpose.
- **Confidence.** `high` when the source and the gap both point straight at it, `medium` when one link is inferred, `low` when it is a reasonable bet.

## Team focus

For each team, one sentence that names exactly two points. Each point serves objective or capability ids in the model and cites at least one external source.

1. List candidates from the gaps: undermined, partial and unserved objectives whose goal links `toward` a purpose, live capabilities that work against an objective, and operational gaps that threaten what is live.
2. Assign each to the team that would do the work. The application team changes what the products can do. The SRE team changes how reliably and safely they run.
3. Rank by leverage. Count the driving links the change would restore (objective to goal, and goal to purpose), counting links under the overarching purpose twice. Leverage that rests on a `hypothesized` objective counts only when a stated source shows someone wants it; otherwise rank that point after the rest. Check the tracker for work already in flight and say so in `sug-<topic>.md`, then rank on leverage anyway.
4. Pick the top two per team. Write the sentence so both points are in it.

## Stopping rules

Stop a WHY chain when any of these fires:

1. **Circularity.** The next answer restates an earlier level.
2. **Evidence ceiling.** No reachable source could justify a deeper claim.
3. **Terminal value.** The chain reached a human or societal value such as safety, trust or livelihood.
4. **Stakeholder-only.** Only an authorized stakeholder can answer. Record the best-supported answer and park the question in `questions_for_humans`.

There is no fixed depth.

## Bias traps

- **Purpose language as evidence.** A purpose statement is a claim. Test it against capabilities before it supports anything.
- **Survivorship framing.** Not everything that runs was intended. Capabilities persist through inertia, acquisition and sunk cost.
- **Post-hoc rationalization.** A goal written after the fact is weaker than one recorded before the decision.
- **Stakeholder benefit is not intent.** A benefit to a customer does not show the subject built for it.
- **Loudest voice.** One person's repeated view is that person's view until a decision, budget or running capability follows.
- **Adjacent mapping.** Researchers map capabilities to the nearest objective. Check each one against the objective's exact wording.
- **Released is not used.** A feature in production that nobody uses does not serve an objective. Look for the customer, the flow or the rail.
- **Website capability.** A product page describes what the subject sells, not what runs.
- **Temporary forever.** An exception labelled temporary, with nothing that removes it, is a standing capability against the objective it undercuts.
- **Partner intent as subject intent.** Work the subject builds for a partner shows the partner's aims until the subject states them as its own or keeps them without being paid.
- **Suggestion creep.** A suggestion that reads well but cites no gap, or cites a gap but no source, is opinion. Reject it.
