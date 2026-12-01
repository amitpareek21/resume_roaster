import type { Roast } from './mockup-data';

/**
 * Gen Z copy. Same roasts and same fixes as the other modes, rewritten in a
 * different voice. Mode changes the tone, never the substance.
 *
 * Slang ages fast. Keep it in one file like this so you can refresh it
 * without touching any component.
 */

export const genzCooked = [
    { id: 'easy', label: 'lightly toasted', emoji: '🍞', blurb: 'be nice-ish' },
    { id: 'hard', label: 'well done', emoji: '🔥', blurb: 'honest era' },
    {
        id: 'nightmare',
        label: 'burnt to a crisp',
        emoji: '💀',
        blurb: 'no mercy fr',
    },
] as const;

export const genzBoss = {
    name: 'HR bestie',
    handle: '@hr.bestie',
    avatar: '💅',
};

// `damage` stays the same as the main data. The UI multiplies it by 10 and
// calls it aura.
export const genzRoasts: Roast[] = [
    {
        move: 'buzzword check',
        line: '"results-driven team player" 💀 bestie so is my microwave',
        damage: 18,
    },
    {
        move: 'font crimes',
        line: 'three fonts on one page is giving ransom note',
        damage: 24,
    },
    {
        move: 'lore drop',
        line: '2019–2021 just… vanished?? where is the lore',
        damage: 31,
        crit: true,
    },
    {
        move: 'receipts pls',
        line: '"improved performance" by how much tho. numbers or it didn\'t happen',
        damage: 15,
    },
    {
        move: 'skills issue',
        line: 'listing microsoft word as a skill is lowkey a cry for help',
        damage: 22,
    },
];

export const groupReactions = ['💀', '😭', '🔥', '🫠', '😂'];

// Tier list rows, top to bottom. Your result sits in one of them.
export const genzTiers = [
    { tier: 'S', label: 'ate. no crumbs.', colour: 'bg-[#ff7eb6]' },
    { tier: 'A', label: 'main character', colour: 'bg-[#ffb36b]' },
    { tier: 'B', label: 'lowkey valid', colour: 'bg-[#ffe66b]' },
    { tier: 'C', label: 'side character', colour: 'bg-[#b8f26b]' },
    { tier: 'D', label: 'npc', colour: 'bg-[#8fd3ff]' },
];

export const genzYourTier = 'B';

export const genzBadges = [
    { name: 'delulu era', detail: 'claimed "expert" in 9 things', emoji: '🦄' },
    { name: 'buzzword bingo', detail: '"synergy" x4. full card', emoji: '🎯' },
    {
        name: 'survived the cook',
        detail: '10+ rounds on well done',
        emoji: '🧯',
    },
    { name: 'missing lore', detail: 'mystery 2-year gap', emoji: '🕵️' },
];

export const genzGlowUps = [
    {
        name: 'receipts',
        fix: 'swap "improved performance" for "cut page load by 40%". numbers = aura.',
        boost: '+150 aura',
    },
    {
        name: 'one font only',
        fix: 'pick one clean font. use bold, not 3 colours.',
        boost: '+100 aura',
    },
    {
        name: 'explain the lore',
        fix: 'one honest line for 2019–2021: freelance, study, family. done.',
        boost: '+200 aura',
    },
    {
        name: 'skills detox',
        fix: 'delete word + outlook. lead with laravel, react, sql.',
        boost: '+120 aura',
    },
];
