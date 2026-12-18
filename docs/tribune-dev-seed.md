# Tribune DEV seed

The seed imports the sample data used by Trybuna. It includes the current
champions and their histories, the regular-season and playoff schedules and
saved totals, current standings, and the draft configuration and orders.

## Prepare and review the baseline

Run these commands from the repository root. Conversion requires `uv`, Python,
and `cwebp`. The conversion script pins its SQL parser and reads the MySQL
export without running its SQL.

```sh
uv run scripts/tribune/convert.py \
  --dump docs/plans/megaliga_30112026.sql \
  --source-logos docs/plans/trybuna-legacy-logos/source-manifest.json \
  --output docs/plans/trybuna-dev
npm run seed:tribune -- preview
```

The converter saves `baseline.json`, `logos.json`, and the prepared WebP files
in `docs/plans/trybuna-dev/`. Keep that directory local. It contains user emails
from the export. Preview reports counts, reference and image issues, publication
coverage, and standings place, points, balance, and total score without printing
account data or connecting to a service.
To reuse the baseline, keep the files and start at preview.

Season, team, and schedule IDs are derived from their source identifiers.
Publication dates in DEV are synthetic UTC timestamps. The first regular-season
round gets January 1 at 00:01 in the current season year, and the remaining
regular-season and playoff rounds advance one minute per round. Each round
with both scores for every expected team is marked calculated. The sample
includes match totals for Trybuna. The seed includes all twelve league teams in
the current standings and calculates their totals from regular-season matches
with a first-team score, regardless of publication. Player statistics require
calculation data outside this import.

## Upload logos and seed DEV

Configure a dedicated public DEV Blob store and a DEV MongoDB target in an
ignored local env file such as `.env.trybuna.local`:

| Variable                | Value                                                   |
| ----------------------- | ------------------------------------------------------- |
| `TRYBUNA_BLOB_HOST`     | Hostname of the public DEV Blob store                   |
| `TRYBUNA_BLOB_TOKEN`    | Read-write token for the same store, needed for uploads |
| `TRYBUNA_MONGODB_URI`   | MongoDB connection string for the DEV cluster           |
| `TRYBUNA_DB_NAME`       | Exact DEV database name                                 |
| `TRYBUNA_SEED_PASSWORD` | Optional password for newly inserted DEV users          |

```sh
node --env-file=.env.trybuna.local --import tsx scripts/tribune/seed.ts upload-logos
node --env-file=.env.trybuna.local --import tsx scripts/tribune/seed.ts seed
```

The upload command writes the public URLs into the local logo manifest. It uses
a path based on each WebP's checksum, so reruns reuse existing uploaded logos.
The seed verifies the saved URLs against the configured Blob store and writes
app-relative logo paths such as `/media/team-logos/<sha256>.webp` to MongoDB.
Set `BLOB_STORE_ID` in the Next.js environment before building so the
`/media/` route uses the same store. The build requires this setting.
The seed shares the user model's bcrypt
settings for new accounts. With no configured seed password, it generates a
random password for each new account and stores only the resulting hash.
Rerunning the seed preserves passwords on existing fixture accounts.

Seed reruns update the records identified by the baseline's IDs and preserve
unrelated records. The seed stops before writing if a schedule, the current
standings, or a draft order contains rows outside the fixture. Conflicting
singletons, current seasons, participants, league groups, archived team
snapshots, and champion records also stop the seed. Review the conflicting
data or use a dedicated scenario database.

## Convert logo paths in existing DEV data

After deploying the rewrite, check that a known `/media/team-logos/` URL returns
the image on the DEV domain. Run the migration command in preview mode.

```sh
node --env-file=.env.trybuna.local --import tsx scripts/tribune/seed.ts migrate-logo-paths
```

Add `--apply` to update the reported records. The migration changes only the
logo field on fixture users and archived teams whose current URL matches a
public Blob URL in the manifest. Run the preview again to confirm there are
no remaining matches.

## Select or reset a draft scenario

Use `--scenario closed`, `--scenario megaliga`, or `--scenario playoff` to set the
draft windows. The default `legacy` uses the values in the export. Each mode
uses the same schedule and draft-order rows.

```sh
node --env-file=.env.trybuna.local --import tsx scripts/tribune/seed.ts seed --scenario closed
```

For a disposable scenario database, run `reset` with that database configured
as `TRYBUNA_DB_NAME`. Start with a preview of the same reset and scenario.
To apply it, pass `--confirm-disposable-database <name>` with the exact database
name printed in the preview. The reset validates the baseline before dropping
the entire database and restoring the selected scenario.

```sh
node --env-file=.env.trybuna.local --import tsx scripts/tribune/seed.ts reset --scenario closed
```

Use `--baseline <directory>` to select another saved baseline+logo directory.

Run the initial import before the first Trybuna page read. For a reseed of an
active deployment with caching enabled, invalidate the `public-data` tag
through the authenticated maintenance flow when available, or wait for the
configured cache revalidation. A normal page reload does not invalidate the
server cache.
