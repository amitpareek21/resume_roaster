<?php

namespace App\Services;

use App\Exceptions\RoastException;
use Closure;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Log;
use Illuminate\Support\Facades\Validator;
use JsonException;

/**
 * Runs a roast from start to finish: CV text, prompt, Claude, checked JSON.
 */
class RoastService
{
    /** One call, plus one retry if the JSON comes back broken. */
    private const int MAX_ATTEMPTS = 2;

    public const array CONTACTS = ['hr', 'dad', 'brother', 'mom', 'gf'];

    public const string MOM_SIGN_OFF = 'Have you eaten?';

    /** The ❤️ partner's gender when the CV doesn't make the user's clear. */
    public const string DEFAULT_PARTNER_GENDER = 'male';

    public function __construct(
        private CvTextExtractor $extractor,
        private PromptBuilder $prompts,
        private ClaudeClient $claude,
    ) {}

    /**
     * @return array<string, mixed>
     *
     * @throws RoastException
     */
    public function roast(UploadedFile $file, string $mode, ?string $level): array
    {
        $prompt = $this->prompts->build($mode, $this->extractor->extract($file), $level);

        for ($attempt = 1; $attempt <= self::MAX_ATTEMPTS; $attempt++) {
            $data = $this->decode($this->claude->send($prompt));

            if (($data['error'] ?? null) === 'not_a_cv') {
                throw RoastException::notACv();
            }

            if ($data === null) {
                $this->logRejected($mode, $attempt, 'invalid_json');

                continue;
            }

            $validator = Validator::make($data, $this->rules($mode, $data));

            if ($validator->fails()) {
                // Field names only: the values could contain CV text.
                $this->logRejected($mode, $attempt, 'invalid_shape', array_keys($validator->errors()->messages()));

                continue;
            }

            Log::info('roast.completed', ['mode' => $mode, 'level' => $level, 'attempts' => $attempt]);

            return $this->tidy($data, $mode);
        }

        throw RoastException::confused();
    }

    /**
     * Strip code fences if Claude added any, then decode.
     *
     * @return array<string, mixed>|null
     */
    private function decode(string $reply): ?array
    {
        $json = trim($reply);
        $json = (string) preg_replace('/^```[a-z]*\s*|\s*```$/i', '', $json);

        try {
            $data = json_decode($json, true, flags: JSON_THROW_ON_ERROR);
        } catch (JsonException) {
            return null;
        }

        return is_array($data) ? $data : null;
    }

    /**
     * @param  array<string, mixed>  $data
     * @return array<string, mixed>
     */
    private function rules(string $mode, array $data): array
    {
        $shared = [
            'score' => ['required', 'integer', 'between:0,10000'],
            'tier' => ['required', 'in:S,A,B,C,D'],
            'strengths' => ['required', 'array', 'between:1,3'],
            'strengths.*' => ['required', 'string'],
        ];

        $issue = fn (string $list): array => [
            $list => ['required', 'array', 'between:4,7'],
            "{$list}.*.id" => ['required', 'string', 'distinct'],
            "{$list}.*.quote" => ['required', 'string'],
            "{$list}.*.problem" => ['required', 'string'],
            "{$list}.*.fix" => ['required', 'string'],
            "{$list}.*.severity" => ['required', 'integer', 'between:1,5'],
        ];

        if ($mode === 'genz') {
            $ids = $this->ids($data['roasts'] ?? null);

            return $shared + $issue('roasts') + [
                'tier_label' => ['required', 'string'],
                'opener' => ['required', 'string'],
                'share_line' => ['required', 'string'],
                'roasts.*.move' => ['required', 'string'],
                'roasts.*.line' => ['required', 'string'],
                'roasts.*.aura_damage' => ['required', 'integer', 'min:1'],
                'badges' => ['required', 'array', 'between:3,4'],
                'badges.*.name' => ['required', 'string'],
                'badges.*.detail' => ['required', 'string'],
                'badges.*.emoji' => ['required', 'string'],
                'glow_ups' => ['required', 'array', 'size:'.count($ids)],
                'glow_ups.*.id' => ['required', 'string', 'distinct', 'in:'.implode(',', $ids)],
                'glow_ups.*.name' => ['required', 'string'],
                'glow_ups.*.fix' => ['required', 'string'],
                'glow_ups.*.boost' => ['required', 'string'],
            ];
        }

        $ids = $this->ids($data['issues'] ?? null);
        $messages = 'contacts.*.messages';

        return $shared + $issue('issues') + [
            'contacts' => ['required', 'array', 'size:'.count(self::CONTACTS), $this->hrCoversEveryIssue($ids)],
            'contacts.*.id' => ['required', 'distinct', 'in:'.implode(',', self::CONTACTS)],
            'contacts.*.gender' => ['nullable', 'in:male,female'],
            'contacts.*.covers' => ['present', 'array'],
            'contacts.*.covers.*' => ['string', 'in:'.implode(',', $ids)],
            $messages => ['required', 'array', 'min:1'],
            "{$messages}.*.kind" => ['required', 'in:text,voice,fixes'],
            "{$messages}.*.text" => ["required_if:{$messages}.*.kind,text", 'string'],
            "{$messages}.*.reaction" => ['nullable', 'string'],
            "{$messages}.*.transcript" => ["required_if:{$messages}.*.kind,voice", 'string'],
            "{$messages}.*.duration" => ["required_if:{$messages}.*.kind,voice", 'string'],
            "{$messages}.*.title" => ["required_if:{$messages}.*.kind,fixes", 'string'],
            "{$messages}.*.items" => ["required_if:{$messages}.*.kind,fixes", 'array'],
            "{$messages}.*.items.*" => ['string'],
        ];
    }

