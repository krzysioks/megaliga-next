<!-- CODEGRAPH_START -->

## CodeGraph

In repositories indexed by CodeGraph (a `.codegraph/` directory exists at the repo root), reach for it BEFORE grep/find or reading files when you need to understand or locate code:

- **MCP tool** (when available): `codegraph_explore` answers most code questions in one call — the relevant symbols' verbatim source plus the call paths between them, including dynamic-dispatch hops grep can't follow. Name a file or symbol in the query to read its current line-numbered source. If it's listed but deferred, load it by name via tool search.
- **Shell**: `codegraph explore "<symbol names or question>"` prints the same output. If the CLI is absent from `PATH`, use `~/.local/bin/codegraph`.

Use `rg` and direct file reads when CodeGraph has no match or reports stale source.

If there is no `.codegraph/` directory, skip CodeGraph entirely — indexing is the user's decision.

<!-- CODEGRAPH_END -->

## Git commits

Automatic commits are not allowed. Leave changes uncommitted unless the user explicitly requests a commit. Invoking a skill or workflow that includes a commit step does not count as permission to commit.

## UI layout

Follow the [UX system](docs/ux-system.md) when choosing UI controls or changing layout, widths, or spacing on public pages and the Dashboard.

## Component composition

- Keep custom components under `components/`, with each component in its own kebab-case folder. Keep Next.js route files in `app/`.
- Name the main component file after its folder, for example `components/header/header.tsx`.
- Define component props and related types in `<component>.types.ts`. Accept props as `props: HeaderProps` and destructure them inside the component body.
- Define props for pages and layouts in `app/` as interfaces in the project-root `types.ts`. Import them with `import type`.
- Extract component behavior and client-side business logic into a custom hook called a baton. Store it in `batons/use-<component>.ts` and name the hook `use<Component>`, for example `batons/use-header.ts` and `useHeader`. Create a baton when the component has behavior to extract.
- Define hooks and functions in baton files using arrow function notation.
- When a component fetches its own data on the server, put that work in `<component>-data-fetcher.tsx`. Pass the fetched data to the component through props.
- When a loading fallback is needed, place it in `<component>-skeleton.tsx`. Wrap the data fetcher in `<component>-suspense.tsx` using React `Suspense` and that skeleton.
- Export the component's public entry point from `index.ts` and import it from the component folder. Import types directly from `<component>.types.ts`.
- Add supporting files only when the component needs them. Keep server and client boundaries explicit with `server-only` and `use client` where applicable.

## Code quality principles

Apply these before any of the pattern rules below. They decide _whether_ and _how much_ code to write; the sections after decide its shape.

- **KISS.** The simplest solution that works is the right one. Prefer a plain function over a class, a literal over a builder, a conditional over a strategy map, native platform features (CSS, `<dialog>`, `<input type>`, `Intl`) over JS or a library. Clever code is what someone decodes at 3am.
- **YAGNI.** Build what the task asks for, nothing for a hypothetical later. No config for a value that never changes, no interface with one implementation, no `X_TOKENS` entry or extension point without a second consumer, no optional prop nobody passes. Speculative need = skip it and say so in one line.
- **DRY, in this order.** Before writing: look for an existing helpers instead of writing same code over, and over again. Reuse it. Duplicating something three files away is the most common slop. But do not abstract two things that merely look alike today; a wrong abstraction costs more than a duplicated line. Extract on the third real repetition, not the second.
- **Clean code.**
  - Names say what, not how: `isCartEmpty`, `handleAddToCart`, `getProductBySlug`. No abbreviations, no `data2`, no `temp`.
  - Functions do one thing, read top-down, and take at most a few parameters; pass an options object beyond three. Early return over nested `if`.
  - Use braces (`{ ... }`) for control-flow bodies. Every `if`, `else if`, and `else` body must use `{ ... }`, including single-line early returns. Arrow functions returning a single-line expression may omit the block and `return`; use block bodies with explicit `return` statements for multiline expressions.
  - No magic numbers or strings: named constants in `x.constants.ts`, TTLs from config, URLs from `theme().urls`.
  - Comments explain _why_ (a workaround, a backend quirk, a ticket), never _what_ the code already says. Delete commented-out code; git remembers it.
  - Keep the diff minimal: touch only what the task needs, do not reformat or "improve" neighbouring code, do not rename things in passing.
  - Deletion beats addition. Removing dead code, an unused prop or an unnecessary layer is a valid and welcome change.

  ## Implementation simplicity

- Follow existing repository conventions over
  generic design patterns.
- Before implementing, inspect 2–3 comparable
  features and identify the established approach.
- Prefer the smallest change that fully satisfies
  the specification.
