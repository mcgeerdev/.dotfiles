# Visualization

The HTML pages are a view of `intent-model.json`. Write them yourself from the current model, directly or with a throwaway script; the skill ships no renderer. Every regeneration overwrites every page. When the pages and the JSON disagree, the JSON wins. Delete any page from an older layout that this spec no longer lists (for example `intent-architecture.html`, `mission.html`, `intentions.html`, `outcomes.html`, `systems.html`).

## Pages

| File | Contents |
| --- | --- |
| `index.html` | The breakdown: purpose statements, goal cards, coverage counts, team focus, principles, products, how to read, stakeholders |
| `purpose.html` | One section per purpose: goals driving toward it and not; then the off-purpose goals |
| `goals.html` | One section per goal: objectives driving toward it and not, then AI suggestions for new objectives |
| `objectives.html` | One section per objective: capabilities driving toward it and not, then AI suggestions for new capabilities |
| `capabilities.html` | A state strip, then one section per product listing its capabilities, each with the objectives it serves or undercuts and AI suggestions for changes |
| `products.html` | The product map, then one section per product: objectives it serves and objectives it works against |
| `principles.html` | Every principle with its rationale and the objectives it comes from |
| `appendix.html` | Questions for humans, every contested item, all AI suggestions, the legend and the method |

Always write all eight.

## Constraints

- Plain files that open from disk. Each page has an embedded `<style>`; diagrams are inline `<svg>` without an `xmlns` attribute.
- Zero external requests: no `<script src>`, `<link>`, remote images or web fonts. Name fonts in a stack and fall back to system fonts.
- Zero JavaScript. Navigation is plain links. Use `<details>` for evidence.
- Links are relative. Every link must resolve to a page in the workspace and, with a fragment, to an element with that `id`. Element ids are unique on each page, including SVG marker ids. The only absolute links allowed are `https` citations in suggestion and team-focus sources.
- No implementation diagrams, technology stacks or dependency maps.

## Style

Follow the look of mechanical-pencil.com, a quiet engineering breakdown on grey paper.

- **Paper.** Background `#e3e4e6`. Cards `#eeeeef` with a `#d0d4d9` hairline border and 6 to 8px radius. Highlights and assumed answers on cream `#fff9e3`.
- **Type.** Body in a monospace stack (`"JetBrains Mono", ui-monospace, SFMono-Regular, Menlo, monospace`), ink `#4c4d61`, slightly tight letter spacing. Display headings in a condensed sans stack (`"Tanker", "Avenir Next Condensed", "Arial Narrow", sans-serif`), uppercase, slate `#8a99a6`.
- **Header.** Brand ("<SUBJECT> BREAKDOWN") on the left; uppercase nav on the right with hairline separators and the current page marked; a one-line tagline below.
- **Sections.** Each starts with a small numbered chip, such as `01 PURPOSE`. Sections are separated by hairlines.
- **Column.** Text at most about 760px wide, centred. Diagrams use the full SVG width allowed under Readability.
- **Colour meaning.**
  - Blue `#3f63d8` means toward, served or partly served.
  - Orange `#c2410c` means against, not driving, undermined or contested.
  - Purple `#5b4fc4`, always dashed, means AI suggestion.

  Use each for nothing else. Product colours come from `products[].colour`.

## Readability

- Body text at least 17px, line height about 1.6. Small text (badges, captions, diagram labels) never below 16px, in HTML and in SVG.
- Each SVG has a `viewBox` no wider than 1100 units, `width` equal to it, and `style="max-width:100%;height:auto"`.
- No overlapping nodes or labels. Wrap long titles or widen their column; never truncate or shrink text to fit.

## Shared page parts

Every page except `index.html` shows, under the header, the answer sentence in small type: "<Subject> exists so that <overarching purpose statement>", with its status badge and a link to the purpose.

## Diagrams

### Two-view tree (purpose, goal and objective pages)

- The parent (a purpose, goal or objective) sits at the top in a cream box.
- **Left branch, blue:** items driving toward it. A solid spine runs up to the parent, ending in an arrow.
- **Right branch, orange:** items not driving it. A dashed spine runs up to the parent, ending in a cross.
- Each item is a card joined to its spine by a short horizontal line. Its second line says why:
  - a goal under a purpose: "N objectives driving, M not", or the purpose-view reason from `methodology.md`;
  - an objective under a goal: its coverage and capability counts (▲ toward ▼ against) on the left, and "works against it" or its coverage on the right;
  - a capability under an objective: "live" and its product on the left; on the right "works against it (state)", "not in production yet" or "built, not released", with its product.
- **AI suggestions as ghost cards.** On goal and objective trees, each suggestion for that parent sits at the bottom of the left branch as a card with a dashed purple border, no fill, purple text and the second line "AI suggestion". A dashed purple line joins it to the spine. The branch label counts it separately ("DRIVING TOWARD (4) + 1 AI").
- Each card links to the item's own section, or to the suggestion's entry.

### State strip (capabilities page)

One row per product, labelled with its name. One square per capability in the product colour: filled for `live`, a faint tint with a solid border for `limited`, and a dashed border for `built`. Each square links to its capability card. A product with none says "no capability now".

### Product map (products page)

