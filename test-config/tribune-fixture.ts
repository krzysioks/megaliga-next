import type { TribuneFixtureParamsType } from '@/test-config/tribune-fixture.types';
import type { Db } from 'mongodb';

import { ObjectId } from 'mongodb';

import ChampionModel from '@/db/models/champion';
import ChampionGrandPrixModel from '@/db/models/champion-grand-prix';
import DraftOpsModel from '@/db/models/draft/draft-ops';
import DraftOrderDolceModel from '@/db/models/draft/draft-order-dolce';
import DraftOrderGabbanaModel from '@/db/models/draft/draft-order-gabbana';
import DraftOrderPlayoffModel from '@/db/models/draft/draft-order-playoff';
import ScheduleModel from '@/db/models/games/schedule';
import SchedulePlayoffModel from '@/db/models/games/schedule-playoff';
import HistoryModel from '@/db/models/history/history';
import HistoryChampionModel from '@/db/models/history/history-champion';
import HistoryGrandPrixChampionModel from '@/db/models/history/history-grand-prix-champion';
import HistoryTeamModel from '@/db/models/history/history-team';
import LigueGroupsModel from '@/db/models/ligue-groups';
import SeasonOpsModel from '@/db/models/season-ops';
import UserModel from '@/db/models/user';
import { E2E_DATABASE_NAME, E2E_HOME_TEAM, E2E_TEAM_LOGO } from '@/test-config/e2e.constants';

function fixtureId(index: number) {
    return new ObjectId(
        `7e57000000000000${index.toString(16).padStart(8, '0')}`
    );
}

const groups = [
    { _id: fixtureId(1), groupName: 'dolce' },
    { _id: fixtureId(2), groupName: 'gabbana' }
];
const teams = [
    E2E_HOME_TEAM,
    'Baltic Rockets',
    'Copper Lions',
    'Dune Riders',
    'Elm Racers',
    'Forest Hawks',
    'Granite Wheels',
    'Harbor Bees',
    'Iron Wolves',
    'Juniper Foxes',
    'Kingfisher Aces',
    'Lake Comets'
].map((teamName, index) => {
    return {
        _id: fixtureId(index + 1),
        teamName,
        coachName: index === 1 ? 'Baltic Coach' : `Coach ${index + 1}`,
        username: `tribune-coach-${index + 1}`,
        email: `tribune-${index + 1}@example.test`,
        groupName: groups[index < 6 ? 0 : 1]._id,
        logoUrl: E2E_TEAM_LOGO
    };
});

export { teams as tribuneFixtureTeams };

const archivedSeasons = Array.from({ length: 8 }, (_, index) => ({
    _id: fixtureId(index + 1),
    name: String(2018 + index),
    numberOfGroups: 2
}));
const histories = archivedSeasons.map((season, index) => ({
    _id: fixtureId(index + 1),
    season: season._id
}));
const archivedTeams = histories.map((history, index) => ({
    _id: fixtureId(index + 1),
    historyId: history._id,
    name: `Archived Speedway ${archivedSeasons[index].name}`,
    coachName: `Archived Coach ${archivedSeasons[index].name}`,
    logoUrl: E2E_TEAM_LOGO
}));
const archivedWinners = archivedSeasons.map((season, index) => ({
    _id: fixtureId(index + 1),
    season: season._id,
    teamId: archivedTeams[index]._id
}));

const regularSeasonRound = 5;
const playoffRound = 4;
const roundFivePublication = new Date('2026-03-15T12:00:00Z');
const playoffPublication = new Date('2026-07-15T12:00:00Z');
const currentSeason = { _id: fixtureId(9), name: '2026', numberOfGroups: 2 };
const nextSeason = { _id: fixtureId(10), name: '2027', numberOfGroups: 2 };
const regularMatches = Array.from({ length: 6 }, (_, index) => ({
    _id: fixtureId(index + 1),
    roundNumber: regularSeasonRound,
    ligueGroupsId: groups[index < 3 ? 0 : 1]._id,
    userOneId: teams[index * 2]._id,
    userTwoId: teams[index * 2 + 1]._id,
    userOneScore: index === 0 ? 0 : 51 + index,
    userTwoScore: index === 0 ? 0 : 41 + index
}));
export const TRIBUNE_E2E_PLAYOFF_SCORES = {
    final: { userOneScore: 61, userTwoScore: 54 },
    thirdPlace: { userOneScore: 58, userTwoScore: 52 }
};

