import type { Document } from 'mongodb';
import type { Model } from 'mongoose';

import { createHash } from 'node:crypto';

import { ObjectId } from 'mongodb';
import { z } from 'zod';

import {
    MAX_PLAYOFF_ROUND,
    MAX_REGULAR_SEASON_ROUND,
    MIN_PLAYOFF_ROUND,
    MIN_REGULAR_SEASON_ROUND
} from '@/db/db.constants';
import ChampionModel, { championZodSchema } from '@/db/models/champion';
import ChampionGrandPrixModel, {
    championGrandPrixZodSchema
} from '@/db/models/champion-grand-prix';
import DraftOpsModel, { draftOpsZodSchema } from '@/db/models/draft/draft-ops';
import DraftOrderDolceModel, {
    draftOrderDolceZodSchema
} from '@/db/models/draft/draft-order-dolce';
import DraftOrderGabbanaModel, {
    draftOrderGabbanaZodSchema
} from '@/db/models/draft/draft-order-gabbana';
import DraftOrderPlayoffModel, {
    draftOrderPlayoffZodSchema
} from '@/db/models/draft/draft-order-playoff';
import ScheduleModel, { scheduleZodSchema } from '@/db/models/games/schedule';
import SchedulePlayoffModel, {
    schedulePlayoffZodSchema
} from '@/db/models/games/schedule-playoff';
import HistoryModel, { historyZodSchema } from '@/db/models/history/history';
import HistoryChampionModel, {
    historyChampionZodSchema
} from '@/db/models/history/history-champion';
import HistoryGrandPrixChampionModel, {
    historyGrandPrixChampionZodSchema
} from '@/db/models/history/history-grand-prix-champion';
import HistoryTeamModel, {
    historyTeamZodSchema
} from '@/db/models/history/history-team';
import LigueGroupsModel, {
    ligueGroupsZodSchema
} from '@/db/models/ligue-groups';
import SeasonOpsModel, { seasonOpsZodSchema } from '@/db/models/season-ops';
import UserModel, { userZodSchema } from '@/db/models/user';
import { toBlobImagePath } from '@/utils/blob-image.utils';

const legacyId = z.string().regex(/^\d+(?::\d+)?$/);
const source = { sourceId: legacyId };
const teamSchema = userZodSchema.omit({
    password: true,
    passwordResetObj: true,
    groupName: true,
    bio: true,
    cabinetTrophy: true,
    isAdmin: true
});
const scheduledMatch = {
    ...source,
    userOneId: legacyId,
    userTwoId: legacyId
};
const draftOrderSchema = z.object({
    ...source,
    userId: legacyId,
    draftOrder: z.int().positive(),
    group: z.enum(['dolce', 'gabbana', 'playoff'])
});
const championSourceSchema = z.object({ ...source, userId: legacyId });

export const baselineSchema = z.object({
    version: z.literal(1),
    seasons: z
        .array(
            seasonOpsZodSchema
                .pick({
                    name: true,
                    isCurrentSeason: true,
                    numberOfGroups: true,
                    showGroupNames: true
                })
                .extend({ ...source, name: z.string().regex(/^\d{4}$/) })
        )
        .min(1),
    groups: z.array(ligueGroupsZodSchema.extend(source)).min(1),
    teams: z
        .array(teamSchema.extend({ ...source, groupName: legacyId }))
        .min(1),
    matches: z
        .array(
            scheduleZodSchema.extend({
                ...scheduledMatch,
                ligueGroupsId: legacyId,
                roundNumber: z
                    .int()
                    .min(MIN_REGULAR_SEASON_ROUND)
                    .max(MAX_REGULAR_SEASON_ROUND)
            })
        )
        .min(1),
    playoffMatches: z
        .array(
            schedulePlayoffZodSchema.extend({
                ...scheduledMatch,
                roundNumber: z
                    .int()
                    .min(MIN_PLAYOFF_ROUND)
                    .max(MAX_PLAYOFF_ROUND)
            })
        )
        .min(1),
    champion: championSourceSchema,
    grandPrixChampion: championSourceSchema,
    historySeasons: z.array(legacyId),
    historyTeams: z.array(
        historyTeamZodSchema.extend({
            ...source,
            historyId: legacyId
        })
    ),
    historyChampions: z.array(
        z.object({
            ...source,
            season: legacyId,
            teamId: legacyId,
            competition: z.enum(['megaliga', 'grandPrix'])
        })
    ),
    draft: draftOpsZodSchema.extend(source),
    draftOrder: z.array(draftOrderSchema)
});

