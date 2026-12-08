export const RESULTS_SKELETON_ROW_COUNT = {
    regularSeason: 6,
    playoff: 2
} as const;

export const PLAYOFF_RESULT_LABELS: Partial<Record<string, string>> = {
    semifinal: 'Półfinał',
    final: 'Finał',
    '3rdplace': 'Mecz o 3. miejsce'
};
