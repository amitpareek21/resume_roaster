import { Head, Link } from '@inertiajs/react';
import { AnimatePresence, motion } from 'motion/react';
import { useEffect, useMemo, useRef, useState } from 'react';
import {
    contacts as placeholderContacts,
    preview,
} from '@/components/mockup/chat-data';
import type { ChatMessage, Contact } from '@/components/mockup/chat-data';
import MockupSwitcher from '@/components/mockup/mockup-switcher';
import { useClipboard } from '@/hooks/use-clipboard';
import { home } from '@/routes';
import type { ChatRoast, RoastPageProps } from '@/types/roast';

/**
 * CHAT: you sent your CV to four people and they all replied.
 * A chat list with unread badges on the left; tap a chat to watch the
 * replies arrive one by one on the right (or full screen on phones).
 *
 * It uses familiar messenger patterns (bubbles, ticks, typing…, voice notes)
 * with its own green colours and branding, so it can't pass as a real app's chat.
 *
 * With a real `roast` prop (/roast/{id}/chat), the messages come from Claude.
 * Without one (/mockup/chat), it falls back to the placeholder chats.
 */

const accent = '#13a05a';
const font = 'font-[Plus_Jakarta_Sans,ui-sans-serif,system-ui,sans-serif]';

type Id = Contact['id'];

/** Shows a clock time like "9:47", counting minutes from 9:41. */
function clock(minutesAfter: number): string {
    const total = 9 * 60 + 41 + minutesAfter;

    return `${Math.floor(total / 60)}:${String(total % 60).padStart(2, '0')}`;
}

/**
 * The ❤️ partner's avatar, from the gender Claude picked for them.
 * Older saved roasts have no gender, so they keep the persona's avatar.
 */
function partnerAvatar(gender?: 'male' | 'female'): string | undefined {
    switch (gender) {
        case 'male':
            return '👨🏽';
        case 'female':
            return '👩🏽';
        default:
            return undefined;
    }
}

/**
 * Turn Claude's replies into the Contact shape the chat UI already uses.
 * Names, avatars and colours stay in chat-data.ts; Claude only writes the
 * messages. The frontend adds the PDF bubble and the times.
 */
function fromRoast(roast: ChatRoast): Contact[] {
    const cv: ChatMessage = {
        from: 'me',
        kind: 'doc',
        file: `CV.${roast.file_type}`,
        meta: roast.file_type.toUpperCase(),
        time: clock(0),
    };

    // Keep the mockup's order (Dad first) and look up each person's details.
    return placeholderContacts.flatMap((persona, personIndex) => {
        const replies = roast.contacts.find((c) => c.id === persona.id);

        if (!replies) {
            return [];
        }

        // Each person starts replying a little later than the one before.
        const start = 2 + personIndex * 3;
        const messages: ChatMessage[] = replies.messages.map((m, i) => {
            const time = clock(start + Math.floor(i / 2));

            switch (m.kind) {
                case 'text':
                    return {
                        from: 'them',
                        kind: 'text',
                        text: m.text,
                        time,
                        reaction: m.reaction ?? undefined,
                    };
                case 'voice':
                    return {
                        from: 'them',
                        kind: 'voice',
                        duration: m.duration,
                        transcript: m.transcript,
                        time,
                    };
                case 'fixes':
                    return {
                        from: 'them',
                        kind: 'fixes',
                        title: m.title,
                        items: m.items,
                        time,
                    };
            }
        });

        return [
            {
                ...persona,
                avatar: partnerAvatar(replies.gender) ?? persona.avatar,
                unread: messages.length,
                time: messages.at(-1)?.time ?? clock(start),
                messages: [cv, ...messages],
            },
        ];
    });
}

export default function ChatMockup({
    roast,
    shareUrl,
}: RoastPageProps<ChatRoast>) {
    // useMemo only rebuilds the list when `roast` changes.
    const contacts = useMemo(
        () => (roast ? fromRoast(roast) : placeholderContacts),
        [roast],
    );
    const live = roast !== undefined;

    return <ChatScreen contacts={contacts} live={live} shareUrl={shareUrl} />;
}