    /**
     * Free fixes instead of a paid retry: the tier always matches the score,
     * Maa always asks if you've eaten, and the partner is male when Claude
     * didn't say.
     *
     * @param  array<string, mixed>  $data
     * @return array<string, mixed>
     */
    private function tidy(array $data, string $mode): array
    {
        $data['tier'] = $this->tierFor((int) $data['score']);

        if ($mode === 'chat') {
            foreach ($data['contacts'] as $index => $contact) {
                $last = end($contact['messages']);

                if ($contact['id'] === 'mom' && ! str_contains(strtolower((string) ($last['text'] ?? '')), 'eaten')) {
                    $data['contacts'][$index]['messages'][] = ['kind' => 'text', 'text' => self::MOM_SIGN_OFF, 'reaction' => null];
                }

                if ($contact['id'] === 'gf' && ! isset($contact['gender'])) {
                    $data['contacts'][$index]['gender'] = self::DEFAULT_PARTNER_GENDER;
                }
            }
        }

        return $data;
    }

    /**
     * The same score bands as in prompts/rules.blade.php.
     */
    public function tierFor(int $score): string
    {
        return match (true) {
            $score >= 8500 => 'S',
            $score >= 7000 => 'A',
            $score >= 5000 => 'B',
            $score >= 3000 => 'C',
            default => 'D',
        };
    }

    /**
     * @return list<string>
     */
    private function ids(mixed $items): array
    {
        $ids = [];

        foreach (is_array($items) ? $items : [] as $item) {
            if (is_array($item) && is_string($item['id'] ?? null) && ! str_contains($item['id'], ',')) {
                $ids[] = $item['id'];
            }
        }

        return $ids;
    }

    /**
     * HR is the one who must raise every issue. The others react in
     * character and can skip some.
     *
     * @param  list<string>  $ids
     */
    private function hrCoversEveryIssue(array $ids): Closure
    {
        return function (string $attribute, mixed $value, Closure $fail) use ($ids): void {
            $hr = collect(is_array($value) ? $value : [])->firstWhere('id', 'hr');
            $covers = is_array($hr) ? ($hr['covers'] ?? null) : null;

            if (! is_array($covers) || array_diff($ids, $covers) !== []) {
                $fail('HR must raise every issue.');
            }
        };
    }

    /**
     * @param  list<string>  $fields
     */
    private function logRejected(string $mode, int $attempt, string $reason, array $fields = []): void
    {
        Log::warning('roast.invalid_reply', [
            'mode' => $mode,
            'attempt' => $attempt,
            'reason' => $reason,
            'fields' => array_slice($fields, 0, 20),
        ]);
    }
}
