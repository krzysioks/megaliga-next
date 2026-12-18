import type { Db } from 'mongodb';

export type TribuneFixtureScenarioType =
    'closed' | 'megaliga' | 'playoff' | 'empty';

export interface TribuneFixtureParamsType {
    database: Db;
    scenario: TribuneFixtureScenarioType;
}
