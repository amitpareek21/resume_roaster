<?php

namespace App\Services;

use App\Exceptions\RoastException;
use Illuminate\Http\Client\ConnectionException;
use Illuminate\Http\Client\RequestException;
use Illuminate\Support\Facades\Http;
use Illuminate\Support\Facades\Log;

/**
 * One call to the Claude Messages API.
 *
 * Privacy: the prompt holds CV text, so neither the prompt nor the reply is
 * ever logged. Logs carry only the model, token usage and error types.
 */
class ClaudeClient
{
    public const string ENDPOINT = 'https://api.anthropic.com/v1/messages';

    /**
     * Send one prompt and return the reply text.
     *
     * @throws RoastException
     */
    public function send(string $prompt): string
    {
        /** @var array{key: ?string, model: string, version: string, timeout: int, max_tokens: int, effort: ?string} $config */
        $config = config('services.anthropic');

        if (blank($config['key'])) {
            Log::error('claude.missing_api_key');

            throw RoastException::notConfigured();
        }

        $headers = [
            'x-api-key' => $config['key'],
            'anthropic-version' => $config['version'],
        ];

        $body = [
            'model' => $config['model'],
            'max_tokens' => $config['max_tokens'],
            'messages' => [
                ['role' => 'user', 'content' => $prompt],
            ],
        ];

        // Low effort keeps the always-on thinking short, so roasts come back faster.
        if (filled($config['effort'])) {
            $body['output_config'] = ['effort' => $config['effort']];
        }

        $startedAt = microtime(true);

        try {
            $response = Http::withHeaders($headers)
                ->acceptJson()
                ->connectTimeout(10)
                ->timeout($config['timeout'])
                ->post(self::ENDPOINT, $body)
                ->throw();
        } catch (ConnectionException) {
            Log::error('claude.unreachable', ['model' => $config['model'], 'timeout' => $config['timeout']]);

            throw RoastException::overheated();
        } catch (RequestException $exception) {
            Log::error('claude.api_error', [
                'model' => $config['model'],
                'status' => $exception->response->status(),
                'error_type' => $exception->response->json('error.type'),
                'error_message' => $exception->response->json('error.message'),
            ]);

            throw RoastException::overheated();
        }

        Log::info('claude.usage', [
            'model' => $response->json('model') ?? $config['model'],
            'input_tokens' => $response->json('usage.input_tokens'),
            'output_tokens' => $response->json('usage.output_tokens'),
            'stop_reason' => $response->json('stop_reason'),
            'duration_ms' => (int) round((microtime(true) - $startedAt) * 1000),
        ]);

        // Current Claude models think by default, so `thinking` blocks come
        // before the answer. The reply is the first block of type "text",
        // not simply the first block.
        foreach ((array) $response->json('content', []) as $block) {
            if (is_array($block) && ($block['type'] ?? null) === 'text') {
                return (string) ($block['text'] ?? '');
            }
        }

        return '';
    }
}
