# Service and cache conventions

These conventions cover shared public data on public pages and the Dashboard. The [Tribune service](../services/tribune/tribune.service.ts) is the implemented reference. Follow the [UX system](ux-system.md#loading-and-data-states) when composing its data into widgets and loading states.

## Service reads

- Use named functions in `services/<view>/<view>.service.ts` with `import 'server-only'`. Compose existing model reads and use projected queries where the view needs fields those reads do not expose.
- Define public return types and parameter types in `<view>.types.ts`, deriving compatible fields from existing model return types. Export the intended public reads through the service folder's `index.ts`.
- Keep pure data shaping in `<view>.utils.ts` when it needs extraction. Add supporting files only for concrete uses.
- Return plain public data from cached reads. Convert ObjectIds to strings and dates to serializable public values when exposing them. Populate and map Mongoose documents within the model read according to the [model conventions](../AGENTS.md#mongoose-population-and-return-mapping).
- Await the shared [DBClient](../db/db-client.ts) connection before a database read. Its connection promise lets concurrent service reads share an attempt and retry after failure. Ensure referenced models are registered for population on a cold start.
- Keep expected absence and read failure distinct inside the cache. An expected missing record may return `null` or an empty array. Let unexpected failures propagate out of the cached read, then log and handle them in the public service function so a failure is not stored as empty data. Handle independent datasets separately so one failure only omits the affected widget.
- When a new model read throws for an expected missing record, use [`DatabaseRecordNotFoundError`](../db/db.errors.ts) and check its type at the cache boundary. Keep message checks for existing model reads that still use them.

## Cache policy

Keep each independently refreshed dataset in its own cache boundary, following the [cache naming rule](../AGENTS.md#cache-boundaries). Declare its lifetime and dependency tags inside that function. The public service read composes the cached reads and handles their errors.

Choose profiles by the dataset's accepted freshness needs. Trybuna uses `halfYear` for current champions and champion histories, `days` for results and generated draft orders, and `minutes` for draft visibility. The [Rules service](../services/rules/rules.service.ts) uses `year` for rules CMS content, with a five-minute client stale period, revalidation after 365 days, and expiration after 366 days. The reusable `halfYear` and `year` profiles are configured in [next.config.ts](../next.config.ts). Time based revalidation is a fallback. Mutations invalidate the relevant tags when data changes.

Import shared tags from [CACHE_TAGS](../services/cache/cache.constants.ts). Tag a read with each public dependency that can change its output, including referenced team identities, group labels, season selection, or archived snapshots. Include `publicData` on public cache entries so season rollover can invalidate them together. Latest round metadata depends on the season, while its enclosing results cache also depends on schedules, teams, and groups.

Reuse a cached read when another view needs the same dataset and public contract. Move it into a domain service when that concrete second consumer needs a shared home. Keep the existing Next cache responsible for shared cache fills.

The [Standings service](../services/standings/standings.service.ts) uses `days` for the regular-season standings and for each playoff stage. The standings read saved rows and depend on `standings`, `teams`, `season`, and `publicData`. When there are no saved rows, the read also depends on `groups` and lists Dolce and Gabbana teams in the order returned by `UserModel.getAllUsers()`, with places starting at 1 and all statistics at zero. Playoff stages depend on `playoffSchedule`, `teams`, `season`, and `publicData`. The public bracket read derives the champion from the cached final.

The Results service caches CMS content and matches separately for each stage and round using `days`. CMS content depends on `scoresCms` and `publicData`. Matches depend on `publicData`, `season`, `teams`, and the selected stage's schedule tag. Regular-season matches also depend on `groups`. Scheduled games stay visible before publication and after withdrawal, with their scores withheld until the round is published. A failure in either read leaves the other dataset available. Match links use team-name slugs resolved from the same cached stage and round matches. Existing schedule ID links still work and provide a fallback when match names are ambiguous.

The [Score Details service](../services/score-details/score-details.service.ts) caches both teams together with the `days` profile, keyed by stage, round, and schedule ID. It depends on `publicData`, `season`, `teams`, `players`, and the selected stage's schedule tag. Rider names appear in the heat table and set play descriptions. A valid match has visible details only while its round is published. A schedule ID missing from the requested stage or round returns a not-found result. The public service handles unexpected read failures outside the cache. Score and set play corrections affect both Wyniki pages and use the same invalidation tags.

Prerender public sections from cached service reads using the Node runtime for Mongoose. Supply the build with the intended seeded MongoDB data and image configuration so the initial HTML includes the available content. Keep draft visibility and generated orders in separate cache entries, and resolve visibility on each server render through the public read. Pass the resolved visibility to the order read and its fallback.

## Future mutation checklist

The table below assigns invalidation responsibilities to future writes. The production cache tests exercise invalidation through a test-only hook. Each real mutation must add its own invalidation when implemented.

1. Authenticate and authorize the mutation entry point and validate its inputs.
2. Identify the affected reads, including references and season metadata, using the table below.
3. Finish the related database workflow before invalidating. For score calculation, save the scores and publish completion through `SeasonOps.setRoundScoreCalculationDate` after the calculation succeeds. A correction marks the round uncalculated and preserves its first publication timestamp, so recalculation retains its place in publication order.
4. If a workflow partially fails after marking results stale, invalidate the affected schedule and season tags in that failure path as well. This lets reads omit results that are no longer current.
5. Apply the invalidation API appropriate to the entry point and required freshness.
6. Verify through the rendered production page. Warm the cache, change fixture data, confirm the old value is retained before invalidation, invalidate, then reload or navigate and assert the new value. Check that unrelated datasets retain their cached values.

| Mutation or workflow | `CACHE_TAGS` keys to invalidate |
| --- | --- |
| Set either current champion | `champions` |
| Edit a current public team name, coach name, or logo | `teams` |
| Edit a rider name used in match details | `players` |
| Calculate regular-season scores and publish completion | `regularSeasonSchedule`, `season` |
| Calculate playoff scores and publish completion | `playoffSchedule`, `season` |
| Update saved standings, including after score publication or correction | `standings` |
| Correct player scores, set-play admin data, or PN admin data and mark results stale | The affected `regularSeasonSchedule` or `playoffSchedule`, plus `season` |
| Generate, edit, or remove schedules | The affected `regularSeasonSchedule` or `playoffSchedule` |
| Edit group labels or configuration | `groups`, plus `season` when season display configuration changes |
| Generate, correct, or clear a draft order | `draftOrder` |
| Open or close either draft window | `draftOps` |
| Save rules CMS content | `rulesCms` |
| Save round schedule CMS content for Wyniki | `scoresCms` |
| Archive champion histories | `championHistory`, `historyTeams`, `season` |
| Correct an archived name or logo | `historyTeams` |
| Complete a new-season workflow | `publicData` |

### Invalidation entry points

| Entry point and freshness requirement | API from `next/cache` |
| --- | --- |
| Server Action where the writer must immediately see saved changes | `updateTag(tag)` |
| Route Handler where serving stale content during refresh is acceptable | `revalidateTag(tag, 'max')` |
| Route Handler that must expire public data immediately | `revalidateTag(tag, { expire: 0 })` |

Use the explicit revalidation forms above. Keep invalidation in the application entry point that completes the write, where the action or handler context is available.

Invalidation and time based revalidation take effect through subsequent requests. A page reload can request refreshed server data after invalidation, but does not itself invalidate the server cache. Updating an already open tab requires a separate refresh mechanism.

Direct MongoDB imports bypass the application's invalidation. Seed before the first build or page read. For an active deployment, expire the affected tag through the maintenance route. It requires `CACHE_REVALIDATE_TOKEN` and returns 404 when the token is not configured:

```sh
curl -X POST https://<domain>/api/revalidate \
  -H "Authorization: Bearer $CACHE_REVALIDATE_TOKEN" \
  -d public-data
```

The body is one value from `CACHE_TAGS`. Every public read carries `public-data`, so that tag refreshes all public data. For targeted DEV imports, follow the [Tribune seed instructions](tribune-dev-seed.md) or the [Results schedule seed instructions](results-dev-seed.md).

## Verification references

Exercise service behavior through its public reads with isolated database fixtures. Use Next cache API mocks for those tests. Verify compiled cache boundaries and real tag invalidation with production Playwright flows against a separate fixture database. The [Tribune browser suite](../tests-e2e/tribune.spec.ts) covers draft opening and closure, empty data, score corrections, unrelated cached data, and season rollover. The [Rules browser suite](../tests-e2e/rules.spec.ts) covers CMS rendering, unavailable content, and rules cache expiration. Follow the [browser test instructions](../README.md#browser-tests) to run them.

The [Standings browser suite](../tests-e2e/standings.spec.ts) checks standings loading and layout, playoff publication, and champion selection. It warms standings, playoffs, and Trybuna before changing fixture data. Expiring `playoffSchedule` refreshes the final and champion together while standings and the Trybuna champion stay cached. Expiring `standings` then refreshes the standings independently.
