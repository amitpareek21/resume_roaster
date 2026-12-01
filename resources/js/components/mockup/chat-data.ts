/**
 * Chat mode: four people you sent your CV to, and how each one replied.
 * Every persona covers the same real problems (fonts, the 2019–2021 gap,
 * missing numbers, buzzwords, weak skills list). Only the voice changes.
 */

export type ChatMessage =
    | {
          from: 'me' | 'them';
          kind: 'text';
          text: string;
          time: string;
          reaction?: string;
      }
    | { from: 'me'; kind: 'doc'; file: string; meta: string; time: string }
    | {
          from: 'them';
          kind: 'voice';
          duration: string;
          time: string;
          transcript?: string; // real roasts only
      }
    | {
          from: 'them';
          kind: 'fixes';
          title: string;
          items: string[];
          time: string;
      };

export type Contact = {
    id: 'hr' | 'dad' | 'brother' | 'mom';
    name: string;
    avatar: string;
    avatarBg: string;
    status: string;
    unread: number;
    time: string;
    messages: ChatMessage[];
};

const cv: ChatMessage = {
    from: 'me',
    kind: 'doc',
    file: 'CV_final_FINAL_v3.pdf',
    meta: '2 pages · PDF',
    time: '9:41',
};

export const contacts: Contact[] = [
    {
        id: 'dad',
        name: 'Dad',
        avatar: '👨🏽‍🦳',
        avatarBg: 'bg-[#ffd8a8]',
        status: 'last seen just now',
        unread: 7,
        time: '9:52',
        messages: [
            cv,
            {
                from: 'them',
                kind: 'text',
                text: 'Beta, I saw your CV.',
                time: '9:47',
            },
            {
                from: 'them',
                kind: 'text',
                text: '3 fonts?? Are you applying for a job or printing a wedding card?',
                time: '9:47',
                reaction: '😂',
            },
            {
                from: 'them',
                kind: 'text',
                text: "Sharma ji's son has a 1-page CV. One font. Now he is at Google.",
                time: '9:48',
            },
            {
                from: 'them',
                kind: 'text',
                text: 'And what is this 2019 to 2021? I know you were at home. Write SOMETHING.',
                time: '9:49',
            },
            {
                from: 'them',
                kind: 'text',
                text: 'Microsoft Word as a skill. I also know Word. Where is my job?',
                time: '9:50',
                reaction: '💀',
            },
            { from: 'them', kind: 'voice', duration: '1:47', time: '9:51' },
            {
                from: 'them',
                kind: 'fixes',
                title: 'Do these 3 things today',
                items: [
                    'One font only',
                    'Explain 2019–2021 in one line',
                    'Remove Word, add Laravel + React',
                ],
                time: '9:52',
            },
        ],
    },
    {
        id: 'hr',
        name: 'Priya (HR, TechCorp)',
        avatar: '👩🏻‍💼',
        avatarBg: 'bg-[#d4e4ff]',
        status: 'online',
        unread: 3,
        time: '9:45',
        messages: [
            cv,
            {
                from: 'them',
                kind: 'text',
                text: 'Hi! Thanks for sharing your CV.',
                time: '9:43',
            },
            {
                from: 'them',
                kind: 'text',
                text: "Honest feedback: I spent 6 seconds on it. That's normal. I stopped at the third font.",
                time: '9:43',
            },
            {
                from: 'them',
                kind: 'text',
                text: '"Results-driven team player" is on roughly every 4th CV I see. It tells me nothing.',
                time: '9:44',
            },
            {
                from: 'them',
                kind: 'text',
                text: '"Improved performance" by how much? Our hiring managers skip bullets without numbers.',
                time: '9:44',
            },
            {
                from: 'them',
                kind: 'text',
                text: 'The 2019–2021 gap with no explanation gets flagged by most screening tools.',
                time: '9:45',
            },
            {
                from: 'them',
                kind: 'fixes',
                title: 'What would get you shortlisted',
                items: [
                    'Add a number to your top 3 bullets',
                    'Cut buzzwords from the summary',
                    'One line for the gap',
                ],
                time: '9:45',
            },
            {
                from: 'them',
                kind: 'text',
                text: "We'll keep your CV on file 🙂",
                time: '9:45',
                reaction: '😭',
            },
        ],
    },
    {
        id: 'brother',
        name: 'Big Bro',
        avatar: '🧔🏽',
        avatarBg: 'bg-[#c9f0d6]',
        status: 'online',
        unread: 5,
        time: '9:40',
        messages: [
            cv,
            { from: 'them', kind: 'text', text: 'bro 😂😂😂', time: '9:38' },
            {
                from: 'them',
                kind: 'text',
                text: '"synergy" 4 times. are you a LinkedIn bot',
                time: '9:38',
                reaction: '💀',
            },
            {
                from: 'them',
                kind: 'text',
                text: '"improved performance"? improved what, your sleep schedule?',
                time: '9:39',
            },
            {
                from: 'them',
                kind: 'text',
                text: 'ok real talk. your laravel project is actually good. why is it on page 2',
                time: '9:39',
            },
            {
                from: 'them',
                kind: 'text',
                text: 'move it to the top. lead with that',
                time: '9:40',
            },
            {
                from: 'them',
                kind: 'text',
                text: "send me v4. I'll check it before mom sees it",
                time: '9:40',
                reaction: '🙏',
            },
        ],
    },
    {
        id: 'mom',
        name: 'Mom',
        avatar: '👩🏽',
        avatarBg: 'bg-[#ffd1df]',
        status: 'typing…',
        unread: 4,
        time: '9:36',
        messages: [
            cv,
            {
                from: 'them',
                kind: 'text',
                text: 'I read your CV beta ❤️ so proud of you',
                time: '9:33',
            },
            {
                from: 'them',
                kind: 'text',
                text: 'Your projects are really good! Put them first so everyone sees them',
                time: '9:34',
            },
            {
                from: 'them',
                kind: 'text',
                text: 'Small thing: the 2020 gap. Just write you were freelancing and learning. It is true!',
                time: '9:34',
            },
            {
                from: 'them',
                kind: 'text',
                text: 'And maybe only one font? It is a bit busy for my eyes 🙈',
                time: '9:35',
            },
            {
                from: 'them',
                kind: 'text',
                text: 'You will get the job. I know it 🙏',
                time: '9:35',
                reaction: '❤️',
            },
            {
                from: 'them',
                kind: 'text',
                text: 'Have you eaten?',
                time: '9:36',
            },
        ],
    },
];

/** The newest message of a chat, as a short preview line for the list. */
export function preview(contact: Contact): string {
    const last = contact.messages[contact.messages.length - 1];

    switch (last.kind) {
        case 'text':
            return last.text;
        case 'voice':
            return `🎤 Voice message (${last.duration})`;
        case 'fixes':
            return `📌 ${last.title}`;
        case 'doc':
            return `📄 ${last.file}`;
    }
}
