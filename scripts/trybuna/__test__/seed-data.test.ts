import type { BaselineType } from '@/scripts/trybuna/seed-data';

import {
    baselineSchema,
    buildSeedCollections,
    fixtureCollections
} from '@/scripts/trybuna/seed-data';

const logoUrl = 'https://example.com/team.webp';
const logoDigest = 'a'.repeat(64);
const dolceTeams = [1, 2, 3, 4, 5, 10];
const logos = [
    {
        legacyUrls: [logoUrl],
        sourceFile: 'team.webp',
        sourceSha256: logoDigest,
        file: `logos/${logoDigest}.webp`,
        sha256: logoDigest
    }
];

const baseline = baselineSchema.parse({
    version: 1,
    seasons: [
        { sourceId: '1', name: '2026', numberOfGroups: 2, isCurrentSeason: true }
    ],
    groups: [
        { sourceId: '1', groupName: 'dolce' },
        { sourceId: '2', groupName: 'gabbana' },
        { sourceId: '3', groupName: 'dolce&gabbana' }
    ],
    teams: [30, 12, 11, 10, 9, 8, 7, 6, 5, 4, 3, 2, 1].map(id => {
        return {
            sourceId: String(id),
            groupName: id === 30 ? '3' : dolceTeams.includes(id) ? '1' : '2',
            teamName: `Team ${id}`,
            username: `team-${id}`,
            coachName: `Coach ${id}`,
            email: `team-${id}@example.com`,
            logoUrl
        };
    }),
    matches: [
        {
            sourceId: '1',
            userOneId: '2',
            userTwoId: '1',
            ligueGroupsId: '1',
            roundNumber: 1,
            userOneScore: 50,
            userTwoScore: 40
        },
        {
            sourceId: '2',
            userOneId: '3',
            userTwoId: '4',
            ligueGroupsId: '1',
            roundNumber: 1,
            userOneScore: 70,
            userTwoScore: 60
        },
        {
            sourceId: '3',
            userOneId: '5',
            userTwoId: '6',
            ligueGroupsId: '3',
            roundNumber: 11,
            userOneScore: 55,
            userTwoScore: 40
        },
        {
            sourceId: '4',
            userOneId: '7',
            userTwoId: '10',
            ligueGroupsId: '3',
            roundNumber: 11,
            userOneScore: 65,
            userTwoScore: 65
        },
        {
            sourceId: '5',
            userOneId: '9',
            userTwoId: '11',
            ligueGroupsId: '2',
            roundNumber: 1,
            userOneScore: 0
        },
        {
            sourceId: '6',
            userOneId: '12',
            userTwoId: '8',
            ligueGroupsId: '2',
            roundNumber: 1,
            userTwoScore: 99
        }
    ],
    playoffMatches: [
        {
            sourceId: '1',
            stage: 'final',
            roundNumber: 3,
            userOneId: '1',
            userTwoId: '2',
            userOneSeed: 1,
            userTwoSeed: 2,
            userOneScore: 61,
            userTwoScore: 54
        }
    ],
    champion: { sourceId: '1', userId: '1' },
    grandPrixChampion: { sourceId: '1', userId: '2' },
    historySeasons: [],
    historyTeams: [],
    historyChampions: [],
    draft: { sourceId: '1' },
    draftOrder: []
});

function buildStandings(matches: BaselineType['matches']) {
    const { collections, issues } = buildSeedCollections(
        { ...baseline, matches },
        logos,
        'legacy'
    );
    expect(issues).toEqual([]);
    const users = collections.find(
        collection => collection.name === fixtureCollections.users
    )?.documents;
    const standings = collections.find(
        collection => collection.name === fixtureCollections.standings
    )?.documents;
    const season = collections.find(
        collection => collection.name === fixtureCollections.seasons
    )?.documents[0];
    expect(season?.isScoreCalculatded[1]).toBe(false);

    return standings?.map(row => {
        const user = users?.find(
            item => item._id.toHexString() === row.userId.toHexString()
        );
        expect(row.ligueGroupsId.toHexString()).toBe(
            user?.groupName.toHexString()
        );
        return [
            user?.teamName,
            row.place,
            row.played,
            row.wins,
            row.draw,
            row.defeat,
            row.points,
            row.balance,
            row.totalScore
        ];
    });
}

describe('buildSeedCollections', () => {
    test('Should seed all twelve standings in legacy order from counted regular-season scores', () => {
        expect(buildStandings(baseline.matches)).toEqual([
            ['Team 5', 1, 1, 1, 0, 0, 2, 15, 55],
            ['Team 3', 2, 1, 1, 0, 0, 2, 10, 70],
            ['Team 2', 3, 1, 1, 0, 0, 2, 10, 50],
            ['Team 7', 4, 1, 0, 1, 0, 1, 0, 65],
            ['Team 10', 5, 1, 0, 1, 0, 1, 0, 65],
            ['Team 9', 6, 1, 0, 1, 0, 1, 0, 0],
            ['Team 11', 7, 1, 0, 1, 0, 1, 0, 0],
            ['Team 8', 8, 0, 0, 0, 0, 0, 0, 0],
            ['Team 12', 9, 0, 0, 0, 0, 0, 0, 0],
            ['Team 4', 10, 1, 0, 0, 1, 0, -10, 60],
            ['Team 1', 11, 1, 0, 0, 1, 0, -10, 40],
            ['Team 6', 12, 1, 0, 0, 1, 0, -15, 40]
        ]);
        const unscored = baseline.matches.map(match => {
            return { ...match, userOneScore: undefined };
        });
        expect(buildStandings(unscored)).toEqual(
            Array.from({ length: 12 }, (_, index) => {
                return [`Team ${index + 1}`, index + 1, 0, 0, 0, 0, 0, 0, 0];
            })
        );
        expect(fixtureCollections.exclusiveCollections).toContain(
            fixtureCollections.standings
        );
    });
});
