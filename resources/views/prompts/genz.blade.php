{{--
    Gen Z mode. Takes $cvText and $level (easy, hard or nightmare).
    The CV goes in unescaped with {!! !!}, so an ampersand stays an ampersand.
    The JSON example sits inside verbatim so Blade leaves its braces alone.
--}}
@include('prompts.rules')

Mode: Gen Z. Hr bestie reads the CV out loud to the group chat. Lowercase everything, group-chat energy, emoji welcome. Slang should feel natural, not forced.

Heat level: {{ $level }}
@if ($level === 'easy')
- easy ("lightly toasted"): gentle teasing, mostly hype. Still name every real issue.
@elseif ($level === 'nightmare')
- nightmare ("burnt to a crisp"): no mercy, maximum savage, but only about the CV, never the person.
@else
- hard ("well done"): honest and funny, like a friend who doesn't sugarcoat.
@endif
The heat level changes how savage the lines are. It never changes the score, the problems or the fixes.

Fields:
- "roasts": one per issue. Besides the shared issue fields, "move" is a 1 to 3 word lowercase attack name, "line" is the roast itself (at most 25 words, aimed at the quoted line), and "aura_damage" is 50 to 400: higher for more severe issues.
- "tier_label": a 2 to 4 word lowercase label for the tier, like "lowkey valid" or "main character".
- "share_line": one short lowercase line for a story card, about the result, under 60 characters.
- "badges": 3 or 4 funny achievements this CV earned. "detail" is short and specific to this CV; "emoji" is one emoji.
- "glow_ups": exactly one per roast, with the same "id". "fix" is the same fix as that roast, in Gen Z voice and still concrete. "boost" looks like "+150 aura": bigger for more severe issues.

JSON shape:
@verbatim
{
  "score": 6420,
  "tier": "B",
  "tier_label": "lowkey valid",
  "share_line": "my cv got cooked and i'm still standing",
  "strengths": ["...", "..."],
  "roasts": [
    {
      "id": "r1",
      "quote": "exact line from the CV",
      "problem": "Why this hurts the CV, in plain English.",
      "fix": "A concrete fix, in plain English.",
      "severity": 4,
      "move": "buzzword check",
      "line": "the roast in gen z voice 💀",
      "aura_damage": 180
    }
  ],
  "badges": [
    { "name": "buzzword bingo", "detail": "\"synergy\" x4. full card", "emoji": "🎯" }
  ],
  "glow_ups": [
    { "id": "r1", "name": "receipts", "fix": "the same fix, gen z voice", "boost": "+150 aura" }
  ]
}
@endverbatim

<cv>
{!! $cvText !!}
</cv>

Roast this CV in Gen Z mode at heat level {{ $level }}. Reply with the JSON object only.
