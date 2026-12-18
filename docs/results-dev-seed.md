# Results schedule seed for DEV

The seed creates Editor.js schedules for two rounds. It keeps any existing CMS
record for each stage and round.

| DEV page                     | Schedule source                                                                                          |
| ---------------------------- | -------------------------------------------------------------------------------------------------------- |
| `/wyniki/megaliga/kolejka/1` | [Legacy Megaliga round 1](https://megaliga.eu/megaliga/kolejka-i/)                                       |
| `/wyniki/playoffs/kolejka/1` | [2026 PGE Ekstraliga first semifinal games](https://ekstraliga.pl/services/terminarz-i-wyniki/pgee/2026) |

Run from the repository root with `.env.local` configured for
`db-megaliga-next-dev` using the app's `USER_DB`, `PASSWORD_DB`, and `DB_NAME`.

```sh
node --env-file=.env.local --conditions=react-server --import tsx scripts/results/seed-schedule.ts
```

Open either page in the app connected to the same DEV database. For a fresh
build, run the seed before building. If the running DEV app has already cached
the schedule, send `scores-cms` to its authenticated maintenance route, then
reload the page.

```sh
curl --fail -X POST "$DEV_APP_URL/api/revalidate" \
  -H "Authorization: Bearer $CACHE_REVALIDATE_TOKEN" \
  -d scores-cms
```

Set `DEV_APP_URL` to the DEV app origin and use the `CACHE_REVALIDATE_TOKEN`
configured for that app. See [service and cache conventions](services-and-cache.md#invalidation-entry-points).