function ChatScreen({
    contacts,
    live,
    shareUrl,
}: {
    contacts: Contact[];
    live: boolean;
    shareUrl?: string;
}) {
    const [selected, setSelected] = useState<Id>('dad');
    // Phones show one pane at a time; this says which.
    const [mobileView, setMobileView] = useState<'list' | 'thread'>('list');
    // A Set (a list with no duplicates) of chats you've opened.
    const [read, setRead] = useState<Set<Id>>(() => new Set<Id>(['dad']));

    const open = (id: Id) => {
        setSelected(id);
        setMobileView('thread');
        // State must be replaced, not changed in place, so make a new Set.
        setRead((prev) => new Set(prev).add(id));
    };

    const contact = contacts.find((c) => c.id === selected) ?? contacts[0];

    return (
        <div
            className={`min-h-screen bg-[#ece7e1] ${font} text-[#1d1b1a] antialiased`}
        >
            <Head title="Resume Roaster · Chat">
                <link
                    rel="stylesheet"
                    href="https://fonts.bunny.net/css?family=plus-jakarta-sans:400,500,600,700,800"
                />
            </Head>

            <div className="mx-auto max-w-6xl px-0 pt-0 pb-0 md:px-6 md:pt-10 md:pb-28">
                <div className="mb-6 hidden text-center md:block">
                    <p className="text-sm font-semibold tracking-widest text-black/40 uppercase">
                        Chat mode
                    </p>
                    <h1 className="mt-1 text-4xl font-extrabold tracking-tight">
                        You shared your resume. Everyone replied.
                    </h1>
                </div>

                {/* The "app" frame */}
                <div className="flex h-[calc(100svh-4.5rem)] overflow-hidden bg-white md:h-[min(46rem,calc(100svh-13rem))] md:min-h-[32rem] md:rounded-3xl md:shadow-[0_30px_80px_rgba(0,0,0,0.15)]">
                    <aside
                        className={`w-full shrink-0 flex-col border-r border-black/5 md:flex md:w-[22rem] ${
                            mobileView === 'list' ? 'flex' : 'hidden'
                        }`}
                    >
                        <ChatList
                            contacts={contacts}
                            selected={selected}
                            read={read}
                            onOpen={open}
                            live={live}
                        />
                    </aside>

                    <main
                        className={`min-w-0 flex-1 flex-col md:flex ${mobileView === 'thread' ? 'flex' : 'hidden'}`}
                    >
                        {/* key={contact.id}: switching chats gives a fresh Thread,
                            so its message reveal starts over from the top. */}
                        <Thread
                            key={contact.id}
                            contact={contact}
                            shareUrl={shareUrl}
                            onBack={() => setMobileView('list')}
                        />
                    </main>
                </div>
            </div>

            {/* One mode is generated per roast, so switching only works on the mockups. */}
            {!live && <MockupSwitcher current="chat" />}
        </div>
    );
}

/* ------------------------------------------------------------------ */
/* Chat list                                                           */
/* ------------------------------------------------------------------ */

