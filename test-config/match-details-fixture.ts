import type { Db, Document, WithId } from 'mongodb';

import { ObjectId } from 'mongodb';

import { STARTING_LINEUP_POSITION_KEYS } from '@/db/db.constants';
import ScheduleModel from '@/db/models/games/schedule';
import SchedulePlayoffModel from '@/db/models/games/schedule-playoff';
import ScoreDetailsModel from '@/db/models/games/score-details';
import ScoreDetailsPlayoffModel from '@/db/models/games/score-details-playoff';
import SetPlaysDataModel from '@/db/models/games/set-plays-data';
import SetPlaysDataPlayoffModel from '@/db/models/games/set-plays-data-playoff';
import StartingLineupModel from '@/db/models/games/starting-lineup';
import StartingLineupPlayoffModel from '@/db/models/games/starting-lineup-playoff';
import PlayersModel from '@/db/models/players';
import { SetPlayEnumType } from '@/db/models/schema.types';
import SeasonOpsModel from '@/db/models/season-ops';
import SetPlaysModel from '@/db/models/set-plays';
import UserModel from '@/db/models/user';
import { CACHE_TAGS } from '@/services/cache/cache.constants';
import { E2E_DATABASE_NAME } from '@/test-config/e2e.constants';
import { tribuneFixtureTeams } from '@/test-config/tribune-fixture';

const roundNumber = 3;
const [longHome, baltic, home, away] = tribuneFixtureTeams;
const longAway = {
    ...baltic,
    _id: new ObjectId(),
    teamName: 'Baltic Rockets with a Long Name on the Away Side',
    username: 'match-details-away',
    email: 'match-details-away@example.test'
};

export const MATCH_DETAIL_ROUNDS = [
    {
        roundNumber,
        path: `/wyniki/megaliga/kolejka/${roundNumber}`,
        wrongRoundPath: '/wyniki/megaliga/kolejka/2',
        label: `wyniki - ${roundNumber} kolejka`,
        scheduleCollection: ScheduleModel.collection.name,
        detailCollection: ScoreDetailsModel.collection.name,
        lineupCollection: StartingLineupModel.collection.name,
        selectionsCollection: SetPlaysDataModel.collection.name,
        publicationField: `isScoreCalculatded.${roundNumber}`,
        tag: CACHE_TAGS.regularSeasonSchedule,
        normal: {
            id: new ObjectId('7e5800000000000000000001'),
            home,
            away,
            homeScore: 0,
            awayScore: 47
        },
        long: {
            id: new ObjectId('7e5800000000000000000002'),
            home: longHome,
            away: longAway,
            homeScore: 38,
            awayScore: 45
        }
    },
    {
        roundNumber,
        path: `/wyniki/playoffs/kolejka/${roundNumber}`,
        wrongRoundPath: '/wyniki/playoffs/kolejka/2',
        label: `wyniki - ${roundNumber} kolejka playoff`,
        scheduleCollection: SchedulePlayoffModel.collection.name,
        detailCollection: ScoreDetailsPlayoffModel.collection.name,
        lineupCollection: StartingLineupPlayoffModel.collection.name,
        selectionsCollection: SetPlaysDataPlayoffModel.collection.name,
        publicationField: `isScoreCalculatdedPlayoff.${roundNumber}`,
        tag: CACHE_TAGS.playoffSchedule,
        normal: {
            id: new ObjectId('7e5800000000000000000011'),
            home,
            away,
            homeScore: 58,
            awayScore: 52
        },
        long: {
            id: new ObjectId('7e5800000000000000000012'),
            home: longHome,
            away: longAway,
            homeScore: 64,
            awayScore: 55
        }
    }
] as const;

export const MATCH_DETAIL_RIDER_NAMES = [
    'Jan Wrona',
    'Adam Lis',
    'Igor Kot',
    'Tomasz Wilk',
    'Paweł Dudek'
];
export const MATCH_DETAIL_LONG_RIDER =
    'Aleksander Aleksandrowicz Nowakowski z bardzo długim nazwiskiem';
export const MATCH_DETAIL_COMMENT = 'Lider 3, Taktyczna 2';
const riders = MATCH_DETAIL_RIDER_NAMES.map(extraligaPlayerName => ({
    _id: new ObjectId(),
    extraligaPlayerName
}));
const longRider = {
    _id: new ObjectId(),
    extraligaPlayerName: MATCH_DETAIL_LONG_RIDER
};
const tactical = {
    _id: new ObjectId(),
    name: 'Taktyczna',
    type: SetPlayEnumType.Taktyczna
};

