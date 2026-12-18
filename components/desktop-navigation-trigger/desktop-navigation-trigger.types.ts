export interface DesktopNavigationTriggerProps {
    title: string;
    childHrefs: string[];
}

export type UseDesktopNavigationTriggerProps = Pick<
    DesktopNavigationTriggerProps,
    'childHrefs'
>;
