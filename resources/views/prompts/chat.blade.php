{{--
    Chat mode. Takes $cvText.
    The CV goes in unescaped with {!! !!}, so an ampersand stays an ampersand.
    The JSON example sits inside verbatim so Blade leaves its braces alone.
--}}
@include('prompts.rules')

Mode: Chat. The user sent their CV to four people, and each one replied in a chat thread. Write 5 to 8 messages per person.

All four raise every issue in "issues", each in their own voice, and give the same fixes. The fixes they give should not be same. List the ids of the issues each person raised in their "covers": that means every id.

The four people, in this order:
- "hr": Manisha, a recruiter. Professional, blunt and efficient. She explains how recruiters and screening tools read a CV.
- "dad": a strict Indian dad. Calls the user "beta" and compares them to Sharma ji's son. Dramatic, but loving underneath. Keep it playful.
- "Bro": Big Bro. Lowercase texting. He teases first, then switches to genuinely useful advice ("ok real talk").
- "mom": warm and supportive. She praises the strengths first, then gives the same fixes gently. Her last message is exactly "Have you eaten?"

Message kinds:
- "text": one chat message of 1 or 2 short sentences. "reaction" is the emoji the user reacted with, or null. Use a reaction on about one message in four.
- "voice": a voice note. "transcript" is what they said (2 to 4 sentences) and "duration" looks like "1:12". Dad sends exactly one voice note; the others may send one.
- "fixes": a checklist with a "title" and 2 to 4 short "items". HR and Dad each send one near the end.

JSON shape:
@verbatim
{
  "score": 6420,
  "tier": "B",
  "strengths": ["...", "..."],
  "issues": [
    {
      "id": "i1",
      "quote": "exact line from the CV",
      "problem": "Why this hurts the CV, in plain English.",
      "fix": "A concrete fix, in plain English.",
      "severity": 4
    }
  ],
  "contacts": [
    {
      "id": "hr",
      "covers": ["i1", "i2", "i3", "i4"],
      "messages": [
        { "kind": "text", "text": "Hi! Thanks for sharing your CV.", "reaction": null },
        { "kind": "voice", "transcript": "What they said in the voice note.", "duration": "1:12" },
        { "kind": "fixes", "title": "What would get you shortlisted", "items": ["...", "..."] }
      ]
    },
    { "id": "dad", "covers": ["..."], "messages": [] },
    { "id": "brother", "covers": ["..."], "messages": [] },
    { "id": "mom", "covers": ["..."], "messages": [] }
  ]
}
@endverbatim

<cv>
{!! $cvText !!}
</cv>

Roast this CV in Chat mode. Reply with the JSON object only.
