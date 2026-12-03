import { Head, useForm } from '@inertiajs/react';
import { AnimatePresence, motion } from 'motion/react';
import { useEffect, useState } from 'react';
import type { FormEvent } from 'react';
import { store } from '@/actions/App/Http/Controllers/RoastController';
import InputError from '@/components/input-error';
import { genzCooked } from '@/components/mockup/genz-data';
import Sticker from '@/components/mockup/sticker';
import type { Level } from '@/types/roast';

/**
 * The upload page: pick a mode, pick a heat level (Gen Z only), drop a CV.
 *
 * Inertia's `useForm` hook keeps the form's data, errors and "is it sending?"
 * state in one place. Calling `post()` sends the data to Laravel; because
 * `cv` holds a File, Inertia sends it as multipart form data automatically.
 * When Laravel redirects to the results page, Inertia swaps the page in
 * without a full reload. When it returns validation errors (or a friendly
 * RoastException message), they appear in `errors`.
 */

const sans = 'font-[Bricolage_Grotesque,ui-sans-serif,system-ui,sans-serif]';
const mono = 'font-[DM_Mono,ui-monospace,monospace]';

type Mode = 'genz' | 'chat';

type RoastForm = {
    cv: File | null;
    mode: Mode;
    level: Level;
};

const modes: { id: Mode; label: string; emoji: string; blurb: string }[] = [
    {
        id: 'genz',
        label: 'gen z',
        emoji: '💅',
        blurb: 'roasted in the group chat. aura, tiers, badges.',
    },
    {
        id: 'chat',
        label: 'chat',
        emoji: '💬',
        blurb: 'hr, dad, big bro and mom all reply.',
    },
];

const loadingLines = [
    'reading ur buzzwords…',
    'counting the fonts…',
    'asking dad what sharma ji’s son would do…',
    'looking for the numbers…',
    'investigating the gap years…',
    'writing the glow-up plan…',
    'almost cooked…',
];

export default function CreateRoast() {
    const { data, setData, post, processing, errors, progress } =
        useForm<RoastForm>({
            cv: null,
            mode: 'genz',
            level: 'hard',
        });

    const submit = (event: FormEvent) => {
        // Stop the browser's own form submit (a full page reload).
        event.preventDefault();
        post(store.url(), { preserveScroll: true });
    };

    return (
        <div
            className={`min-h-screen overflow-x-hidden bg-[#f7f5f0] ${sans} text-[#111] antialiased`}
        >
            <Head title="Roast My Resume with AI">
                <link
                    rel="stylesheet"
                    href="https://fonts.bunny.net/css?family=bricolage-grotesque:400,600,700,800|dm-mono:500"
                />
            </Head>

            <div className="pointer-events-none fixed -top-40 -left-40 size-[32rem] rounded-full bg-[#d7c8ff] opacity-60 blur-3xl" />
            <div className="pointer-events-none fixed top-1/3 -right-40 size-[30rem] rounded-full bg-[#d9ff7a] opacity-50 blur-3xl" />
            <div className="pointer-events-none fixed -bottom-40 left-1/4 size-[28rem] rounded-full bg-[#ffc2dd] opacity-50 blur-3xl" />

            <form
                onSubmit={submit}
                className="relative mx-auto flex min-h-screen max-w-5xl flex-col items-center justify-center px-6 py-24 text-center"
            >
                <div className="absolute top-[12%] left-[6%] hidden md:block">
                    <Sticker className="bg-[#d9ff7a]" rotate={-8}>
                        no cap 🧢
                    </Sticker>
                </div>
                <div className="absolute top-[16%] right-[8%] hidden md:block">
                    <Sticker className="bg-[#ffc2dd]" rotate={7}>
                        certified cooked ✅
                    </Sticker>
                </div>

                <h1 className="text-6xl leading-[0.92] font-extrabold tracking-tight md:text-8xl">
                    ur cv is about
                    <br />
                    to get{' '}
                    <span className="relative inline-block">
                        <span className="relative z-10">cooked</span>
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
                    🔥
                </h1>

                <p className="mt-6 max-w-md text-lg text-black/60">
                    drop it in. get roasted. get the fixes. we read it once and
                    never keep it.
                </p>

                {/* 1. Mode */}
                <p className="mt-12 mb-4 font-bold">pick ur roast</p>
                <div className="flex flex-wrap justify-center gap-3">
                    {modes.map((mode) => (
                        <ChoiceCard
                            key={mode.id}
                            active={data.mode === mode.id}
                            onClick={() => setData('mode', mode.id)}
                            title={`${mode.emoji} ${mode.label}`}
                            blurb={mode.blurb}
                        />
                    ))}
                </div>
                <InputError message={errors.mode} className="mt-2" />

                {/* 2. Heat level, only for Gen Z. `&&` renders the right side only when the left is true. */}
                {data.mode === 'genz' && (
                    <>
                        <p className="mt-10 mb-4 font-bold">
                            how cooked u tryna be?
                        </p>
                        <div className="flex flex-wrap justify-center gap-3">
                            {genzCooked.map((level) => (
                                <ChoiceCard
                                    key={level.id}
                                    active={data.level === level.id}
                                    onClick={() => setData('level', level.id)}
                                    title={`${level.emoji} ${level.label}`}
                                    blurb={level.blurb}
                                />
                            ))}
                        </div>
                        <InputError message={errors.level} className="mt-2" />
                    </>
                )}

                {/* 3. The file. A <label> wrapping a hidden <input type="file"> makes the whole button open the file picker. */}
                <motion.label
                    whileHover={{ scale: 1.04, rotate: -1 }}
                    whileTap={{ scale: 0.96 }}
                    className="mt-12 cursor-pointer rounded-full border-2 border-black bg-white px-8 py-4 text-lg font-bold shadow-[0_10px_30px_rgba(0,0,0,0.12)]"
                >
                    {data.cv ? `📄 ${data.cv.name}` : 'choose ur cv 📄'}
                    <input
                        type="file"
                        name="cv"
                        accept=".pdf,.docx,application/pdf,application/vnd.openxmlformats-officedocument.wordprocessingml.document"
                        className="hidden"
                        onChange={(event) =>
                            setData('cv', event.target.files?.[0] ?? null)
                        }
                    />
                </motion.label>
                <p className={`${mono} mt-3 text-xs text-black/40`}>
                    pdf or docx · max 5 mb · we don't keep it, promise
                </p>

                <InputError
                    message={errors.cv}
                    className="mt-4 max-w-md rounded-2xl bg-white/80 px-4 py-3 text-base"
                />

                <motion.button
                    type="submit"
                    disabled={processing || data.cv === null}
                    whileHover={{ scale: 1.05, rotate: -1 }}
                    whileTap={{ scale: 0.95 }}
                    className="mt-8 rounded-full bg-black px-10 py-5 text-xl font-bold text-[#d9ff7a] shadow-[0_10px_30px_rgba(0,0,0,0.25)] disabled:cursor-not-allowed disabled:opacity-40"
                >
                    cook it 🔥
                </motion.button>
            </form>

            <AnimatePresence>
                {processing && <Cooking uploaded={progress?.percentage} />}
            </AnimatePresence>
        </div>
    );
}

