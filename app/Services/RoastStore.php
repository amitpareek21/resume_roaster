<?php

namespace App\Services;

use Illuminate\Support\Facades\Cache;
use Illuminate\Support\Str;

/**
 * Saves and loads roast results in the cache. There is no database table:
 * a result simply expires after 7 days.
 */
class RoastStore
{
    public const int DAYS_TO_KEEP = 7;

    /**
     * Save a result and return its new ID for the share link.
     *
     * @param  array<string, mixed>  $data
     */
    public function put(string $mode, array $data): string
    {
        $id = Str::lower((string) Str::ulid());

        Cache::put($this->key($id), [
            'mode' => $mode,
            'data' => $data,
            'created_at' => now()->toIso8601String(),
        ], now()->addDays(self::DAYS_TO_KEEP));

        return $id;
    }

    /**
     * @return array{mode: string, data: array<mixed>, created_at: string}|null
     */
    public function get(string $id): ?array
    {
        $roast = Cache::get($this->key(Str::lower($id)));

        if (! is_array($roast) || ! is_string($roast['mode'] ?? null) || ! is_array($roast['data'] ?? null)) {
            return null;
        }

        return [
            'mode' => $roast['mode'],
            'data' => $roast['data'],
            'created_at' => is_string($roast['created_at'] ?? null) ? $roast['created_at'] : '',
        ];
    }

    private function key(string $id): string
    {
        return "roast:{$id}";
    }
}