function ChatList({
    contacts,
    selected,
    read,
    onOpen,
    live,
}: {
    contacts: Contact[];
    selected: Id;
    read: Set<Id>;
    onOpen: (id: Id) => void;
    live: boolean;
}) {
    const unreadTotal = contacts
        .filter((c) => !read.has(c.id))
        .reduce((sum, c) => sum + c.unread, 0);

    return (
        <>
            <div className="px-5 pt-6 pb-4">
                <div className="flex items-center justify-between">
                    <p
                        className="text-xs font-bold tracking-widest uppercase"
                        style={{ color: accent }}
                    >
                        Resume Roaster
                    </p>
                    <span className="text-xl text-black/40">⋮</span>
                </div>
                <h2 className="mt-3 text-2xl leading-tight font-extrabold">
                    When you shared your resume…
                </h2>
                <p className="mt-1 text-sm text-black/50">
                    4 people replied ·{' '}
                    <span className="font-semibold text-black/70">
                        {unreadTotal} unread
                    </span>
                </p>
                <div className="mt-4 rounded-full bg-[#f3efeb] px-4 py-2.5 text-sm text-black/40">
                    🔍 Search chats
                </div>
            </div>

            <ul className="flex-1 overflow-y-auto">
                {contacts.map((c, i) => {
                    const unread = !read.has(c.id);
                    const active = c.id === selected;

                    return (
                        <motion.li
                            key={c.id}
                            initial={{ opacity: 0, x: -20 }}
                            animate={{ opacity: 1, x: 0 }}
                            transition={{ delay: i * 0.08 }}
                        >
                            <button
                                type="button"
                                onClick={() => onOpen(c.id)}
                                className={`flex w-full items-center gap-3 px-5 py-3.5 text-left transition ${
                                    active
                                        ? 'md:bg-[#e9f6ee]'
                                        : 'hover:bg-black/[0.03]'
                                }`}
                            >
                                <Avatar contact={c} />
                                <div className="min-w-0 flex-1 border-b border-black/5 pb-3.5">
                                    <div className="flex items-baseline justify-between gap-2">
                                        <p className="truncate font-bold">
                                            {c.name}
                                        </p>
                                        <span
                                            className="shrink-0 text-xs font-semibold"
                                            style={{
                                                color: unread
                                                    ? accent
                                                    : 'rgba(0,0,0,0.4)',
                                            }}
                                        >
                                            {c.time}
                                        </span>
                                    </div>
                                    <div className="mt-0.5 flex items-center justify-between gap-3">
                                        <p
                                            className={`truncate text-sm ${unread ? 'font-semibold text-black/80' : 'text-black/50'}`}
                                        >
                                            {c.status === 'typing…' &&
                                            unread ? (
                                                <span style={{ color: accent }}>
                                                    typing…
                                                </span>
                                            ) : (
                                                preview(c)
                                            )}
                                        </p>
                                        <AnimatePresence>
                                            {unread && (
                                                <motion.span
                                                    initial={{ scale: 0 }}
                                                    animate={{ scale: 1 }}
                                                    exit={{ scale: 0 }}
                                                    className="flex h-5 min-w-5 shrink-0 items-center justify-center rounded-full px-1.5 text-[11px] font-bold text-white"
                                                    style={{
                                                        backgroundColor: accent,
                                                    }}
                                                >
                                                    {c.unread}
                                                </motion.span>
                                            )}
                                        </AnimatePresence>
                                    </div>
                                </div>
                            </button>
                        </motion.li>
                    );
                })}
            </ul>

            <div className="border-t border-black/5 px-5 py-4">
                {live ? (
                    <Link
                        href={home()}
                        className="block w-full rounded-full py-3 text-center font-bold text-white shadow-[0_8px_20px_rgba(19,160,90,0.35)]"
                        style={{ backgroundColor: accent }}
                    >
                        + Roast another CV
                    </Link>
                ) : (
                    <button
                        type="button"
                        className="w-full rounded-full py-3 font-bold text-white shadow-[0_8px_20px_rgba(19,160,90,0.35)]"
                        style={{ backgroundColor: accent }}
                    >
                        + Share CV with someone new
                    </button>
                )}
            </div>
        </>
    );
}

function Avatar({
    contact,
    size = 'size-12',
}: {
    contact: Contact;
    size?: string;
}) {
    return (
        <span
            className={`relative flex ${size} shrink-0 items-center justify-center rounded-full text-2xl ${contact.avatarBg}`}
        >
            {contact.avatar}
            {contact.status === 'online' && (
                <span className="absolute right-0 bottom-0 size-3.5 rounded-full border-2 border-white bg-[#35c759]" />
            )}
        </span>
    );
}

/* ------------------------------------------------------------------ */
/* Thread                                                              */
/* ------------------------------------------------------------------ */

const REVEAL_EVERY_MS = 1100;

/**
 * Shows messages one at a time, as if they're arriving live.
 * Returns how many messages should be visible right now.
 */
function useReveal(total: number) {
    const [visible, setVisible] = useState(1); // your CV is already sent

    useEffect(() => {
        const timer = window.setInterval(() => {
            setVisible((v) => {
                if (v >= total) {
                    window.clearInterval(timer);

                    return v;
                }

                return v + 1;
            });
        }, REVEAL_EVERY_MS);

        return () => window.clearInterval(timer);
    }, [total]);

    return visible;
}