export const logosSchema = z
    .array(
        z.object({
            legacyUrls: z.array(z.url()).min(1),
            sourceFile: z.string().min(1),
            sourceSha256: z.hash('sha256'),
            file: z.string(),
            sha256: z.hash('sha256'),
            url: z.url().optional()
        })
    )
    .min(1);

export const draftScenarioSchema = z.enum([
    'legacy',
    'closed',
    'megaliga',
    'playoff'
]);

export type BaselineType = z.infer<typeof baselineSchema>;
export type SeedLogosType = z.infer<typeof logosSchema>;
export type DraftScenarioType = z.infer<typeof draftScenarioSchema>;
export type SeedDocument = Document & { _id: ObjectId };
export type SeedCollection = { name: string; documents: SeedDocument[] };

const DRAFT_MODELS = {
    dolce: [DraftOrderDolceModel, draftOrderDolceZodSchema],
    gabbana: [DraftOrderGabbanaModel, draftOrderGabbanaZodSchema],
    playoff: [DraftOrderPlayoffModel, draftOrderPlayoffZodSchema]
} as const;

export const fixtureCollections = {
    users: UserModel.collection.name,
    seasons: SeasonOpsModel.collection.name,
    groups: LigueGroupsModel.collection.name,
    history: HistoryModel.collection.name,
    historyTeams: HistoryTeamModel.collection.name,
    historyChampionCollections: [
        HistoryChampionModel.collection.name,
        HistoryGrandPrixChampionModel.collection.name
    ],
    exclusiveCollections: [
        ChampionModel.collection.name,
        ChampionGrandPrixModel.collection.name,
        DraftOpsModel.collection.name,
        ScheduleModel.collection.name,
        SchedulePlayoffModel.collection.name,
        ...Object.values(DRAFT_MODELS).map(([model]) => model.collection.name)
    ]
};

export function fileDigest(bytes: Buffer): string {
    return createHash('sha256').update(bytes).digest('hex');
}

export function getLogoBlobPathname(digest: string): string {
    return `team-logos/${digest}.webp`;
}

function stableId(collection: string, sourceId: string): string {
    return createHash('sha256')
        .update(`megaliga:trybuna-dev:v1:${collection}:${sourceId}`)
        .digest('hex')
        .slice(0, 24);
}

function buildFixtureCollection<T extends object>(
    model: Pick<Model<T>, 'collection' | 'castObject'>,
    schema: z.ZodType<T>,
    rows: ({ sourceId: string } & Record<string, unknown>)[]
): SeedCollection {
    const name = model.collection.name;
    return {
        name,
        documents: rows.map(row => {
            const parsed = schema.safeParse(row);
            if (!parsed.success) {
                const paths = parsed.error.issues.map(issue =>
                    issue.path.join('.')
                );
                throw new Error(
                    `${name} source ID ${row.sourceId}: invalid ${paths.join(', ')}`
                );
            }
            return {
                ...model.castObject(parsed.data),
                _id: new ObjectId(stableId(name, row.sourceId))
            };
        })
    };
}

function assertUnique(values: string[], label: string) {
    if (new Set(values).size !== values.length) {
        throw new Error(`Duplicate ${label} in the baseline`);
    }
}

function getPublication(baseline: BaselineType, year: number) {
    const stages = [
        {
            name: 'regularSeason',
            firstRound: MIN_REGULAR_SEASON_ROUND,
            lastRound: MAX_REGULAR_SEASON_ROUND,
            matches: baseline.matches,
            teams: baseline.teams.map(team => team.sourceId)
        },
        {
            name: 'playoff',
            firstRound: MIN_PLAYOFF_ROUND,
            lastRound: MAX_PLAYOFF_ROUND,
            matches: baseline.playoffMatches,
            teams: baseline.teams
                .filter(team => team.reachedPlayoff)
                .map(team => team.sourceId)
        }
    ] as const;
    const dates = {
        regularSeason: {} as Record<number, Date>,
        playoff: {} as Record<number, Date>
    };
    const flags = {
        regularSeason: {} as Record<number, boolean>,
        playoff: {} as Record<number, boolean>
    };
    let position = 0;
    for (const stage of stages) {
        for (
            let round = stage.firstRound;
            round <= stage.lastRound;
            round += 1
        ) {
            position += 1;
            const matches = stage.matches.filter(
                match => match.roundNumber === round
            );
            const teams = new Set(
                matches.flatMap(match => [match.userOneId, match.userTwoId])
            );
            const complete =
                matches.length > 0 &&
                matches.length * 2 === stage.teams.length &&
                teams.size === stage.teams.length &&
                stage.teams.every(team => teams.has(team)) &&
                matches.every(
                    match =>
                        match.userOneScore !== undefined &&
                        match.userTwoScore !== undefined
                );
            flags[stage.name][round] = complete;
            if (complete) {
                dates[stage.name][round] = new Date(
                    Date.UTC(year, 0, 1, 0, position)
                );
            }
        }
    }
    return { flags, dates };
}

