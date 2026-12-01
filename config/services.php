<?php

return [

    /*
    |--------------------------------------------------------------------------
    | Third Party Services
    |--------------------------------------------------------------------------
    |
    | This file is for storing the credentials for third party services such
    | as the Anthropic API used to generate roasts.
    |
    */

    'anthropic' => [
        'key' => env('ANTHROPIC_API_KEY'),
        'model' => env('ANTHROPIC_MODEL', 'claude-haiku-5-5'),
        'version' => env('ANTHROPIC_VERSION', '2023-06-01'),
        'timeout' => (int) env('ANTHROPIC_TIMEOUT', 60),
        'max_tokens' => (int) env('ANTHROPIC_MAX_TOKENS', 6000),
        'effort' => env('ANTHROPIC_EFFORT', 'low'),
        'roasts_per_hour' => (int) env('ROASTS_PER_HOUR', 3),
    ],

];
