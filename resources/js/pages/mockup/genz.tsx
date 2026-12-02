import { Head, Link } from '@inertiajs/react';
import { AnimatePresence, motion } from 'motion/react';
import { useMemo, useState } from 'react';
import type { ReactNode } from 'react';
import CountUp from '@/components/mockup/count-up';
import {
    genzBadges,
    genzBoss,
    genzCooked,
    genzGlowUps,
    genzRoasts,
    genzTiers,
    genzYourTier,
    groupReactions,
} from '@/components/mockup/genz-data';
import { candidate, result } from '@/components/mockup/mockup-data';
import type { Roast } from '@/components/mockup/mockup-data';
import MockupSwitcher from '@/components/mockup/mockup-switcher';
import Sticker from '@/components/mockup/sticker';
import { useBattleLoop } from '@/components/mockup/use-battle-loop';
import { useClipboard } from '@/hooks/use-clipboard';
import { home } from '@/routes';
import type { GenzRoast, RoastPageProps } from '@/types/roast';

/**
 * GEN Z: your CV gets roasted in a group chat. Lowercase everything, chat
 * bubbles, emoji reactions, stickers, and "aura" instead of HP.
 *
 * This page has two jobs:
 * - /roast/{id}/genz: Laravel passes a real `roast` prop (see
 *   RoastController@show), and the page shows it.
 * - /mockup/genz: no prop arrives, so it falls back to the placeholder data.
 */

const sans = 'font-[Bricolage_Grotesque,ui-sans-serif,system-ui,sans-serif]';
const mono = 'font-[DM_Mono,ui-monospace,monospace]';

type CookLevel = (typeof genzCooked)[number]['id'];

/**
 * Everything the sections below display. Both the real roast and the
 * placeholder data are turned into this one shape, so the sections don't
 * need to know where their data came from.
 */
type GenzView = {
    live: boolean;
    fileName: string;
    roasts: Roast[];
    score: number;
    tier: string;
    tierLabel: string;
    shareLine: string;
    opener: string;
    stats: string;
    strengths: string[];
    badges: { name: string; detail: string; emoji: string }[];
    glowUps: { key: string; name: string; fix: string; boost: string }[];
};

/**
 * Turn a real roast into the view shape.
 *
 * The aura meter starts at 100 and each roast knocks some off. Claude's
 * `aura_damage` values are used as weights and scaled so the total loss
 * matches the final score: a 6420 score ends the meter at 64. A perfect CV
 * still takes a few hits (at least 5).
 */
function fromRoast(roast: GenzRoast): GenzView {
    const totalLoss = Math.max(5, 100 - Math.round(roast.score / 100));
    const weightSum = roast.roasts.reduce(
        (sum, r) => sum + Math.max(1, r.aura_damage),
        0,
    );
    const crits = roast.roasts.filter((r) => r.severity >= 5).length;

    return {
        live: true,
        fileName: `ur_cv.${roast.file_type}`,
        roasts: roast.roasts.map((r) => ({
            id: r.id,
            move: r.move,
            line: r.line,
            quote: r.quote,
            crit: r.severity >= 5,
            damage: Math.max(
                1,
                Math.round(
                    (Math.max(1, r.aura_damage) / weightSum) * totalLoss,
                ),
            ),
        })),
        score: roast.score,
        tier: roast.tier,
        tierLabel: roast.tier_label,
        shareLine: roast.share_line,
        opener: roast.opener,
        stats: `${roast.roasts.length} roasts · ${crits} ${crits === 1 ? 'crit' : 'crits'}`,
        strengths: roast.strengths,
        badges: roast.badges,
        glowUps: roast.glow_ups.map((g) => ({ ...g, key: g.id })),
    };
}

/** The placeholder data, for /mockup/genz. */
function placeholder(): GenzView {
    return {
        live: false,
        fileName: candidate.name,
        roasts: genzRoasts,
        score: result.score,
        tier: genzYourTier,
        tierLabel: genzTiers.find((t) => t.tier === genzYourTier)?.label ?? '',
        shareLine: 'my cv got cooked',
        opener: "bestie… you're really sending this out? bold. 💀",
        stats: `${result.turns} rounds · ${result.critsTaken} crits · top 38% of cvs today`,
        strengths: [],
        badges: genzBadges,
        glowUps: genzGlowUps.map((g) => ({ ...g, key: g.name })),
    };
}