function Thread({
    contact,
    shareUrl,
    onBack,
}: {
    contact: Contact;
    shareUrl?: string;
    onBack: () => void;
}) {
    const [copied, copy] = useClipboard();
    const visible = useReveal(contact.messages.length);
    const typing = visible < contact.messages.length;
    const scroller = useRef<HTMLDivElement>(null);

    // Keep the newest message in view, like a real chat.
    useEffect(() => {
        scroller.current?.scrollTo({
            top: scroller.current.scrollHeight,
            behavior: 'smooth',
        });
    }, [visible]);

    return (
        <>
            <header className="flex items-center gap-3 border-b border-black/5 bg-white px-4 py-3">
                <button
                    type="button"
                    onClick={onBack}
                    className="text-2xl text-black/50 md:hidden"
                    aria-label="Back to chats"
                >
                    ‹
                </button>
                <Avatar contact={contact} size="size-10" />
                <div className="min-w-0 flex-1">
                    <p className="truncate font-bold">{contact.name}</p>
                    <p
                        className="text-xs"
                        style={{ color: typing ? accent : 'rgba(0,0,0,0.45)' }}
                    >
                        {typing
                            ? 'typing…'
                            : contact.status === 'typing…'
                              ? 'online'
                              : contact.status}
                    </p>
                </div>
                <button
                    type="button"
                    onClick={() => shareUrl && copy(shareUrl)}
                    className="rounded-full border border-black/10 px-3 py-1.5 text-xs font-bold"
                >
                    {copied ? 'Link copied ✓' : 'Share chat ↗'}
                </button>
            </header>

            {/* Wallpaper: faint repeating doodles drawn with CSS gradients */}
            <div
                ref={scroller}
                className="flex-1 overflow-y-auto bg-[#f2f0ea] bg-[radial-gradient(rgba(19,160,90,0.10)_1.5px,transparent_1.5px),radial-gradient(rgba(0,0,0,0.04)_1px,transparent_1px)] bg-[size:28px_28px,14px_14px] bg-[position:0_0,7px_7px] px-4 py-5 md:px-10"
            >
                <p className="mx-auto mb-4 w-fit rounded-lg bg-white/80 px-3 py-1 text-xs font-semibold text-black/45 shadow-sm">
                    Today
                </p>

                <div className="flex flex-col gap-2">
                    <AnimatePresence initial={false}>
                        {contact.messages.slice(0, visible).map((m, i) => (
                            <motion.div
                                key={i}
                                initial={{ opacity: 0, y: 16, scale: 0.96 }}
                                animate={{ opacity: 1, y: 0, scale: 1 }}
                                transition={{
                                    type: 'spring',
                                    stiffness: 420,
                                    damping: 30,
                                }}
                                className={`flex ${m.from === 'me' ? 'justify-end' : 'justify-start'}`}
                            >
                                <Bubble message={m} />
                            </motion.div>
                        ))}
                    </AnimatePresence>

                    {typing && (
                        <div className="flex w-fit gap-1 rounded-2xl rounded-tl-sm bg-white px-4 py-3 shadow-sm">
                            {[0, 1, 2].map((i) => (
                                <motion.span
                                    key={i}
                                    animate={{
                                        y: [0, -4, 0],
                                        opacity: [0.4, 1, 0.4],
                                    }}
                                    transition={{
                                        duration: 0.7,
                                        repeat: Infinity,
                                        delay: i * 0.15,
                                    }}
                                    className="size-2 rounded-full bg-black/40"
                                />
                            ))}
                        </div>
                    )}
                </div>

                <p className="mt-6 text-center text-[11px] font-semibold text-black/30">
                    🔥 roasted by Resume Roaster
                </p>
            </div>

            <footer className="flex items-center gap-3 border-t border-black/5 bg-white px-4 py-3">
                <span className="text-xl text-black/40">😊</span>
                <span className="flex-1 truncate rounded-full bg-[#f3efeb] px-4 py-2.5 text-sm text-black/40">
                    Reply to {contact.name.split(' ')[0]}…
                </span>
                <span
                    className="flex size-10 items-center justify-center rounded-full text-white"
                    style={{ backgroundColor: accent }}
                >
                    🎤
                </span>
            </footer>
        </>
    );
}

function Ticks() {
    return (
        <span
            className="ml-1 text-[11px] font-bold tracking-[-0.25em]"
            style={{ color: accent }}
        >
            ✓✓
        </span>
    );
}