function ChoiceCard({
    active,
    onClick,
    title,
    blurb,
}: {
    active: boolean;
    onClick: () => void;
    title: string;
    blurb: string;
}) {
    return (
        <motion.button
            type="button"
            onClick={onClick}
            aria-pressed={active}
            whileTap={{ scale: 0.92 }}
            animate={{ y: active ? -4 : 0 }}
            className={`max-w-[15rem] rounded-2xl border-2 px-5 py-3 text-left transition-colors ${
                active
                    ? 'border-black bg-black text-white shadow-[0_8px_20px_rgba(0,0,0,0.2)]'
                    : 'border-black/10 bg-white/70 hover:border-black/30'
            }`}
        >
            <span className="text-lg font-bold">{title}</span>
            <span
                className={`block text-xs ${active ? 'text-white/60' : 'text-black/50'}`}
            >
                {blurb}
            </span>
        </motion.button>
    );
}

/**
 * Full-screen loading state while Claude reads the CV (10 to 30 seconds).
 * It cycles through funny status lines every 2.5 seconds.
 */
function Cooking({ uploaded }: { uploaded?: number }) {
    const [line, setLine] = useState(0);

    // useEffect runs after the component appears. The function it returns
    // runs when the component goes away, which stops the timer.
    useEffect(() => {
        const timer = window.setInterval(
            () => setLine((current) => (current + 1) % loadingLines.length),
            2500,
        );

        return () => window.clearInterval(timer);
    }, []);

    const stillUploading = uploaded !== undefined && uploaded < 100;

    return (
        <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex flex-col items-center justify-center gap-6 bg-black/90 px-6 text-center text-white"
            role="status"
            aria-live="polite"
        >
            <motion.span
                animate={{ rotate: [0, -12, 12, 0], scale: [1, 1.15, 1] }}
                transition={{ duration: 1.2, repeat: Infinity }}
                className="text-7xl"
            >
                🔥
            </motion.span>
            <p className="text-3xl font-extrabold">cooking ur cv…</p>
            <AnimatePresence mode="wait">
                <motion.p
                    key={stillUploading ? 'upload' : line}
                    initial={{ opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -8 }}
                    className={`${mono} text-sm text-[#d9ff7a]`}
                >
                    {stillUploading
                        ? `uploading… ${uploaded}%`
                        : loadingLines[line]}
                </motion.p>
            </AnimatePresence>
            <p className="max-w-xs text-xs text-white/40">
                this takes 10 to 30 seconds. don't close the tab.
            </p>
        </motion.div>
    );
}