export default function GenZMockup({
    roast,
    shareUrl,
}: RoastPageProps<GenzRoast>) {
    // useMemo remembers the result and only recalculates when `roast`
    // changes, instead of on every re-render (the battle re-renders often).
    const view = useMemo(
        () => (roast ? fromRoast(roast) : placeholder()),
        [roast],
    );

    return (
        <div
            className={`min-h-screen overflow-x-hidden bg-[#f7f5f0] ${sans} text-[#111] antialiased`}
        >
            <Head title="Resume Roaster · Gen Z">
                <link
                    rel="stylesheet"
                    href="https://fonts.bunny.net/css?family=bricolage-grotesque:400,600,700,800|dm-mono:500"
                />
            </Head>

            {/* Soft colour blobs in the background */}
            <div className="pointer-events-none fixed -top-40 -left-40 size-[32rem] rounded-full bg-[#d7c8ff] opacity-60 blur-3xl" />
            <div className="pointer-events-none fixed top-1/3 -right-40 size-[30rem] rounded-full bg-[#d9ff7a] opacity-50 blur-3xl" />
            <div className="pointer-events-none fixed -bottom-40 left-1/4 size-[28rem] rounded-full bg-[#ffc2dd] opacity-50 blur-3xl" />

            <div className="relative">
                {/* The real page has no upload form: that lives on / now. */}
                {view.live ? <ResultHeader /> : <Landing />}
                <Battle view={view} />
                <Results view={view} shareUrl={shareUrl} />
            </div>

            {/* Only one mode is generated per roast, so the mode switcher
                only makes sense on the mockup pages. */}
            {!view.live && <MockupSwitcher current="genz" />}
        </div>
    );
}

/* ------------------------------------------------------------------ */
/* Reusable bits                                                       */
/* ------------------------------------------------------------------ */

function SectionLabel({ children }: { children: ReactNode }) {
    return (
        <p className={`${mono} mb-6 text-xs tracking-widest text-black/45`}>
            {children}
        </p>
    );
}

/* ------------------------------------------------------------------ */
/* 1. Landing (mockup) or a short header (real results)                */
/* ------------------------------------------------------------------ */

function ResultHeader() {
    return (
        <header className="mx-auto flex max-w-6xl items-center justify-between px-6 pt-10">
            <p className={`${mono} text-xs tracking-widest text-black/45`}>
                resume roaster 🔥
            </p>
            <Link
                href={home()}
                className="rounded-full border-2 border-black px-4 py-2 text-sm font-bold"
            >
                roast another cv
            </Link>
        </header>
    );
}

