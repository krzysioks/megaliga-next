import type { Db } from 'mongodb';

export interface TabelaPlayoffPublicationParamsType {
    database: Db;
    rounds: readonly number[];
}

export interface TabelaFinalCorrectionParamsType {
    database: Db;
    score: number;
}