const playoffMatches = [
    { _id: fixtureId(1), stage: 'final', ...TRIBUNE_E2E_PLAYOFF_SCORES.final },
    {
        _id: fixtureId(2),
        stage: '3rdplace',
        ...TRIBUNE_E2E_PLAYOFF_SCORES.thirdPlace
    }
].map((match, index) => ({
    ...match,
    roundNumber: playoffRound,
    userOneId: teams[index * 2]._id,
    userTwoId: teams[index * 2 + 1]._id,
    userOneSeed: index * 2 + 1,
    userTwoSeed: index * 2 + 2
}));

function draftOrder(teamIndexes: number[]) {
    return Array.from({ length: 30 }, (_, index) => ({
        _id: fixtureId(index + 1),
        draftOrder: index + 1,
        userId: teams[teamIndexes[index % teamIndexes.length]]._id
    })).reverse();
}

const champion = { _id: fixtureId(1), userId: teams[2]._id };
const draftOpsId = fixtureId(1);

export async function seedTribuneFixture(params: TribuneFixtureParamsType) {
    const { database, scenario } = params;
    if (database.databaseName !== E2E_DATABASE_NAME) {
        throw new Error('Tribune fixtures require the dedicated E2E database.');
    }

    const showPlayoffResults = scenario === 'playoff';
    const collections = [
        { model: LigueGroupsModel, documents: groups },
        { model: UserModel, documents: teams },
        {
            model: SeasonOpsModel,
            documents: [
                ...archivedSeasons,
                {
                    ...currentSeason,
                    isCurrentSeason: true,
                    showGroupNames: scenario === 'megaliga',
                    isScoreCalculatded: { [regularSeasonRound]: true },
                    isScoreCalculatdedPlayoff: {
                        [playoffRound]: showPlayoffResults
                    },
                    firstPublishedAt: {
                        regularSeason: {
                            [regularSeasonRound]: roundFivePublication
                        },
                        playoff: { [playoffRound]: playoffPublication }
                    }
                },
                nextSeason
            ]
        },
        { model: ScheduleModel, documents: regularMatches },
        { model: SchedulePlayoffModel, documents: playoffMatches },
        { model: ChampionModel, documents: [champion] },
        {
            model: ChampionGrandPrixModel,
            documents: [{ ...champion, userId: teams[1]._id }]
        },
        { model: HistoryModel, documents: histories },
        { model: HistoryTeamModel, documents: archivedTeams },
        { model: HistoryChampionModel, documents: archivedWinners },
        {
            model: HistoryGrandPrixChampionModel,
            documents: archivedWinners.slice(-2)
        },
        {
            model: DraftOpsModel,
            documents: [
                {
                    _id: draftOpsId,
                    draftWindowOpen: scenario === 'megaliga',
                    playoffDraftWindowOpen: scenario === 'playoff'
                }
            ]
        },
        { model: DraftOrderDolceModel, documents: draftOrder([2, 0]) },
        { model: DraftOrderGabbanaModel, documents: draftOrder([7, 6]) },
        { model: DraftOrderPlayoffModel, documents: draftOrder([3, 1]) }
    ];

    await Promise.all(
        collections.map(async ({ model, documents }) => {
            const collection = database.collection(model.collection.name);
            if (scenario === 'empty') {
                await collection.deleteMany({
                    _id: { $in: documents.map(document => document._id) }
                });
                return;
            }

            await collection.bulkWrite(
                documents.map(document => ({
                    replaceOne: {
                        filter: { _id: document._id },
                        replacement: document,
                        upsert: true
                    }
                }))
            );
        })
    );
}

export async function openTribuneDraft(database: Db) {
    await database
        .collection(DraftOpsModel.collection.name)
        .updateOne(
            { _id: draftOpsId },
            { $set: { draftWindowOpen: true } }
        );
}

export async function closeTribuneDraft(database: Db) {
    await database
        .collection(DraftOpsModel.collection.name)
        .updateOne(
            { _id: draftOpsId },
            { $set: { draftWindowOpen: false, playoffDraftWindowOpen: false } }
        );
}

export async function correctTribuneScore(database: Db) {
    await database
        .collection(ScheduleModel.collection.name)
        .updateOne(
            { _id: regularMatches[0]._id },
            { $set: { userOneScore: 72 } }
        );
}

export async function replaceTribuneChampion(database: Db) {
    await database
        .collection(ChampionModel.collection.name)
        .updateOne({ _id: champion._id }, { $set: { userId: teams[3]._id } });
}

export async function advanceTribuneSeason(database: Db) {
    const seasons = database.collection(SeasonOpsModel.collection.name);
    await seasons.updateOne(
        { _id: currentSeason._id },
        { $set: { isCurrentSeason: false } }
    );
    await seasons.updateOne(
        { _id: nextSeason._id },
        { $set: { isCurrentSeason: true } }
    );
}