export function buildSeedCollections(
    baseline: BaselineType,
    logos: SeedLogosType,
    scenario: DraftScenarioType
) {
    const currentSeasons = baseline.seasons.filter(
        season => season.isCurrentSeason
    );
    if (currentSeasons.length !== 1) {
        throw new Error('Expected exactly one current season in the baseline');
    }
    const current = currentSeasons[0];
    const { flags, dates } = getPublication(baseline, Number(current.name));
    assertUnique(
        baseline.seasons.map(season => season.name),
        'season names'
    );
    assertUnique(
        baseline.groups.map(group => group.groupName),
        'group names'
    );
    assertUnique(
        baseline.teams.map(team => team.username),
        'usernames'
    );
    assertUnique(
        baseline.teams.map(team => team.email),
        'user emails'
    );
    assertUnique(
        logos.flatMap(logo => logo.legacyUrls),
        'logo aliases'
    );
    const logosByUrl = new Map(
        logos.flatMap(logo => {
            return logo.legacyUrls.map(url => [url, logo] as const);
        })
    );
    const historyById = new Map(
        baseline.historyTeams.map(team => [team.sourceId, team])
    );
    const references = {
        [fixtureCollections.users]: new Set(
            baseline.teams.map(team => team.sourceId)
        ),
        [fixtureCollections.groups]: new Set(
            baseline.groups.map(group => group.sourceId)
        ),
        [fixtureCollections.seasons]: new Set(
            baseline.seasons.map(season => season.sourceId)
        ),
        [fixtureCollections.history]: new Set(baseline.historySeasons)
    };
    const issues: string[] = [];
    const missingUrls = new Set<string>();

    function resolveFixtureReference(
        target: string,
        sourceId: string,
        field: string
    ): string {
        if (!references[target]?.has(sourceId)) {
            issues.push(`${field} → missing ${target} source ID ${sourceId}`);
        }
        return stableId(target, sourceId);
    }

    function resolveLogoPath(url: string, field: string): string {
        const logo = logosByUrl.get(url);
        if (!logo) {
            issues.push(`${field} → missing source logo ${url}`);
        } else if (!logo.url) {
            missingUrls.add(logo.sha256);
        }
        return logo ? toBlobImagePath(getLogoBlobPathname(logo.sha256)) : url;
    }

    const schedule = (
        match:
            | BaselineType['matches'][number]
            | BaselineType['playoffMatches'][number]
    ) => {
        const label = `Round ${match.roundNumber} schedule ${match.sourceId}`;
        if (match.userOneId === match.userTwoId) {
            issues.push(`${label} → both sides reference the same user`);
        }
        return {
            ...match,
            userOneId: resolveFixtureReference(
                fixtureCollections.users,
                match.userOneId,
                `${label}.userOneId`
            ),
            userTwoId: resolveFixtureReference(
                fixtureCollections.users,
                match.userTwoId,
                `${label}.userTwoId`
            )
        };
    };

    const historyChampions = baseline.historyChampions.map(champion => {
        const snapshot = historyById.get(champion.teamId);
        if (snapshot?.historyId !== champion.season) {
            issues.push(
                `History champion ${champion.competition}/${champion.sourceId} → missing team snapshot in season ${champion.season}`
            );
        }
        return {
            ...champion,
            season: resolveFixtureReference(
                fixtureCollections.seasons,
                champion.season,
                'History champion.season'
            ),
            teamId: stableId(HistoryTeamModel.collection.name, champion.teamId)
        };
    });

    const draft =
        scenario === 'legacy'
            ? baseline.draft
            : {
                  ...baseline.draft,
                  draftWindowOpen: scenario === 'megaliga',
                  playoffDraftWindowOpen: scenario === 'playoff'
              };
    if (draft.draftWindowOpen && draft.playoffDraftWindowOpen) {
        issues.push('DraftOps has both draft windows open');
    }

    const collections = [
        buildFixtureCollection(
            LigueGroupsModel,
            ligueGroupsZodSchema,
            baseline.groups
        ),
        buildFixtureCollection(
            UserModel,
            teamSchema.extend({ groupName: userZodSchema.shape.groupName }),
            baseline.teams.map(team => {
                return {
                    ...team,
                    groupName: resolveFixtureReference(
                        fixtureCollections.groups,
                        team.groupName,
                        `User ${team.sourceId}.groupName`
                    ),
                    logoUrl: resolveLogoPath(
                        team.logoUrl,
                        `User ${team.sourceId}.logoUrl`
                    )
                };
            })
        ),
        buildFixtureCollection(
            ScheduleModel,
            scheduleZodSchema,
            baseline.matches.map(match => {
                return {
                    ...schedule(match),
                    ligueGroupsId: resolveFixtureReference(
                        fixtureCollections.groups,
                        match.ligueGroupsId,
                        `Schedule ${match.sourceId}.ligueGroupsId`
                    )
                };
            })
        ),
        buildFixtureCollection(
            SchedulePlayoffModel,
            schedulePlayoffZodSchema,
            baseline.playoffMatches.map(schedule)
        ),
        buildFixtureCollection(
            SeasonOpsModel,
            seasonOpsZodSchema,
            baseline.seasons.map(season => {
                const isCurrent = season.isCurrentSeason;
                return {
                    ...season,
                    isScoreCalculatded: isCurrent ? flags.regularSeason : {},
                    isScoreCalculatdedPlayoff: isCurrent ? flags.playoff : {},
                    firstPublishedAt: isCurrent ? dates : undefined
                };
            })
        ),
        buildFixtureCollection(ChampionModel, championZodSchema, [
            {
                ...baseline.champion,
                userId: resolveFixtureReference(
                    fixtureCollections.users,
                    baseline.champion.userId,
                    'Champion.userId'
                )
            }
        ]),
        buildFixtureCollection(
            ChampionGrandPrixModel,
            championGrandPrixZodSchema,
            [
                {
                    ...baseline.grandPrixChampion,
                    userId: resolveFixtureReference(
                        fixtureCollections.users,
                        baseline.grandPrixChampion.userId,
                        'ChampionGrandPrix.userId'
                    )
                }
            ]
        ),
        buildFixtureCollection(
            HistoryModel,
            historyZodSchema.pick({ season: true }),
            baseline.historySeasons.map(sourceId => {
                return {
                    sourceId,
                    season: resolveFixtureReference(
                        fixtureCollections.seasons,
                        sourceId,
                        'History.season'
                    )
                };
            })
        ),
        buildFixtureCollection(
            HistoryTeamModel,
            historyTeamZodSchema,
            baseline.historyTeams.map(team => {
                return {
                    ...team,
                    historyId: resolveFixtureReference(
                        fixtureCollections.history,
                        team.historyId,
                        `HistoryTeam ${team.sourceId}.historyId`
                    ),
                    logoUrl: resolveLogoPath(
                        team.logoUrl,
                        `HistoryTeam ${team.sourceId}.logoUrl`
                    )
                };
            })
        ),
        buildFixtureCollection(
            HistoryChampionModel,
            historyChampionZodSchema,
            historyChampions.filter(
                champion => champion.competition === 'megaliga'
            )
        ),
        buildFixtureCollection(
            HistoryGrandPrixChampionModel,
            historyGrandPrixChampionZodSchema,
            historyChampions.filter(
                champion => champion.competition === 'grandPrix'
            )
        ),
        ...Object.entries(DRAFT_MODELS).map(([group, [model, schema]]) => {
            const rows = baseline.draftOrder.filter(row => row.group === group);
            assertUnique(
                rows.map(row => String(row.draftOrder)),
                `${group} draft positions`
            );
            return buildFixtureCollection(
                model,
                schema,
                rows.map(row => {
                    return {
                        ...row,
                        userId: resolveFixtureReference(
                            fixtureCollections.users,
                            row.userId,
                            `${group} draft row ${row.sourceId}.userId`
                        )
                    };
                })
            );
        }),
        buildFixtureCollection(DraftOpsModel, draftOpsZodSchema, [draft])
    ];
    for (const { name, documents } of collections) {
        assertUnique(
            documents.map(document => document._id.toHexString()),
            `${name} source IDs`
        );
    }
    return {
        collections,
        issues,
        missingUrls: missingUrls.size,
        currentSeason: current.name,
        dates,
        draftWindows: {
            megaliga: draft.draftWindowOpen,
            playoff: draft.playoffDraftWindowOpen
        }
    };
}