- Rows are objectives grouped under goal headings. An objective linked to several goals sits under its first link only. Columns are products in `products[]` order, each with a faint tint of its colour.
- A cell shows what that product's capabilities do for the objective: a filled square when a `live` capability drives toward it, a hollow square when only `limited` or `built` ones do, and an orange ✕ when one of its capabilities works against it. A cell can show both a square and a ✕.
- Objective titles are ink when the objective is served and grey otherwise. Titles link to the objectives page; product names link to their section.

## Product colour

- An objective card in a diagram is tinted with the colour of the first product, in `products[]` order, that has a live capability toward it, at about 16% opacity, and carries one vertical stripe per product with a capability toward it. Stripes for products whose capabilities are not live yet are faded.
- A capability card carries its own product's tint and stripe, faded when it is not live.
- Lists show products as chips: a tinted background and a solid left border in the product colour. A chip for a product whose capabilities toward the objective are not live has a dashed border and a fainter tint.

## Status, state and coverage encoding

The same everywhere: on card borders, on badges and in the legend.

| Status | Encoding |
| --- | --- |
| `confirmed` | Solid border, heavier weight |
| `supported` | Solid border |
| `hypothesized` | Dashed border |
| `unknown` | Dotted grey border |
| `contested` | Solid orange border |

| Capability state | Chip |
| --- | --- |
| `live` | Filled ink, white text |
| `limited` | Outlined |
| `built` | Dashed grey outline |

| Coverage | Chip |
| --- | --- |
| `served` | Solid blue outline |
| `partial` | Dashed blue outline |
| `unserved` | Dotted grey outline |
| undermined | An extra solid orange chip beside the coverage chip |

## AI suggestion blocks

Every section with suggestions ends with a block that has a dashed purple border and a heading "AI suggestions: <what they propose> (N)". Under the heading, one line says they are research-backed proposals, not evidence, and change no status. Each suggestion shows its statement in bold, its confidence, its rationale, its gap (model ids as links, findings references as plain text), and its sources as a numbered list of `https` links with what each says. Each suggestion has an `id` so ghost cards and the appendix can link to it.

## Page details

### `index.html`

1. `<h1>` with the subject name and its neutral description.
2. **01 Purpose:** the answer sentence in large type ("<Subject> exists so that <overarching purpose statement>") with its badge, marked as the overarching purpose and with the reason when it was chosen from a tie. Below it, any other purposes in smaller type. For each purpose, how many goals drive it and how many do not.
3. **02 Goals:** a card per goal with its statement and ▲ driving / ▼ not driving counts. Cards in a row share one height, and the counts sit pinned to the bottom-left corner of each card, not after the statement text.
4. **03 Objectives:** how many are served, partial and unserved, how many are undermined, and links to the objectives and capabilities pages.
5. **04 Team focus:** one dashed purple card per team: the sentence in large type, then the two points, each with the ids it serves as links and its sources.
6. **05 Principles:** each statement with its badge.
7. **06 Products:** each product chip with its live, limited and built capability counts and how many objectives it serves now, or "no capability now".
8. **07 How to read this:** the levels, the two views, the colour meanings and the AI suggestion style, with links to the legend, the suggestions and the questions.
9. **08 Who it matters to:** each stakeholder, their stake and links to their goals.

### `purpose.html`

Each section has the statement and badge, the two-view tree, then two columns ("Driving toward" / "Not driving"). Each row has the goal, its link badge and the rationale. Put evidence in `<details>`. The page says purposes get no AI suggestions. It ends with an off-purpose section.

### `goals.html`

Each section has the statement and badge, what it serves, the two-view tree with ghost cards, then two columns. Each row has the objective, its coverage chips, product chips, the reason in bold and the link rationale. Then the AI suggestion block for new objectives, evidence in `<details>`, and a link back to the top.

### `objectives.html`

The page opens with an index grouped by goal, each objective under its first link, with its coverage chips and product chips. Each section has:

- coverage chips, product chips and the statement;
- the goals it serves, with direction;
- the two-view tree with ghost cards, or a cream note "No capability serves or works against this objective now";
- two columns, "Driving toward" and "Not driving", each row with the capability, its state chip, its product chip, the reason and the note;
- the AI suggestion block for new capabilities;
- evidence in `<details>`;
- a link back to the top.

### `capabilities.html`

The opening line gives the live, limited and built counts. Then the state strip, then a section per product. Each capability is a card with a left border in its product colour (dashed when built): title, state chip, status badge, statement, where it runs, the objectives it serves or works against with direction and coverage, the AI suggestion block for changes, and evidence in `<details>`.

### `products.html`

The product map, then a section per product with its description and two columns: "Serves", with the capabilities behind each objective, and "Works against". Link to the product's section on the capabilities page.

### `principles.html`

Each principle: title chip, statement, badge, rationale, and links to the objectives and goals it comes from.

### `appendix.html`

1. **Open questions:** question, assumed answer on cream, why it is open, who can answer.
2. **Contested:** every contested intent, link and principle.
3. **AI suggestions:** every suggestion grouped by level, linking to its block, with its target and confidence.
4. **Legend:** status badges, capability states, coverage chips, direction tags, the ▲▼ counts, the AI suggestion style, product chips, and the coverage and driving rules.
5. **Method:** the sources used, that capabilities describe current state, and counts of capabilities, objectives, goals, purposes, principles and suggestions.