function Landing() {
    const [picked, setPicked] = useState<CookLevel>('hard');

    return (
        <section className="relative mx-auto flex min-h-screen max-w-5xl flex-col items-center justify-center px-6 py-24 text-center">
            {/* Stickers scattered around the headline */}
            <div className="absolute top-[16%] left-[6%] hidden md:block">
                <Sticker className="bg-[#d9ff7a]" rotate={-8}>
                    no cap 🧢
                </Sticker>
            </div>
            <div className="absolute top-[20%] right-[8%] hidden md:block">
                <Sticker className="bg-[#ffc2dd]" rotate={7}>
                    certified cooked ✅
                </Sticker>
            </div>
            <div className="absolute top-[44%] left-[3%] hidden lg:block">
                <Sticker className="bg-[#d7c8ff]" rotate={5}>
                    100% unfiltered
                </Sticker>
            </div>

            <p
                className={`${mono} mb-6 rounded-full bg-black px-4 py-1.5 text-xs text-[#d9ff7a]`}
            >
                ● 2,481 cvs cooked today
            </p>

            <h1 className="text-6xl leading-[0.92] font-extrabold tracking-tight md:text-8xl">
                ur cv is about
                <br />
                to get{' '}
                <span className="relative inline-block">
                    <span className="relative z-10">cooked</span>
                    {/* Highlighter swipe that draws itself in */}
                    <motion.span
                        initial={{ scaleX: 0 }}
                        animate={{ scaleX: 1 }}
                        transition={{
                            delay: 0.4,
                            duration: 0.6,
                            ease: 'easeOut',
                        }}
                        className="absolute inset-x-[-4%] bottom-[8%] -z-0 h-[38%] origin-left -rotate-1 rounded-md bg-[#d9ff7a]"
                    />
                </span>{' '}
                <motion.span
                    animate={{ rotate: [0, -12, 12, 0] }}
                    transition={{
                        duration: 1.2,
                        repeat: Infinity,
                        repeatDelay: 2,
                    }}
                    className="inline-block"
                >
                    🔥
                </motion.span>
            </h1>

            <p className="mt-6 max-w-md text-lg text-black/60">
                drop it in. hr bestie reads it out loud to the group chat. u
                lose aura. u get the glow-up tips. fair trade.
            </p>

            <motion.label
                whileHover={{ scale: 1.05, rotate: -1 }}
                whileTap={{ scale: 0.95 }}
                className="mt-10 cursor-pointer rounded-full bg-black px-10 py-5 text-xl font-bold text-[#d9ff7a] shadow-[0_10px_30px_rgba(0,0,0,0.25)]"
            >
                drop ur cv 📄
                <input
                    type="file"
                    accept=".pdf,.doc,.docx"
                    className="hidden"
                />
            </motion.label>
            <p className={`${mono} mt-3 text-xs text-black/40`}>
                pdf or docx · we don't keep it, promise
            </p>

            <p className="mt-12 mb-4 font-bold">how cooked u tryna be?</p>
            <div className="flex flex-wrap justify-center gap-3">
                {genzCooked.map((level) => {
                    const active = level.id === picked;

                    return (
                        <motion.button
                            key={level.id}
                            type="button"
                            onClick={() => setPicked(level.id)}
                            whileTap={{ scale: 0.92 }}
                            animate={{ y: active ? -4 : 0 }}
                            className={`rounded-2xl border-2 px-5 py-3 text-left transition-colors ${
                                active
                                    ? 'border-black bg-black text-white shadow-[0_8px_20px_rgba(0,0,0,0.2)]'
                                    : 'border-black/10 bg-white/70 hover:border-black/30'
                            }`}
                        >
                            <span className="text-lg font-bold">
                                {level.emoji} {level.label}
                            </span>
                            <span
                                className={`block text-xs ${active ? 'text-white/60' : 'text-black/50'}`}
                            >
                                {level.blurb}
                            </span>
                        </motion.button>
                    );
                })}
            </div>
        </section>
    );
}

/* ------------------------------------------------------------------ */
/* 2. Battle: the group chat                                           */
/* ------------------------------------------------------------------ */

