import 'server-only';

import type { BreadcrumbsProps } from '@/components/breadcrumbs/breadcrumbs.types';

import Link from 'next/link';

export default function Breadcrumbs(props: BreadcrumbsProps) {
    const { items } = props;
    if (!items.length) {
        return null;
    }

    return (
        <nav aria-label="Ścieżka nawigacji">
            <ol className="flex flex-wrap gap-x-2 gap-y-1 text-sm font-semibold text-primary">
                {items.map((item, index) => {
                    const isCurrent = index === items.length - 1;

                    return (
                        <li
                            key={item.href ?? item.label}
                            aria-current={isCurrent ? 'page' : undefined}
                            className="flex min-w-0 items-center gap-2 wrap-anywhere"
                        >
                            {index > 0 && (
                                <span
                                    aria-hidden="true"
                                    className="h-4 shrink-0 border-l border-white/60"
                                />
                            )}
                            {!isCurrent && item.href ? (
                                <Link
                                    href={item.href}
                                    className="hover:underline focus-visible:underline"
                                >
                                    {item.label}
                                </Link>
                            ) : (
                                <span>{item.label}</span>
                            )}
                        </li>
                    );
                })}
            </ol>
        </nav>
    );
}
