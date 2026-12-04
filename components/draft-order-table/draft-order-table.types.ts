interface DraftOrderRow {
    draftOrder: number;
    teamName: string;
}

export interface DraftOrderTableProps {
    label: string;
    rows: readonly DraftOrderRow[];
}