function Battle({ view }: { view: GenzView }) {
    const { hp, turn, attack, log, resting, finished } = useBattleLoop(
        view.roasts,
    );
    const aura = hp * 10;
    // Oldest message first, like a real chat.
    const messages = [...log].reverse();

    return (
        <section className="mx-auto max-w-6xl px-6 py-24">
            <SectionLabel>// round 1: the roast gc</SectionLabel>

            <div className="grid items-start gap-8 md:grid-cols-[1.25fr_1fr]">
                {/* Chat window */}
                <div className="overflow-hidden rounded-[2rem] border border-black/10 bg-white shadow-[0_20px_60px_rgba(0,0,0,0.08)]">
                    <div className="flex items-center gap-3 border-b border-black/5 px-5 py-4">
                        <div className="flex -space-x-2">
                            {[genzBoss.avatar, '📄', '👀'].map((a) => (
                                <span
                                    key={a}
                                    className="flex size-9 items-center justify-center rounded-full border-2 border-white bg-[#f1eefc] text-lg"
                                >
                                    {a}
                                </span>
                            ))}
                        </div>
                        <div>
                            <p className="font-bold">the roast gc 💀</p>
                            <p className={`${mono} text-xs text-[#3bb54a]`}>
                                3 online
                            </p>
                        </div>
                    </div>

                    <div className="flex min-h-[26rem] flex-col justify-end gap-4 bg-[#fbfaf7] px-5 py-6">
                        <ChatBubble side="right">
                            ok here's my cv. be honest 🙏
                        </ChatBubble>

                        {/* The opening punchline, before the roasts start. */}
                        <div className="flex flex-col items-start gap-1.5">
                            <span
                                className={`${mono} pl-12 text-[11px] text-black/40`}
                            >
                                {genzBoss.handle}
                            </span>
                            <div className="flex items-end gap-2">
                                <span className="flex size-9 shrink-0 items-center justify-center rounded-full bg-[#ffc2dd] text-lg">
                                    {genzBoss.avatar}
                                </span>
                                <ChatBubble side="left">
                                    {view.opener}
                                </ChatBubble>
                            </div>
                        </div>

                        {/* `layout` makes older messages slide up smoothly when a new one arrives. */}
                        <AnimatePresence initial={false}>
                            {/* Real roasts use their id as the key: two roasts
                                could share a `move` name, and React needs
                                every key in a list to be unique. */}
                            {messages.map((m) => (
                                <motion.div
                                    key={m.id ?? m.move}
                                    layout
                                    initial={{ opacity: 0, y: 30, scale: 0.9 }}
                                    animate={{ opacity: 1, y: 0, scale: 1 }}
                                    exit={{ opacity: 0, scale: 0.9 }}
                                    transition={{
                                        type: 'spring',
                                        stiffness: 380,
                                        damping: 28,
                                    }}
                                    className="flex flex-col items-start gap-1.5"
                                >
                                    <span
                                        className={`${mono} pl-12 text-[11px] text-black/40`}
                                    >
                                        {genzBoss.handle}
                                    </span>
                                    <div className="flex items-end gap-2">
                                        <span className="flex size-9 shrink-0 items-center justify-center rounded-full bg-[#ffc2dd] text-lg">
                                            {genzBoss.avatar}
                                        </span>
                                        <ChatBubble side="left" crit={m.crit}>
                                            {/* The CV line this roast is about. */}
                                            {m.quote && (
                                                <span
                                                    className={`${mono} mb-1.5 block border-l-2 border-black/20 pl-2 text-xs text-black/50`}
                                                >
                                                    “{m.quote}”
                                                </span>
                                            )}
                                            {m.line}
                                        </ChatBubble>
                                    </div>
                                    <div className="flex items-center gap-1.5 pl-11">
                                        {groupReactions
                                            .slice(0, 3)
                                            .map((r, i) => (
                                                <span
                                                    key={r}
                                                    className="rounded-full border border-black/5 bg-white px-2 py-0.5 text-xs shadow-sm"
                                                >
                                                    {r}{' '}
                                                    {((m.damage * (i + 1)) %
                                                        17) +
                                                        2}
                                                </span>
                                            ))}
                                        <span
                                            className={`${mono} rounded-full bg-black px-2 py-0.5 text-[11px] text-[#ff7eb6]`}
                                        >
                                            −{m.damage * 10} aura
                                        </span>
                                    </div>
                                </motion.div>
                            ))}
                        </AnimatePresence>

                        {!finished && <TypingDots />}
                    </div>

                    <div className="flex items-center gap-3 border-t border-black/5 px-5 py-3">
                        <span className="flex-1 rounded-full bg-[#f3f1ec] px-4 py-2 text-sm text-black/35">
                            say something to defend urself…
                        </span>
                        <span className="flex size-9 items-center justify-center rounded-full bg-black text-[#d9ff7a]">
                            ↑
                        </span>
                    </div>
                </div>

                {/* Aura meter */}
                <div className="space-y-5 md:sticky md:top-10">
                    <div className="relative rounded-[2rem] bg-black p-6 text-white">
                        <p className={`${mono} text-xs text-white/50`}>
                            {view.fileName}
                        </p>
                        <p className="mt-1 text-sm text-white/60">ur aura rn</p>
                        <motion.p
                            key={aura}
                            initial={{ scale: 1.15, color: '#ff7eb6' }}
                            animate={{ scale: 1, color: '#d9ff7a' }}
                            transition={{ duration: 0.5 }}
                            className="text-7xl font-extrabold tracking-tight"
                        >
                            {aura}
                        </motion.p>
                        <div className="mt-4 h-4 overflow-hidden rounded-full bg-white/10">
                            <motion.div
                                animate={{ width: `${hp}%` }}
                                transition={{
                                    type: 'spring',
                                    stiffness: 90,
                                    damping: 16,
                                }}
                                className="h-full rounded-full bg-gradient-to-r from-[#ff7eb6] via-[#ffe66b] to-[#d9ff7a]"
                            />
                        </div>
                        <p className="mt-3 text-sm">
                            vibe check:{' '}
                            <span className="font-bold">
                                {hp > 70
                                    ? 'passing ✨'
                                    : hp > 35
                                      ? 'questionable 😬'
                                      : 'failed. rip 🪦'}
                            </span>
                        </p>

                        {/* Floating aura loss */}
                        <AnimatePresence>
                            {!resting && (
                                <motion.span
                                    key={turn}
                                    initial={{ opacity: 0, y: 0, scale: 0.6 }}
                                    animate={{
                                        opacity: [0, 1, 1, 0],
                                        y: -60,
                                        scale: [0.6, 1.3, 1],
                                    }}
                                    transition={{ duration: 1.4 }}
                                    className="absolute top-10 right-6 text-3xl font-extrabold text-[#ff7eb6]"
                                >
                                    −{attack.damage * 10}
                                    {attack.crit && (
                                        <span className="block text-center text-xs">
                                            crit 💀
                                        </span>
                                    )}
                                </motion.span>
                            )}
                        </AnimatePresence>
                    </div>

                    <div className="flex items-center gap-4 rounded-[2rem] border border-black/10 bg-white p-5">
                        <motion.span
                            animate={{ rotate: [0, -8, 8, 0] }}
                            transition={{ duration: 2, repeat: Infinity }}
                            className="flex size-16 items-center justify-center rounded-full bg-[#ffc2dd] text-3xl"
                        >
                            {genzBoss.avatar}
                        </motion.span>
                        <div>
                            <p className="text-lg font-bold">{genzBoss.name}</p>
                            <p className="text-sm text-black/50">
                                has read 10k cvs. still not impressed.
                            </p>
                        </div>
                    </div>

                    <div className="flex flex-wrap gap-2">
                        {[
                            'ratio',
                            "it's giving unemployed",
                            'the ick',
                            'no thoughts',
                        ].map((tag, i) => (
                            <Sticker
                                key={tag}
                                rotate={i % 2 ? 4 : -4}
                                className={
                                    [
                                        'bg-[#d9ff7a]',
                                        'bg-[#d7c8ff]',
                                        'bg-[#ffc2dd]',
                                        'bg-[#ffe66b]',
                                    ][i]
                                }
                            >
                                {tag}
                            </Sticker>
                        ))}
                    </div>
                </div>
            </div>
        </section>
    );
}

