import type {
    TabelaFinalCorrectionParamsType,
    TabelaPlayoffPublicationParamsType
} from '@/test-config/tabela-fixture.types';
import type { Db } from 'mongodb';

import { ObjectId } from 'mongodb';

import SchedulePlayoffModel from '@/db/models/games/schedule-playoff';
import SeasonOpsModel from '@/db/models/season-ops';
import StandingsModel from '@/db/models/standings';
import { E2E_DATABASE_NAME } from '@/test-config/e2e.constants';
import { tribuneFixtureTeams } from '@/test-config/tribune-fixture';

const standingsCollection = StandingsModel.collection.name;
const playoffCollection = SchedulePlayoffModel.collection.name;
const [aurora, baltic, copper, dune] = tribuneFixtureTeams;
const semifinalFirstRound = 1;
const semifinalSecondRound = 2;
const finalFirstRound = 3;
const finalSecondRound = 4;

const standings = tribuneFixtureTeams
    .map((team, index) => {
        const isLeader = index === 0;
        return {
            _id: team._id,
            userId: team._id,
            ligueGroupsId: team.groupName,
            place: index + 1,
            played: isLeader ? 3 : 0,
            wins: isLeader ? 1 : 0,
            draw: isLeader ? 1 : 0,
            defeat: isLeader ? 1 : 0,
            totalScore: isLeader ? 159 : 0,
            balance: isLeader ? -4 : 0,
            points: isLeader ? 3 : 0
        };
    })
    .reverse();

const firstSemifinal = {
    stage: 'semifinal',
    userOneId: aurora._id,
    userTwoId: dune._id,
    userOneSeed: 1,
    userTwoSeed: 4
};
const secondSemifinal = {
    stage: 'semifinal',
    userOneId: baltic._id,
    userTwoId: copper._id,
    userOneSeed: 2,
    userTwoSeed: 3
};
const final = {
    stage: 'final',
    userOneId: aurora._id,
    userTwoId: baltic._id,
    userOneSeed: 1,
    userTwoSeed: 2
};
const thirdPlace = {
    stage: '3rdplace',
    userOneId: dune._id,
    userTwoId: copper._id,
    userOneSeed: 4,
    userTwoSeed: 3
};

const playoffMatches = [
    {
        ...secondSemifinal,
        roundNumber: semifinalSecondRound,
        userOneScore: 59,
        userTwoScore: 91
    },
    {
        ...secondSemifinal,
        roundNumber: semifinalFirstRound,
        userOneScore: 80,
        userTwoScore: 38
    },
    {
        ...firstSemifinal,
        roundNumber: semifinalSecondRound,
        userOneScore: 64,
        userTwoScore: 59
    },
    {
        ...firstSemifinal,
        roundNumber: semifinalFirstRound,
        userOneScore: 89,
        userTwoScore: 42
    },
    {
        ...final,
        roundNumber: finalSecondRound,
        userOneScore: 64,
        userTwoScore: 54
    },
    {
        ...final,
        roundNumber: finalFirstRound,
        userOneScore: 50,
        userTwoScore: 60
    },
    {
        ...thirdPlace,
        roundNumber: finalFirstRound,
        userOneScore: 73,
        userTwoScore: 69
    },
    {
        ...thirdPlace,
        roundNumber: finalSecondRound,
        userOneScore: 64,
        userTwoScore: 104
    }
].map((match, index) => {
    return {
        ...match,
        _id: new ObjectId((index + 1).toString(16).padStart(24, '0'))
    };
});

function assertTabelaFixtureDatabase(database: Db) {
    if (database.databaseName !== E2E_DATABASE_NAME) {
        throw new Error('Tabela fixtures require the dedicated E2E database.');
    }
}

export async function clearTabelaFixture(database: Db) {
    assertTabelaFixtureDatabase(database);
    await Promise.all([
        database.collection(standingsCollection).deleteMany({}),
        database.collection(playoffCollection).deleteMany({})
    ]);
}

export async function seedTabelaFixture(database: Db) {
    await clearTabelaFixture(database);
    await Promise.all([
        database.collection(standingsCollection).insertMany(standings),
        database.collection(playoffCollection).insertMany(playoffMatches)
    ]);
}

export async function publishTabelaPlayoffRounds(
    params: TabelaPlayoffPublicationParamsType
) {
    assertTabelaFixtureDatabase(params.database);
    const publication = Object.fromEntries(
        params.rounds.map(round => [round, true])
    );
    await params.database
        .collection(SeasonOpsModel.collection.name)
        .updateOne(
            { isCurrentSeason: true },
            { $set: { isScoreCalculatdedPlayoff: publication } }
        );
}

export async function correctTabelaStandings(database: Db) {
    assertTabelaFixtureDatabase(database);
    await database
        .collection(standingsCollection)
        .updateOne({ userId: aurora._id }, { $set: { totalScore: 167 } });
}

export async function correctTabelaFinal(
    params: TabelaFinalCorrectionParamsType
) {
    assertTabelaFixtureDatabase(params.database);
    await params.database
        .collection(playoffCollection)
        .updateOne(
            { stage: 'final', roundNumber: finalSecondRound },
            { $set: { userTwoScore: params.score } }
        );
}
