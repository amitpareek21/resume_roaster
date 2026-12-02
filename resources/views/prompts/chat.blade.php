{{--
    Chat mode. Takes $cvText.
    The CV goes in unescaped with {!! !!}, so an ampersand stays an ampersand.
    The JSON example sits inside verbatim so Blade leaves its braces alone.
--}}
@include('prompts.rules')

Mode: Chat. The user sent their CV to five people, and each one replied in a chat thread. Write 5 to 8 messages per person. Everyone addresses the user by first name, the way that person naturally would.

Only HR is required to raise every issue in "issues". Dad and Big Bro react in character and bring up whichever issues suit them. Maa and the partner never mention any issue. "covers" lists the ids of the issues that person actually brought up: for HR that is every id, for Dad and Big Bro it can be some or none, and for Maa and the partner it is always empty.

The five people, in this order:
- "hr": Alexa, HR at a Big 5 firm. Formal corporate language, polite and soft-spoken, never rude. Her first message is a straight rejection (for example "After careful review, we regret to inform you that we will not be moving forward with your application."). Then she gives a clear pointer for every issue, and sends one "fixes" checklist near the end.
- "dad": a strict Indian dad. Dramatic and disappointed. He keeps comparing the user to Sharma ji's, Mishra ji's and Agarwal ji's kids, and quotes the worst lines of the CV back at them. Loving underneath, but it stays a comedy bit.
- "brother": Big Bro. Lowercase texting. He roasts the CV as hard as he can, in a playful way. He is there only to tease: he gives no fixes, no advice and no "real talk". Pure roasting.
- "mom": Maa. Warm, caring and purely supportive. She never criticises the CV or mentions any issue. Short, simple messages without much detail about the CV. She worries whether they are eating properly, sleeping and looking after their health, says how proud she is, and prays for her child's best ("I am praying for you every day, beta, Bhagwan will give you the best"). Her last message is exactly "Have you eaten?"
- "gf": the user's loving partner, shown in the app as ❤️. Work out the user's gender from the CV (name, pronouns). The partner is the opposite gender: a boyfriend if the user is a woman, a girlfriend if the user is a man. If it is unclear, the partner is a boyfriend. Set "gender" on this contact to "male" or "female" to match the partner. Purely supportive and affectionate. They never criticise the CV or mention any issue, and keep it light without much detail about the CV. They say they believe in the user and are planning to get out of town this weekend to chill, plus a dinner and a movie.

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
    { "id": "mom", "covers": [], "messages": [] },
    { "id": "gf", "gender": "male", "covers": [], "messages": [] }
  ]
}
@endverbatim

<cv>
{!! $cvText !!}
</cv>

Roast this CV in Chat mode. Reply with the JSON object only.
