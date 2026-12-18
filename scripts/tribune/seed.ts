import type {
    DraftScenarioType,
    SeedCollection,
    SeedLogosType
} from '@/scripts/tribune/seed-data';
import type { Db, Document, Filter, ObjectId } from 'mongodb';

import { randomBytes } from 'node:crypto';
import { readFile, rename, writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import { parseArgs } from 'node:util';

import { BlobNotFoundError, head, put } from '@vercel/blob';
import { hash } from 'bcrypt-ts';
import { MongoClient, MongoError } from 'mongodb';
import { z } from 'zod';

import { userZodSchema } from '@/db/models/user';
import {
    baselineSchema,
    buildSeedCollections,
    draftScenarioSchema,
    fileDigest,
    fixtureCollections,
    getLogoBlobPathname,
    logosSchema
} from '@/scripts/tribune/seed-data';
import { toBlobImagePath } from '@/utils/blob-image.utils';
import { PUBLIC_BLOB_HOST_SUFFIX } from '@/utils/utils.constants';

const commands = z.enum([
    'preview',
    'upload-logos',
    'seed',
    'reset',
    'migrate-logo-paths'
]);
const defaultBaselineDirectory = 'docs/plans/trybuna-dev';

function requireEnv(name: string): string {
    const value = process.env[name];
    if (!value) {
        throw new Error(`Set ${name} for the selected DEV target`);
    }
    return value;
}

function readPublicBlobHost() {
    const host = requireEnv('TRYBUNA_BLOB_HOST').toLowerCase();
    const storeId = host.slice(0, -PUBLIC_BLOB_HOST_SUFFIX.length);
    if (
        !host.endsWith(PUBLIC_BLOB_HOST_SUFFIX) ||
        !/^[a-z0-9]+$/.test(storeId)
    ) {
        throw new Error(
            'TRYBUNA_BLOB_HOST must be the hostname of the public DEV Blob store'
        );
    }
    return host;
}

function blobUrl(host: string, digest: string) {
    return `https://${host}/${getLogoBlobPathname(digest)}`;
}

async function readLogo(directory: string, logo: SeedLogosType[number]) {
    const file = `logos/${logo.sha256}.webp`;
    if (logo.file !== file) {
        throw new Error(`Logo manifest file must be ${file}`);
    }
    const bytes = await readFile(join(directory, file));
    if (fileDigest(bytes) !== logo.sha256) {
        throw new Error(`Logo checksum mismatch: ${file}`);
    }
    return bytes;
}

async function uploadLogos(
    directory: string,
    logos: SeedLogosType,
    host: string
) {
    const token = requireEnv('TRYBUNA_BLOB_TOKEN');
    const storeId = host.slice(0, -PUBLIC_BLOB_HOST_SUFFIX.length);
    const [provider, service, permission, tokenStore] = token.split('_');
    if (
        provider !== 'vercel' ||
        service !== 'blob' ||
        permission !== 'rw' ||
        tokenStore?.toLowerCase() !== storeId
    ) {
        throw new Error(
            'TRYBUNA_BLOB_TOKEN does not belong to TRYBUNA_BLOB_HOST'
        );
    }

    for (const logo of logos) {
        const url = blobUrl(host, logo.sha256);
        const pathname = getLogoBlobPathname(logo.sha256);
        const bytes = await readLogo(directory, logo);
        try {
            await head(pathname, { token });
        } catch (error) {
            if (!(error instanceof BlobNotFoundError)) {
                throw error;
            }
            const result = await put(pathname, bytes, {
                access: 'public',
                token,
                contentType: 'image/webp',
                addRandomSuffix: false,
                allowOverwrite: false
            });
            if (result.url !== url) {
                throw new Error(
                    `Blob returned an unexpected URL for ${pathname}`
                );
            }
        }
        logo.url = url;
    }

    const manifest = join(directory, 'logos.json');
    const temporary = `${manifest}.${process.pid}.tmp`;
    await writeFile(temporary, `${JSON.stringify(logos, null, 2)}\n`, {
        mode: 0o600
    });
    await rename(temporary, manifest);
    console.log(`Resolved ${logos.length} logo URLs on ${host}.`);
}

async function assertNoConflicts(db: Db, collections: SeedCollection[]) {
    const {
        users,
        seasons,
        groups,
        history,
        historyTeams,
        historyChampionCollections,
        exclusiveCollections
    } = fixtureCollections;

    for (const { name, documents } of collections) {
        let matches: Filter<Document>;
        let message = `${name} already contains a record from outside this fixture`;

        if (exclusiveCollections.includes(name)) {
            matches = {};
        } else if (name === seasons) {
            matches = {
                $or: [
                    { isCurrentSeason: true },
                    { name: { $in: documents.map(document => document.name) } }
                ]
            };
            message =
                'The target already has a current season or a matching season name outside this fixture';
        } else if (name === users) {
            matches = {
                $or: [
                    {
                        username: {
                            $in: documents.map(document => document.username)
                        }
                    },
                    {
                        email: {
                            $in: documents.map(document => document.email)
                        }
                    }
                ]
            };
            message =
                'The target already has a username or email from this fixture under a different ID';
        } else if (name === groups || name === history) {
            const key = name === groups ? 'groupName' : 'season';
            matches = {
                [key]: { $in: documents.map(document => document[key]) }
            };
            message = `${name} has a matching ${key} under a different ID`;
        } else if (name === historyTeams && documents.length > 0) {
            matches = {
                $or: documents.map(document => {
                    return {
                        historyId: document.historyId,
                        name: document.name,
                        coachName: document.coachName
                    };
                })
            };
            message = `${name} has a matching team snapshot under a different ID`;
        } else if (historyChampionCollections.includes(name)) {
            matches = {
                season: { $in: documents.map(document => document.season) }
            };
            message = `${name} already contains a champion outside this fixture for an imported season`;
        } else {
            continue;
        }

        const conflict = await db
            .collection(name)
            .findOne(
                {
                    ...matches,
                    _id: { $nin: documents.map(document => document._id) }
                },
                { projection: { _id: 1 } }
            );
        if (conflict) {
            throw new Error(message);
        }
    }
}

async function preparePasswords(users: SeedCollection, db: Db, reset: boolean) {
    const password = process.env.TRYBUNA_SEED_PASSWORD;
    if (password !== undefined) {
        userZodSchema.shape.password.parse(password);
    }
    const existing = reset
        ? []
        : await db
              .collection(users.name)
              .find(
                  { _id: { $in: users.documents.map(user => user._id) } },
                  { projection: { _id: 1 } }
              )
              .toArray();
    const existingIds = new Set(existing.map(user => user._id.toHexString()));
    const passwords = new Map<string, string>();
    for (const user of users.documents) {
        const id = user._id.toHexString();
        if (!existingIds.has(id)) {
            const initialPassword =
                password ?? `Aa0!${randomBytes(24).toString('hex')}`;
            passwords.set(id, await hash(initialPassword, 12));
        }
    }
    return passwords;
}

async function seedDatabase(
    db: Db,
    collections: SeedCollection[],
    reset: boolean
) {
    if (!reset) {
        await assertNoConflicts(db, collections);
    }
    const users = collections.find(
        collection => collection.name === fixtureCollections.users
    )!;
    const passwords = await preparePasswords(users, db, reset);
    if (reset) {
        await db.dropDatabase();
    }

    for (const { name, documents } of collections) {
        const collection = db.collection(name);
        if (name === users.name) {
            await collection.bulkWrite(
                documents.map(({ _id, ...fields }) => {
                    const password = passwords.get(_id.toHexString());
                    return {
                        updateOne: {
                            filter: { _id },
                            update: {
                                $set: fields,
                                ...(password && {
                                    $setOnInsert: {
                                        password,
                                        isAdmin: false,
                                        bio: '',
                                        cabinetTrophy: []
                                    }
                                })
                            },
                            upsert: password !== undefined
                        }
                    };
                })
            );
        } else if (documents.length) {
            await collection.bulkWrite(
                documents.map(document => {
                    return {
                        replaceOne: {
                            filter: { _id: document._id },
                            replacement: document,
                            upsert: true
                        }
                    };
                })
            );
        }
    }
}

async function planLogoPathMigration(
    db: Db,
    collections: SeedCollection[],
    logos: SeedLogosType
) {
    const pathsByUrl = new Map<string, string>();
    for (const logo of logos) {
        if (logo.url) {
            pathsByUrl.set(
                logo.url,
                toBlobImagePath(getLogoBlobPathname(logo.sha256))
            );
        }
    }

    return Promise.all(
        collections
            .filter(({ name }) => {
                return (
                    name === fixtureCollections.users ||
                    name === fixtureCollections.historyTeams
                );
            })
            .map(async ({ name, documents }) => {
                const collection = db.collection(name);
                const records = await collection
                    .find<{ _id: ObjectId; logoUrl: string }>(
                        {
                            _id: {
                                $in: documents.map(document => document._id)
                            },
                            logoUrl: { $in: [...pathsByUrl.keys()] }
                        },
                        { projection: { logoUrl: 1 } }
                    )
                    .toArray();
                const writes = records.flatMap(record => {
                    const logoUrl = pathsByUrl.get(record.logoUrl);
                    return logoUrl
                        ? [
                              {
                                  updateOne: {
                                      filter: {
                                          _id: record._id,
                                          logoUrl: record.logoUrl
                                      },
                                      update: { $set: { logoUrl } }
                                  }
                              }
                          ]
                        : [];
                });
                return { collection, writes };
            })
    );
}

async function run() {
    const { values, positionals } = parseArgs({
        allowPositionals: true,
        options: {
            baseline: { type: 'string', default: defaultBaselineDirectory },
            scenario: { type: 'string', default: 'legacy' },
            'confirm-disposable-database': { type: 'string' },
            apply: { type: 'boolean', default: false }
        }
    });
    const command = commands.parse(positionals[0] ?? 'preview');
    if (
        positionals.length > 1 ||
        (command !== 'reset' && values['confirm-disposable-database']) ||
        (command !== 'migrate-logo-paths' && values.apply)
    ) {
        throw new Error(
            'Usage: npm run seed:tribune -- <preview|upload-logos|seed|reset|migrate-logo-paths> [--baseline dir] [--scenario legacy|closed|megaliga|playoff] [--apply for migrate-logo-paths]'
        );
    }
    const scenario: DraftScenarioType = draftScenarioSchema.parse(
        values.scenario
    );
    const directory = values.baseline;
    const [baselineText, manifestText] = await Promise.all([
        readFile(join(directory, 'baseline.json'), 'utf8'),
        readFile(join(directory, 'logos.json'), 'utf8')
    ]);
    const baseline = baselineSchema.parse(JSON.parse(baselineText));
    const logos = logosSchema.parse(JSON.parse(manifestText));
    const {
        collections,
        issues,
        missingUrls,
        currentSeason,
        dates,
        draftWindows
    } = buildSeedCollections(baseline, logos, scenario);
    const logoChecks = await Promise.allSettled(
        logos.map(logo => readLogo(directory, logo))
    );
    const logoIssues = logoChecks.flatMap((result, index) => {
        if (result.status === 'fulfilled') {
            return [];
        }
        return [`Missing or invalid prepared logo: ${logos[index].file}`];
    });
    const database =
        command === 'seed' ||
        command === 'reset' ||
        command === 'migrate-logo-paths'
            ? requireEnv('TRYBUNA_DB_NAME')
            : undefined;
    console.log(
        JSON.stringify(
            {
                command,
                database,
                currentSeason,
                draftScenario: scenario,
                draftWindows,
                counts: Object.fromEntries(
                    collections.map(collection => [
                        collection.name,
                        collection.documents.length
                    ])
                ),
                ...(command === 'preview' && {
                    standings: collections
                        .find(
                            collection =>
                                collection.name === fixtureCollections.standings
                        )
                        ?.documents.map(
                            ({ place, points, balance, totalScore }) => {
                                return { place, points, balance, totalScore };
                            }
                        )
                }),
                publishedRounds: {
                    regularSeason: Object.keys(dates.regularSeason).map(Number),
                    playoff: Object.keys(dates.playoff).map(Number)
                },
                fieldConversions: [
                    'Legacy IDs → stable MongoDB ObjectIds',
                    'WordPress login → username and coach name',
                    'Completed round order → synthetic UTC publication dates',
                    'Legacy logo references → app-relative /media/ paths to content-addressed WebP'
                ],
                unresolvedReferences: issues,
                logoFileIssues: logoIssues,
                logosAwaitingBlobUrls: missingUrls
            },
            null,
            2
        )
    );
    if (issues.length || logoIssues.length) {
        throw new Error(
            'Resolve the reported baseline issues before continuing'
        );
    }

    if (command === 'preview') {
        return;
    }
    if (command === 'upload-logos') {
        await uploadLogos(directory, logos, readPublicBlobHost());
        return;
    }

    const confirm = values['confirm-disposable-database'];
    if (command === 'reset' && !confirm) {
        console.log(
            `Reset preview. Providing --confirm-disposable-database ${database} will clear the entire database before restoring this baseline.`
        );
        return;
    }
    if (command === 'reset' && confirm !== database) {
        throw new Error(
            'Reset confirmation must exactly match TRYBUNA_DB_NAME'
        );
    }

    const host = readPublicBlobHost();
    if (logos.some(logo => logo.url !== blobUrl(host, logo.sha256))) {
        throw new Error(
            'Resolve all logos in the configured DEV Blob store before seeding'
        );
    }
    if (
        !database ||
        !/^[a-zA-Z0-9_-]+$/.test(database) ||
        ['admin', 'config', 'local'].includes(database.toLowerCase())
    ) {
        throw new Error(
            'TRYBUNA_DB_NAME must identify an application database'
        );
    }

    const client = new MongoClient(requireEnv('TRYBUNA_MONGODB_URI'), {
        serverSelectionTimeoutMS: 5000
    });
    try {
        await client.connect();
        if (command === 'migrate-logo-paths') {
            const migrations = await planLogoPathMigration(
                client.db(database),
                collections,
                logos
            );
            for (const { collection, writes } of migrations) {
                console.log(
                    `${collection.collectionName}: ${writes.length} logo paths eligible for conversion`
                );
                if (values.apply && writes.length > 0) {
                    const result = await collection.bulkWrite(writes);
                    console.log(
                        `${collection.collectionName}: ${result.modifiedCount} logo paths converted`
                    );
                }
            }
            return;
        }

        await seedDatabase(
            client.db(database),
            collections,
            command === 'reset'
        );
        console.log(`Restored the ${scenario} scenario in ${database}.`);
    } finally {
        await client.close();
    }
}

run().catch((error: unknown) => {
    if (error instanceof z.ZodError) {
        console.error(
            'Invalid input:',
            error.issues
                .map(issue => issue.path.join('.') || issue.message)
                .join(', ')
        );
    } else if (error instanceof MongoError) {
        console.error(
            'MongoDB operation failed.',
            error.name,
            error.code ?? ''
        );
    } else {
        console.error(
            error instanceof Error ? error.message : 'Tribune seed failed.'
        );
    }
    process.exitCode = 1;
});
