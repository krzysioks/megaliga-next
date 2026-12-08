import type { Db } from 'mongodb';

export type TrybunaFixtureScenarioType =
    'closed' | 'megaliga' | 'playoff' | 'empty';

export interface TrybunaFixtureParamsType {
    database: Db;
    scenario: TrybunaFixtureScenarioType;
}
