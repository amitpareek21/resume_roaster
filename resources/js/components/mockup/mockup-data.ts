/**
 * Placeholder content shared by all three mockups.
 *
 * Keeping data separate from the components that display it is a common
 * React habit: the three styles differ only in how they look, so they all
 * read from this one file. When the real backend exists, Laravel will pass
 * this same shape in as Inertia "props" instead.
 */

export type Difficulty = {
    id: 'easy' | 'hard' | 'nightmare';
    label: string;
    blurb: string;
};

export type Roast = {
    line: string;
    move: string;
    damage: number;
    crit?: boolean;
    // Only real roasts have these. The `?` means "optional".
    id?: string;
    quote?: string;
};

export type Achievement = {
    name: string;
    detail: string;
    icon: string;
};

export type PowerUp = {
    name: string;
    fix: string;
    boost: string;
};

export const difficulties: Difficulty[] = [
    { id: 'easy', label: 'Easy', blurb: 'Gentle feedback. Mostly.' },
    { id: 'hard', label: 'Hard', blurb: 'A recruiter on a Monday.' },
    { id: 'nightmare', label: 'Nightmare', blurb: 'No mercy. No survivors.' },
];

export const candidate = {
    name: 'CV_final_FINAL_v3.pdf',
    title: 'Senior Synergy Engineer',
    level: 7,
};

export const boss = {
    name: 'The Recruiter',
    title: 'Keeper of the ATS Gate',
    level: 99,
};

export const roasts: Roast[] = [
    {
        move: 'Buzzword Barrage',
        line: '"Results-driven team player"? So is my microwave.',
        damage: 18,
    },
    {
        move: 'Format Shredder',
        line: 'Three fonts, two colours and a clip-art handshake. Bold.',
        damage: 24,
    },
    {
        move: 'Gap Inspector',
        line: '2019 to 2021 is just... vibes?',
        damage: 31,
        crit: true,
    },
    {
        move: 'Metric Drain',
        line: '"Improved performance." By how much? Of what? For whom?',
        damage: 15,
    },
    {
        move: 'Skills Section Slam',
        line: 'You listed Microsoft Word as a skill. In 2026.',
        damage: 22,
    },
];

export const result = {
    score: 6420,
    maxScore: 10000,
    rankIndex: 2,
    turns: 12,
    critsTaken: 3,
};

export const ranks = [
    'Intern Tier',
    'Junior Grinder',
    'Mid-Level Menace',
    'Senior Slayer',
    'Legendary Hire',
];

export const achievements: Achievement[] = [
    {
        name: 'Buzzword Overload',
        detail: 'Used "synergy" 4 times',
        icon: '💬',
    },
    {
        name: 'Font Collector',
        detail: '3+ fonts on one page',
        icon: '🔤',
    },
    {
        name: 'Survivor',
        detail: 'Lasted 10+ turns on Hard',
        icon: '🛡️',
    },
    { name: 'Ghost Years', detail: 'Unexplained 2-year gap', icon: '👻' },
];

export const powerUps: PowerUp[] = [
    {
        name: 'Quantify It',
        fix: 'Swap "improved performance" for "cut page load by 40%".',
        boost: '+15 ATK',
    },
    {
        name: 'One Font Rule',
        fix: 'Pick one clean font. Use weight, not colour, for emphasis.',
        boost: '+10 DEF',
    },
    {
        name: 'Gap Shield',
        fix: 'Add one honest line for 2019–2021: freelance, study, family.',
        boost: '+20 HP',
    },
    {
        name: 'Skill Purge',
        fix: 'Drop Word and Outlook. Lead with Laravel, React, SQL.',
        boost: '+12 SPD',
    },
];
