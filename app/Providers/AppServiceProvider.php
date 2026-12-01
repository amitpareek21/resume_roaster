<?php

namespace App\Providers;

use Carbon\CarbonImmutable;
use Illuminate\Cache\RateLimiting\Limit;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Date;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\RateLimiter;
use Illuminate\Support\ServiceProvider;
use Illuminate\Support\Str;
use Illuminate\Validation\Rules\Password;

class AppServiceProvider extends ServiceProvider
{
    /**
     * Register any application services.
     */
    public function register(): void
    {
        //
    }

    /**
     * Bootstrap any application services.
     */
    public function boot(): void
    {
        $this->configureDefaults();
        $this->configureRateLimiting();
    }

    /**
     * Each roast costs one or two Claude API calls, so limit them per IP.
     */
    protected function configureRateLimiting(): void
    {
        RateLimiter::for('roasts', fn (Request $request): Limit => Limit::perHour((int) config('services.anthropic.roasts_per_hour'))
            ->by($request->ip())
            ->response(function (Request $request, array $headers): RedirectResponse {
                $minutes = max(1, (int) ceil(((int) ($headers['Retry-After'] ?? 3600)) / 60));

                return back()->withErrors([
                    'cv' => "The roaster needs to cool down. You can roast another CV in {$minutes} ".Str::plural('minute', $minutes).'.',
                ]);
            }));
    }

    /**
     * Configure default behaviors for production-ready applications.
     */
    protected function configureDefaults(): void
    {
        Date::use(CarbonImmutable::class);

        DB::prohibitDestructiveCommands(
            app()->isProduction(),
        );

        Password::defaults(fn (): ?Password => app()->isProduction()
            ? Password::min(12)
                ->mixedCase()
                ->letters()
                ->numbers()
                ->symbols()
                ->uncompromised()
            : null,
        );
    }
}