const matchCollections = MATCH_DETAIL_ROUNDS.flatMap(round => {
    const schedules = [];
    const details = [];
    const lineups: WithId<Document>[] = [];
    const selections: WithId<Document>[] = [];
    for (const [index, match] of [round.normal, round.long].entries()) {
        schedules.push({
            _id: match.id,
            roundNumber: round.roundNumber,
            userOneId: match.home._id,
            userTwoId: match.away._id,
            userOneScore: match.homeScore,
            userTwoScore: match.awayScore,
            ...(round.tag === CACHE_TAGS.playoffSchedule
                ? {
                      stage: index === 0 ? '3rdplace' : 'final',
                      userOneSeed: index + 1,
                      userTwoSeed: 4 - index
                  }
                : { ligueGroupsId: match.home.groupName })
        });

        const teams = [match.home, match.away].map((team, side) => {
            const isAway = side === 1;
            const roster =
                match === round.long ? [longRider, ...riders.slice(1)] : riders;
            const lineupId = new ObjectId();
            lineups.push({
                _id: lineupId,
                roundNumber: round.roundNumber,
                userId: team._id,
                ...Object.fromEntries(
                    STARTING_LINEUP_POSITION_KEYS.map((key, index) => [
                        key,
                        roster[index]._id
                    ])
                ),
                roles: {
                    pn: { playerId: roster[0]._id, isDisabled: false },
                    kb: roster[1]._id,
                    p: roster[2]._id
                }
            });
            selections.push({
                _id: new ObjectId(),
                startingLineupId: lineupId,
                setPlayList: [{ _id: new ObjectId(), setPlayId: tactical._id }]
            });
            return {
                userId: team._id,
                startingLineupId: lineupId,
                players: roster.map(rider => ({
                    playerId: rider._id,
                    heatOne: { value: isAway ? 1 : 0 },
                    heatTwo: { value: 3, bonus: true, isNominated: true },
                    heatThree: { value: null },
                    heatFour: { value: 1 },
                    heatFive: { value: 2 },
                    heatSix: { value: 3 },
                    setPlay: 2,
                    comment: MATCH_DETAIL_COMMENT
                })),
                trainer: {
                    heatOne: 0,
                    heatTwo: isAway ? 4 : 2,
                    heatThree: 3,
                    heatFour: 1,
                    heatFive: 2,
                    heatSix: 0,
                    heatSeven: 0,
                    setPlay: 1,
                    comment: 'Taktyczna 1'
                }
            };
        });
        details.push({
            _id: new ObjectId(),
            scheduleId: match.id,
            roundNumber: round.roundNumber,
            teamOne: teams[0],
            teamTwo: teams[1]
        });
    }
    return [
        { name: round.scheduleCollection, documents: schedules },
        { name: round.detailCollection, documents: details },
        { name: round.lineupCollection, documents: lineups },
        { name: round.selectionsCollection, documents: selections }
    ];
});

const collections = [
    ...matchCollections,
    { name: UserModel.collection.name, documents: [longAway] },
    { name: PlayersModel.collection.name, documents: [...riders, longRider] },
    { name: SetPlaysModel.collection.name, documents: [tactical] }
];

export const MATCH_DETAIL_SEASON_COLLECTION = SeasonOpsModel.collection.name;

export async function seedMatchDetailsFixture(database: Db) {
    await clearMatchDetailsFixture(database);
    await Promise.all(
        collections.map(({ name, documents }) => {
            return database.collection(name).insertMany(documents);
        })
    );
    await database.collection(MATCH_DETAIL_SEASON_COLLECTION).updateOne(
        { isCurrentSeason: true },
        {
            $set: Object.fromEntries(
                MATCH_DETAIL_ROUNDS.map(round => [round.publicationField, true])
            )
        }
    );
}

export async function clearMatchDetailsFixture(database: Db) {
    if (database.databaseName !== E2E_DATABASE_NAME) {
        throw new Error(
            'Match detail fixtures require the dedicated E2E database.'
        );
    }
    await Promise.all(
        collections.map(({ name, documents }) => {
            return database.collection(name).deleteMany({
                _id: { $in: documents.map(document => document._id) }
            });
        })
    );
    await database.collection(MATCH_DETAIL_SEASON_COLLECTION).updateOne(
        { isCurrentSeason: true },
        {
            $unset: Object.fromEntries(
                MATCH_DETAIL_ROUNDS.map(round => [round.publicationField, ''])
            )
        }
    );
}