function ChatBubble({
    children,
    side,
    crit,
}: {
    children: ReactNode;
    side: 'left' | 'right';
    crit?: boolean;
}) {
    return side === 'right' ? (
        <div className="max-w-[80%] self-end rounded-3xl rounded-br-md bg-[#5b5bf7] px-4 py-2.5 text-white">
            {children}
        </div>
    ) : (
        <div
            className={`max-w-[85%] rounded-3xl rounded-bl-md px-4 py-2.5 ${
                crit ? 'bg-[#ffe1ee] ring-2 ring-[#ff7eb6]' : 'bg-[#efede8]'
            }`}
        >
            {children}
        </div>
    );
}

function TypingDots() {
    return (
        <div className="flex items-end gap-2">
            <span className="flex size-9 items-center justify-center rounded-full bg-[#ffc2dd] text-lg">
                {genzBoss.avatar}
            </span>
            <div className="flex gap-1 rounded-3xl rounded-bl-md bg-[#efede8] px-4 py-3.5">
                {[0, 1, 2].map((i) => (
                    <motion.span
                        key={i}
                        animate={{ y: [0, -5, 0] }}
                        transition={{
                            duration: 0.6,
                            repeat: Infinity,
                            delay: i * 0.15,
                        }}
                        className="size-2 rounded-full bg-black/40"
                    />
                ))}
            </div>
        </div>
    );
}