function Bubble({ message: m }: { message: ChatMessage }) {
    const mine = m.from === 'me';
    const shape = mine
        ? 'rounded-2xl rounded-tr-sm bg-[#dcf4e3]'
        : 'rounded-2xl rounded-tl-sm bg-white';

    // A `switch` on m.kind: TypeScript knows exactly which fields exist in
    // each branch, because ChatMessage is a "union" of four shapes.
    switch (m.kind) {
        case 'doc':
            return (
                <div className={`${shape} w-64 p-2 shadow-sm`}>
                    <div className="flex items-center gap-3 rounded-xl bg-white/70 p-3">
                        <span className="flex size-10 items-center justify-center rounded-lg bg-[#13a05a] text-xs font-extrabold text-white">
                            {m.file.split('.').pop()?.toUpperCase()}
                        </span>
                        <div className="min-w-0">
                            <p className="truncate text-sm font-bold">
                                {m.file}
                            </p>
                            <p className="text-xs text-black/45">{m.meta}</p>
                        </div>
                    </div>
                    <p className="mt-1 px-1 text-right text-[11px] text-black/45">
                        {m.time}
                        <Ticks />
                    </p>
                </div>
            );

        case 'voice':
            return (
                <div className={`${shape} w-64 px-3 py-2.5 shadow-sm`}>
                    <div className="flex items-center gap-3">
                        <span
                            className="flex size-9 shrink-0 items-center justify-center rounded-full text-sm text-white"
                            style={{ backgroundColor: accent }}
                        >
                            ▶
                        </span>
                        <div className="flex h-8 flex-1 items-center gap-[3px]">
                            {[
                                4, 9, 14, 7, 18, 11, 6, 15, 20, 9, 13, 5, 16,
                                10, 7, 12, 18, 8,
                            ].map((h, i) => (
                                <span
                                    key={i}
                                    style={{ height: h }}
                                    className="w-[3px] rounded-full bg-black/25"
                                />
                            ))}
                        </div>
                        <span className="text-[11px] text-black/45">
                            {m.duration}
                        </span>
                    </div>
                    {/* Real voice notes come with what was said. */}
                    {m.transcript && (
                        <p className="mt-2 border-t border-black/5 pt-2 text-[13px] leading-snug text-black/70 italic">
                            “{m.transcript}”
                        </p>
                    )}
                </div>
            );

        case 'fixes':
            return (
                <div
                    className={`${shape} max-w-[85%] overflow-hidden shadow-sm md:max-w-sm`}
                >
                    <div
                        className="px-4 pt-3 pb-1 text-xs font-bold tracking-wide uppercase"
                        style={{ color: accent }}
                    >
                        📌 {m.title}
                    </div>
                    <ul className="px-4 pb-2">
                        {/* The index as key: two checklist items could have the same text. */}
                        {m.items.map((item, index) => (
                            <li
                                key={index}
                                className="flex gap-2 border-b border-black/5 py-2 text-sm last:border-b-0"
                            >
                                <span className="text-black/30">☐</span>
                                {item}
                            </li>
                        ))}
                    </ul>
                    <p className="px-4 pb-2 text-right text-[11px] text-black/40">
                        {m.time}
                    </p>
                </div>
            );

        case 'text':
            return (
                <div
                    className={`relative ${shape} max-w-[85%] px-3.5 py-2 shadow-sm md:max-w-md ${m.reaction ? 'mb-3' : ''}`}
                >
                    <p className="text-[15px] leading-snug">
                        {m.text}
                        {/* Invisible spacer so the time never overlaps the text */}
                        <span className="invisible ml-2 text-[11px]">
                            {m.time}
                        </span>
                    </p>
                    <span className="absolute right-3 bottom-1.5 text-[11px] text-black/40">
                        {m.time}
                        {mine && <Ticks />}
                    </span>
                    {m.reaction && (
                        <motion.span
                            initial={{ scale: 0 }}
                            animate={{ scale: [0, 1.4, 1] }}
                            transition={{ delay: 0.4 }}
                            className="absolute -bottom-3.5 left-3 rounded-full border border-black/5 bg-white px-1.5 py-0.5 text-xs shadow-sm"
                        >
                            {m.reaction}
                        </motion.span>
                    )}
                </div>
            );
    }
}
