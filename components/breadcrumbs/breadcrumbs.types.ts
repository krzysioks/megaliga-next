export interface BreadcrumbItemType {
    label: string;
    href?: string;
}

export interface BreadcrumbsProps {
    items: readonly BreadcrumbItemType[];
}