/* ------------------------------------------------------------------ */
/* 3. Results                                                          */
/* ------------------------------------------------------------------ */

function Results({ view, shareUrl }: { view: GenzView; shareUrl?: string }) {
    const [copied, copy] = useClipboard();

    // On a phone, the Web Share API opens the native share sheet (stories,
    // chats…). Where it doesn't exist, copy the link instead.
    const shareToStory = async () => {
        if (!shareUrl) {
            return;
        }

        if (navigator.share) {
            await navigator
                .share({ text: view.shareLine, url: shareUrl })
                .catch(() => undefined);
        } else {
            await copy(shareUrl);
        }
    };

    return (
        <section className="mx-auto max-w-6xl px-6 pt-24 pb-40">
            <SectionLabel>// the verdict</SectionLabel>

            <div className="grid gap-8 md:grid-cols-[1fr_1.3fr]">
                <div className="rounded-[2rem] bg-black p-8 text-white">
                    <p className="text-white/60">final aura</p>
                    <CountUp
                        to={view.score}
                        className="block text-7xl font-extrabold tracking-tight text-[#d9ff7a] md:text-8xl"
                    />
                    <p className="mt-2 text-2xl font-bold">
                        {view.tier} tier · {view.tierLabel} 😮‍💨
                    </p>
                    <p className={`${mono} mt-4 text-xs text-white/40`}>
                        {view.stats}
                    </p>
                </div>

                {/* Tier list, the meme format */}
                <div className="overflow-hidden rounded-[2rem] border border-black/10 bg-white">
                    {genzTiers.map((t) => {
                        const isYou = t.tier === view.tier;

                        return (
                            <div
                                key={t.tier}
                                className="flex min-h-14 border-b border-black/5 last:border-b-0"
                            >
                                <span
                                    className={`flex w-16 shrink-0 items-center justify-center text-2xl font-extrabold ${t.colour}`}
                                >
                                    {t.tier}
                                </span>
                                <div className="flex flex-1 items-center gap-3 px-4">
                                    <span
                                        className={`text-sm ${isYou ? 'font-bold' : 'text-black/40'}`}
                                    >
                                        {isYou ? view.tierLabel : t.label}
                                    </span>
                                    {isYou && (
                                        <motion.span
                                            animate={{ rotate: [-3, 3, -3] }}
                                            transition={{
                                                duration: 1.2,
                                                repeat: Infinity,
                                            }}
                                            className="ml-auto rounded-xl bg-black px-3 py-1.5 text-sm font-bold text-white"
                                        >
                                            📄 ur cv
                                        </motion.span>
                                    )}
                                </div>
                            </div>
                        );
                    })}
                </div>
            </div>

            {/* Strengths only exist on real roasts. `length > 0 &&` hides
                the whole block when the list is empty. */}
            {view.strengths.length > 0 && (
                <>
                    <h3 className="mt-16 mb-6 text-3xl font-extrabold">
                        lowkey W's ✅
                    </h3>
                    <div className="flex flex-wrap gap-3">
                        {view.strengths.map((strength, i) => (
                            <Sticker
                                key={i}
                                rotate={i % 2 ? 2 : -2}
                                className="bg-[#d9ff7a] text-left"
                            >
                                {strength}
                            </Sticker>
                        ))}
                    </div>
                </>
            )}

            <h3 className="mt-16 mb-6 text-3xl font-extrabold">
                badges unlocked 🏅
            </h3>
            <div className="grid grid-cols-2 gap-5 lg:grid-cols-4">
                {view.badges.map((b, i) => (
                    <motion.div
                        key={i}
                        initial={{ scale: 0, rotate: -15 }}
                        whileInView={{ scale: 1, rotate: [-4, 3, -2, 4][i] }}
                        whileHover={{ scale: 1.06, rotate: 0 }}
                        viewport={{ once: true }}
                        transition={{
                            type: 'spring',
                            stiffness: 220,
                            damping: 14,
                            delay: i * 0.08,
                        }}
                        className={`rounded-[1.75rem] border-[5px] border-white p-5 text-center shadow-[0_10px_30px_rgba(0,0,0,0.1)] ${
                            [
                                'bg-[#d7c8ff]',
                                'bg-[#d9ff7a]',
                                'bg-[#ffc2dd]',
                                'bg-[#ffe66b]',
                            ][i % 4]
                        }`}
                    >
                        <span className="text-5xl">{b.emoji}</span>
                        <p className="mt-2 text-lg font-extrabold">{b.name}</p>
                        <p className="text-xs text-black/60">{b.detail}</p>
                    </motion.div>
                ))}
            </div>

            <h3 className="mt-16 mb-6 text-3xl font-extrabold">
                ur glow-up plan ✨
            </h3>
            <div className="grid gap-4 md:grid-cols-2">
                {view.glowUps.map((g, i) => (
                    <motion.div
                        key={g.key}
                        initial={{ opacity: 0, y: 20 }}
                        whileInView={{ opacity: 1, y: 0 }}
                        whileHover={{ y: -4 }}
                        viewport={{ once: true }}
                        transition={{ delay: i * 0.08 }}
                        className="flex items-start gap-4 rounded-[1.75rem] border border-black/10 bg-white p-5"
                    >
                        <span
                            className={`${mono} shrink-0 rounded-full bg-black px-3 py-1.5 text-xs text-[#d9ff7a]`}
                        >
                            {g.boost}
                        </span>
                        <div>
                            <p className="text-lg font-bold">{g.name}</p>
                            <p className="text-black/60">{g.fix}</p>
                        </div>
                    </motion.div>
                ))}
            </div>

            {/* Share: a story-sized card, built to be screenshotted */}
            <div className="mt-16 flex flex-col items-center gap-8 rounded-[2rem] bg-white/60 p-8 md:flex-row md:justify-center md:gap-16">
                <motion.div
                    initial={{ rotate: -6, y: 20, opacity: 0 }}
                    whileInView={{ rotate: -4, y: 0, opacity: 1 }}
                    viewport={{ once: true }}
                    className="relative flex aspect-[9/16] w-52 flex-col justify-between overflow-hidden rounded-[1.75rem] bg-gradient-to-br from-[#5b5bf7] via-[#b06bff] to-[#ff7eb6] p-5 text-white shadow-[0_20px_50px_rgba(91,91,247,0.35)]"
                >
                    <p className={`${mono} text-[10px] opacity-80`}>
                        resume roaster
                    </p>
                    <div>
                        <p className="text-sm opacity-80">{view.shareLine}</p>
                        <p className="text-5xl leading-none font-extrabold">
                            {view.tier} tier
                        </p>
                        <p className="mt-1 font-bold">{view.tierLabel} 😮‍💨</p>
                        <p className={`${mono} mt-3 text-xs`}>
                            aura: {view.score.toLocaleString('en-US')}
                        </p>
                    </div>
                    <p className="rounded-full bg-white/20 px-3 py-1 text-center text-xs font-bold">
                        ur turn → link in bio
                    </p>
                </motion.div>

                <div className="text-center md:text-left">
                    <p className="text-3xl font-extrabold">
                        flex it or hide it
                    </p>
                    <p className="mt-2 text-black/55">
                        ur result as a story card. or don't. we won't tell.
                    </p>
                    <div className="mt-6 flex flex-wrap justify-center gap-3 md:justify-start">
                        <button
                            type="button"
                            onClick={shareToStory}
                            className="rounded-full bg-black px-6 py-3 font-bold text-[#d9ff7a]"
                        >
                            post to ur story 📲
                        </button>
                        <button
                            type="button"
                            onClick={() => shareUrl && copy(shareUrl)}
                            className="rounded-full border-2 border-black px-6 py-3 font-bold"
                        >
                            {copied ? 'link copied ✅' : 'send to gc'}
                        </button>
                        <Link
                            href={home()}
                            className="rounded-full px-6 py-3 font-bold text-black/50"
                        >
                            cook me again 🔁
                        </Link>
                    </div>
                </div>
            </div>
        </section>
    );
}
