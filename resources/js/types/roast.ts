/**
 * TypeScript types for a roast. They mirror the JSON shapes written in
 * resources/views/prompts/genz.blade.php and chat.blade.php, and the checks in
 * app/Services/RoastService.php. If you change a prompt's JSON, change it
 * here too.
 *
 * A `type` only describes data; it doesn't exist at runtime. TypeScript uses
 * it to warn you while you type, for example if you misspell `glow_ups`.
 */

export type Tier = 'S' | 'A' | 'B' | 'C' | 'D';

export type Level = 'easy' | 'hard' | 'nightmare';

/** One real problem in the CV, with the line it's about and a fix. */
export type Issue = {
    id: string;
    quote: string;
    problem: string;
    fix: string;
    severity: number; // 1 (polish) to 5 (could get the CV rejected)
};

/** Fields every roast has, in both modes. */
type RoastBase = {
    score: number; // 0 to 10000
    tier: Tier;
    strengths: string[];
    level: Level | null;
    file_type: 'pdf' | 'docx';
};

export type GenzRoast = RoastBase & {
    tier_label: string;
    share_line: string;
    opener: string;
    roasts: (Issue & { move: string; line: string; aura_damage: number })[];
    badges: { name: string; detail: string; emoji: string }[];
    glow_ups: { id: string; name: string; fix: string; boost: string }[];
};

/**
 * A "union" type: a message is exactly one of these three shapes. Checking
 * `message.kind` tells TypeScript which one you have.
 */
export type ChatRoastMessage =
    | { kind: 'text'; text: string; reaction: string | null }
    | { kind: 'voice'; transcript: string; duration: string }
    | { kind: 'fixes'; title: string; items: string[] };

export type ChatRoast = RoastBase & {
    issues: Issue[];
    contacts: {
        id: 'hr' | 'dad' | 'brother' | 'mom' | 'gf';
        /** The ❤️ partner's gender. Older saved roasts don't have it. */
        gender?: 'male' | 'female';
        covers: string[];
        messages: ChatRoastMessage[];
    }[];
};

/** The props Laravel passes to a results page (see RoastController@show). */
export type RoastPageProps<TRoast> = {
    roast?: TRoast;
    shareUrl?: string;
};
