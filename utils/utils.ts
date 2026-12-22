import type {
    FormatMatchupLabelParamsType,
    FormatSetPlaysParamsType
} from '@/utils/utils.types';

import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';

import {
    PLAYER_ROLE_LABELS,
    SET_PLAY_SHORT_LABELS
} from '@/utils/utils.constants';

export function cn(...inputs: ClassValue[]) {
    return twMerge(clsx(inputs));
}

export function formatMatchupLabel(params: FormatMatchupLabelParamsType) {
    const teamNames = [params.homeTeamName.trim(), params.awayTeamName.trim()];

    return teamNames.filter(Boolean).join(' : ');
}

export function formatSetPlaysComment(
    params: FormatSetPlaysParamsType
): string {
    const playerNames = new Map(
        params.players.map(player => [
            player.playerId,
            player.extraligaPlayerName
        ])
    );
    const getPlayerName = (playerId: string) => playerNames.get(playerId)?.trim();
    const roleDescriptions = PLAYER_ROLE_LABELS.flatMap(([role, label]) => {
        const playerId =
            role === 'pn' ? params.roles?.pn.playerId : params.roles?.[role];
        const playerName = playerId ? getPlayerName(playerId) : undefined;
        return playerName ? [`${label} - ${playerName}`] : [];
    });
    const selectedPlayDescriptions = params.setPlays.map(setPlay => {
        const label = SET_PLAY_SHORT_LABELS[setPlay.type];
        const userData = setPlay.userData;

        if (!userData) {
            return label;
        }
        if ('replacedPlayerId' in userData) {
            const replacementName = getPlayerName(userData.playerId);
            const replacedName = getPlayerName(userData.replacedPlayerId);
            return replacementName && replacedName
                ? `${label}: ${replacementName} za ${replacedName}`
                : label;
        }
        if ('ownPlayerId' in userData) {
            const ownName = getPlayerName(userData.ownPlayerId);
            const opponentName = getPlayerName(userData.opponentPlayerId);
            return ownName && opponentName
                ? `${label}: ${ownName} vs ${opponentName}`
                : label;
        }
        if ('leaderIdList' in userData) {
            const leaderNames = userData.leaderIdList
                .map(getPlayerName)
                .filter(Boolean)
                .join(', ');
            return leaderNames ? `${label}: ${leaderNames}` : label;
        }
        if ('minimum' in userData) {
            return `${label}: ${userData.minimum}–${userData.maximum}`;
        }

        const playerName = getPlayerName(userData.playerId);
        if (!playerName) {
            return label;
        }

        if ('attemptOne' in userData) {
            const firstTotal = Object.values(userData.attemptOne).reduce(
                (sum, value) => sum + value,
                0
            );
            const secondTotal = Object.values(userData.attemptTwo).reduce(
                (sum, value) => sum + value,
                0
            );
            return `${label}: ${playerName} ${firstTotal}/${secondTotal}`;
        }
        return `${label}: ${playerName}`;
    });

    return [...roleDescriptions, ...selectedPlayDescriptions].join('; ');
}
