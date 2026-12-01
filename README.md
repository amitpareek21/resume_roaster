# Resume Roaster

Upload your CV and get it roasted by Claude. Every joke comes with a real fix.

Pick one of two modes:

- **Gen Z.** Your CV gets an aura score, a tier from S to D, badges, and a list of "glow ups". You choose how hard it hits: easy, hard or nightmare.
- **Chat.** Your CV is discussed in a group chat. HR, Dad, your big brother and Mom each react to it, and Mom always asks if you've eaten.

Each roast has its own link you can share. Results are kept for 7 days.

## How it works

1. You upload a PDF or DOCX file, up to 5 MB.
2. The app pulls the text out of the file. Scanned PDFs (images with no text) are rejected.
3. The text goes to the Claude API along with the prompt for the mode you picked.
4. Claude replies in JSON. The app checks its shape, and if the reply is broken it asks Claude once more.
5. The result is saved in the cache and you're sent to its share link.

**Privacy:** uploaded CVs are never stored. The file is deleted when the request ends, and CV text never appears in the logs.

## Tech stack

- Laravel 13 (PHP 8.3+) with Inertia
- React 19, TypeScript and Tailwind CSS 4
- The Claude Messages API
- `smalot/pdfparser` and `phpoffice/phpword` for reading CVs
- Pest for tests, Pint for code style, PHPStan (Larastan) for static analysis

## Getting started

You'll need PHP 8.3 or newer, Composer, Node.js 22 and an [Anthropic API key](https://console.anthropic.com/).

```bash
git clone https://github.com/amitpareek21/resume_roaster.git
cd resume_roaster
composer setup
```

`composer setup` installs the PHP and JavaScript packages, creates `.env` from `.env.example`, generates the app key, runs the migrations and builds the front end. The app uses SQLite by default. If `database/database.sqlite` doesn't exist, create it with `touch database/database.sqlite` and run `php artisan migrate`.

Next, add your API key to `.env`:

```env
ANTHROPIC_API_KEY=your-key-here
```

Then start the app:

```bash
composer dev
```

Open http://localhost:8000.

## Configuration

These settings go in `.env`:

| Variable               | Default                             | What it does                                                    |
| ---------------------- | ----------------------------------- | --------------------------------------------------------------- |
| `ANTHROPIC_API_KEY`    | none                                | Your Claude API key. It's required, and roasts fail without it. |
| `ANTHROPIC_MODEL`      | `claude-opus-5-5` in `.env.example` | The Claude model to use.                                        |
| `ANTHROPIC_TIMEOUT`    | `90` in `.env.example`              | How many seconds to wait for Claude.                            |
| `ANTHROPIC_MAX_TOKENS` | `6000`                              | The maximum length of Claude's reply.                           |
| `ANTHROPIC_EFFORT`     | `low`                               | How much Claude thinks before replying. Lower is faster.        |
| `ROASTS_PER_HOUR`      | `3`                                 | Roasts allowed per IP address per hour. Raise it while testing. |

## Changing the roasts

The prompts are Blade templates in [`resources/views/prompts`](resources/views/prompts):

- `genz.blade.php` is the Gen Z mode prompt.
- `chat.blade.php` is the Chat mode prompt.
- `rules.blade.php` holds the rules both modes share, including the score bands for each tier.

To change what the roasts say, edit these files. You don't need to touch any PHP.

## Project layout

| Path                                       | What's there                                            |
| ------------------------------------------ | ------------------------------------------------------- |
| `app/Http/Controllers/RoastController.php` | The upload page, the roast request and the results page |
| `app/Services/RoastService.php`            | Runs a roast and checks Claude's reply                  |
| `app/Services/CvTextExtractor.php`         | Reads text from PDF and DOCX files                      |
| `app/Services/ClaudeClient.php`            | Calls the Claude API                                    |
| `app/Services/PromptBuilder.php`           | Builds the prompt for each mode                         |
| `app/Services/RoastStore.php`              | Saves results in the cache for 7 days                   |
| `resources/js/pages/roast/`                | The upload page and the "roast expired" page            |
| `resources/js/pages/mockup/`               | The results pages for Gen Z and Chat modes              |

## Tests and checks

```bash
composer test        # code style, static analysis and the test suite
composer lint        # fix code style with Pint
composer ci:check    # everything CI runs, including front-end checks
```

The tests don't call the real Claude API. They use sample replies saved in `tests/Fixtures`. GitHub Actions runs `composer ci:check` on every push to `main` and on every pull request.

## License

MIT. See [LICENSE](LICENSE).
