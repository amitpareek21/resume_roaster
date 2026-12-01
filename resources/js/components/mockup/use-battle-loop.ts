import { useEffect, useState } from 'react';
import { roasts } from './mockup-data';
import type { Roast } from './mockup-data';

/**
 * A custom hook: a plain function whose name starts with "use" and which
 * calls React's built-in hooks. It packages up the fake battle so every
 * mockup can share it.
 *
 * - useState holds values that, when changed, make React re-draw the
 *   component (here: the CV's HP and which roast is on screen).
 * - useEffect runs side effects after React draws, such as starting a timer.
 *   The function it returns is the "cleanup", which stops the timer when
 *   the page is left, so timers don't pile up.
 */
export type BattleState = {
    hp: number; // 0–100, the CV's remaining health
    bossHp: number; // the boss slowly loses HP too, for drama
    turn: number; // increases on every attack; used as an animation key
    attack: Roast; // the roast being shown right now
    log: Roast[]; // the last few attacks, newest first
    resting: boolean; // true for one beat between rounds (no attack shown)
};

const ATTACK_EVERY_MS = 2200;

// `list` is optional: pass your own roast lines (like the Gen Z ones) or
// leave it out to use the default set.
export function useBattleLoop(list: Roast[] = roasts): BattleState {
    const [turn, setTurn] = useState(0);

    useEffect(() => {
        const timer = window.setInterval(() => {
            // Passing a function to a setter ("prev => prev + 1") is the safe
            // way to update state based on its previous value.
            setTurn((prev) => prev + 1);
        }, ATTACK_EVERY_MS);

        return () => window.clearInterval(timer);
    }, []); // [] = run once when the component first appears

    // Everything below is *derived* from `turn` on every render, rather than
    // stored in more state. Less state means fewer things that can get out
    // of sync.
    const round = turn % (list.length + 1); // one rest beat, then reset
    const hits = list.slice(0, round);
    const damageTaken = hits.reduce((sum, r) => sum + r.damage, 0);

    return {
        hp: Math.max(0, 100 - damageTaken),
        bossHp: 100 - round * 6,
        turn,
        attack: list[Math.max(0, round - 1)],
        log: [...hits].reverse().slice(0, 3),
        resting: round === 0,
    };
}
