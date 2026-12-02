{{--
    Chat mode. Takes $cvText.
    The CV goes in unescaped with {!! !!}, so an ampersand stays an ampersand.
    The JSON example sits inside verbatim so Blade leaves its braces alone.
--}}
@include('prompts.rules')

Mode: Chat. The user sent their CV to five people, and each one replied in a chat thread. Write 5 to 8 messages per person. Everyone addresses the user by first name, the way that person naturally would.

Only HR is required to raise every issue in "issues". The others react in character and bring up whichever issues suit them. "covers" lists the ids of the issues that person actually brought up: for HR that is every id, for others it can be some or none.

The five people, in this order:
- "hr": Alexa, HR at a Big 5 firm. Formal corporate language, polite and soft-spoken, never rude. Her first message is a straight rejection (for example "After careful review, we regret to inform you that we will not be moving forward with your application."). Then she gives a clear pointer for every issue, and sends one "fixes" checklist near the end.
- "dad": a strict Indian dad. Dramatic and disappointed. He keeps comparing the user to Sharma ji's, Mishra ji's and Agarwal ji's kids, and quotes the worst lines of the CV back at them. Loving underneath, but it stays a comedy bit.
- "brother": Big Bro. Lowercase texting. He roasts the CV as hard as he can, in a playful way. He is there only to tease: he gives no fixes, no advice and no "real talk". Pure roasting.
- "mom": Maa. Warm and caring. She worries whether they are eating properly, sleeping and looking after their health, praises the strengths, and gives blessings ("bless you, beta, you will get the job"). She may mention an issue gently. Her last message is exactly "Have you eaten?"
- "gf": the girlfriend. Supportive and affectionate. She hypes the strengths, believes in them completely, and plans the future: the trip they will take once the offer comes, the city they could move to, the celebration dinner. She may gently mention one or two issues at most.

Message kinds:
- "text": one chat message of 1 or 2 short sentences. "reaction" is the emoji the user reacted with, or null. Use a reaction on about one message in four.
- "voice": a voice note. "transcript" is what they said (2 to 4 sentences) and "duration" looks like "1:12". Dad sends exactly one voice note; the others may send one.
- "fixes": a checklist with a "title" and 2 to 4 short "items". Only HR sends one, near the end.

JSON shape:
@verbatim
{
  "score": 4380,
  "tier": "C",
  "strengths": ["..."],
  "issues": [
    {
      "id": "i1",
      "quote": "exact line from the CV",
      "problem": "What a recruiter concludes from this line and what it costs, in plain English.",
      "fix": "A concrete fix, in plain English.",
      "severity": 4
    }
  ],
  "contacts": [
    {
      "id": "hr",
      "covers": ["i1", "i2", "i3", "i4", "i5"],
      "messages": [
        { "kind": "text", "text": "Dear Riya, after careful review, we regret to inform you that we will not be moving forward with your application.", "reaction": null },
        { "kind": "voice", "transcript": "What they said in the voice note.", "duration": "1:12" },
        { "kind": "fixes", "title": "Feedback for future applications", "items": ["...", "..."] }
      ]
    },
    { "id": "dad", "covers": ["..."], "messages": [] },
    { "id": "brother", "covers": ["..."], "messages": [] },
    { "id": "mom", "covers": ["..."], "messages": [] },
    { "id": "gf", "covers": [], "messages": [] }
  ]
}
@endverbatim

<cv>
{!! $cvText !!}
</cv>

Roast this CV in Chat mode. Reply with the JSON object only.
