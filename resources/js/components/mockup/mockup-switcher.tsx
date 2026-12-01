import { Link } from '@inertiajs/react';

/**
 * A small floating bar for jumping between the two modes.
 *
 * React components are functions that return markup (JSX). Values passed
 * in, like `current` here, are called "props": read-only inputs from the
 * parent component.
 *
 * Inertia's <Link> works like an <a> tag, but swaps the page without a
 * full browser reload.
 */
const styles = [
    { slug: 'genz', label: 'Gen Z' },
    { slug: 'chat', label: 'Chat' },
] as const;

type Props = {
    current: (typeof styles)[number]['slug'];
};

export default function MockupSwitcher({ current }: Props) {
    return (
        <nav className="fixed bottom-5 left-1/2 z-50 flex -translate-x-1/2 items-center gap-1 rounded-full border border-white/15 bg-black/75 p-1.5 font-sans text-sm shadow-2xl backdrop-blur">
            <span className="hidden px-3 text-xs tracking-wider text-white/50 uppercase sm:inline">
                Style
            </span>
            {/* .map() turns an array into a list of elements. Each needs a
                unique `key` so React can tell them apart between renders. */}
            {styles.map((style) => (
                <Link
                    key={style.slug}
                    href={`/mockup/${style.slug}`}
                    preserveScroll
                    className={
                        style.slug === current
                            ? 'rounded-full bg-white px-3 py-1.5 font-semibold whitespace-nowrap text-black sm:px-4'
                            : 'rounded-full px-3 py-1.5 whitespace-nowrap text-white/80 hover:bg-white/10 sm:px-4'
                    }
                >
                    {style.label}
                </Link>
            ))}
        </nav>
    );
}
