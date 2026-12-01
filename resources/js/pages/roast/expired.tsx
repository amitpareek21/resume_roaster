import { Head, Link } from '@inertiajs/react';
import { motion } from 'motion/react';
import { home } from '@/routes';

/**
 * Shown for an unknown or expired roast ID. Results live in the cache for
 * 7 days, then they're gone.
 */
export default function RoastExpired() {
    return (
        <div className="flex min-h-screen flex-col items-center justify-center bg-[#f7f5f0] px-6 text-center font-[Bricolage_Grotesque,ui-sans-serif,system-ui,sans-serif] text-[#111] antialiased">
            <Head title="This roast has cooled down">
                <link
                    rel="stylesheet"
                    href="https://fonts.bunny.net/css?family=bricolage-grotesque:400,700,800"
                />
            </Head>

            <motion.span
                animate={{ y: [0, -10, 0] }}
                transition={{ duration: 2, repeat: Infinity }}
                className="text-8xl"
            >
                🧊
            </motion.span>
            <h1 className="mt-6 text-5xl font-extrabold tracking-tight md:text-6xl">
                this roast has cooled down
            </h1>
            <p className="mt-4 max-w-md text-lg text-black/60">
                roasts only stay hot for 7 days, and this one's gone (or the
                link is wrong). good news: there's always another cv to cook.
            </p>
            <Link
                href={home()}
                className="mt-10 rounded-full bg-black px-10 py-5 text-xl font-bold text-[#d9ff7a] shadow-[0_10px_30px_rgba(0,0,0,0.25)]"
            >
                roast again 🔥
            </Link>
        </div>
    );
}