- Do not introduce abstractions, interfaces,
  factories, or layers without a concrete need.
- Prefer readable control flow over indirection.
- Reuse existing utilities; avoid speculative
  frameworks and extensibility.
- Review the final diff for avoidable complexity.
- Justify every new abstraction.

## Utility and helper function parameters

- When adding or changing utility/helper functions with grouped inputs, accept one named parameter object, such as `params: FormatSetPlaysParamsType`.
- Define the parameter interface separately in the corresponding `*.types.ts` file, such as `utils/utils.types.ts`, and import it using `import type`.
- Access input fields through `params` in the function body. Keep parameter destructuring and inline object type definitions out of the function signature.

## Cache boundaries

- Name every data function that declares `'use cache'` with the `getCached` prefix, for example `getCachedChampion` or `getCachedLatestResults`, so the cache boundary is visible at each call site. Functions that only call a cache boundary keep plain names, such as the exported `getCurrentChampions`.
- When adding a public service read, changing cache boundaries or tags, or implementing a mutation that affects public data, follow the [service and cache conventions](docs/services-and-cache.md), including the mutation checklist.

## Unit test rules

- During multi-step implementation work, run only tests related to the area changed in the current step. Run the full test suite once after all planned steps are implemented.

- Model test suites cover the model's custom static functions and instance methods. Exercise validation and database utilities through the model functions that use them; do not test those utilities directly in model suites.
- Group tests in one `describe` section per function or method, named after that function or method. Remove standalone cases that have no particular model function to test.
- Cover every outcome of each function or method, including each explicit error and distinct return path. Put error cases first and successful paths last; assert the expected error message when the function defines one.
- Start every `test` and `test.each` case name with `Should`.

## Mongoose model naming

When adding or changing a Mongoose model, follow [starting-lineup.ts](db/models/games/starting-lineup.ts). Use the entity name consistently, with these conventions:

| Definition                               | Naming pattern                                | Example                                                        |
| ---------------------------------------- | --------------------------------------------- | -------------------------------------------------------------- |
| Model file                               | kebab-case entity name                        | `starting-lineup.ts`                                           |
| Zod schema                               | camelCase entity + `ZodSchema`                | `startingLineupZodSchema`                                      |
| Inferred document fields                 | PascalCase entity + `Type`                    | `StartingLineupType = z.infer<typeof startingLineupZodSchema>` |
| Instance-method interface                | Entity + `MethodsType`                        | `StartingLineupMethodsType`                                    |
| Model interface containing statics       | Entity + `ModelType`                          | `StartingLineupModelType`                                      |
| Mongoose schema                          | camelCase entity + `Schema`                   | `startingLineupSchema`                                         |
| Compiled model constant                  | PascalCase entity + `Model`                   | `StartingLineupModel`                                          |
| Registered model name and matching `ref` | PascalCase entity, without the `Model` suffix | `'StartingLineup'`                                             |
| Operation return type                    | Entity + operation + `ReturnType`             | `StartingLineupPlayersByRoundReturnType`                       |
| Populated document fields                | `Populated` + entity + `Type`                 | `PopulatedStartingLineupType`                                  |
| Document return alias                    | Entity + `DocumentType`                       | `StartingLineupDocumentType`                                   |
| Hydrated populated query alias           | `PopulatedFindType` within the model module   | `HydratedDocument<PopulatedStartingLineupType>`                |

Default-export the compiled model. Pass the corresponding types to `Schema<EntityType, EntityModelType, EntityMethodsType>` and `model<EntityType, EntityModelType>`, including method types only when the model defines them. Declare return and population aliases only when needed.

Use camelCase for static and instance methods. Keep the `.static()` or `.method()` registration key identical to the named implementation function, such as `'getUserStartingLineupByRound'` and `async function getUserStartingLineupByRound(...)`.

## Mongoose population and return mapping

Define named types for populated references and containing documents, then define `PopulatedFindType = HydratedDocument<PopulatedEntityType>`. Pass `.populate<PopulatedFindType>()` directly at call sites. Keep nullable lookup results as `PopulatedFindType | null` on the query result variable.

When a model function fetches referenced data, chain `.populate<...>()` directly on its `find`/`findOne`/`findById` query, with explicit paths and selected fields. Map the documents into the declared return objects, including ID conversion, inside that same function. Keep population and return mapping visible at the call site instead of hiding them in utilities. Follow `getStartingLineupPlayersByRound` in [starting-lineup.ts](db/models/games/starting-lineup.ts).

For hooks and methods operating on an existing or newly saved document, call `document.populate<...>()` explicitly in that function before reading referenced fields.

<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->
