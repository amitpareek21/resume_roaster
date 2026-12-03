<!DOCTYPE html>
<html lang="{{ str_replace('_', '-', app()->getLocale()) }}" @class(['dark' => ($appearance ?? 'system') == 'dark'])>
    <head>
        <meta charset="utf-8">
        <meta name="viewport" content="width=device-width, initial-scale=1">

        {{-- Inline script to detect system dark mode preference and apply it immediately --}}
        <script>
            (function() {
                const appearance = '{{ $appearance ?? "system" }}';

                if (appearance === 'system') {
                    const prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;

                    if (prefersDark) {
                        document.documentElement.classList.add('dark');
                    }
                }
            })();
        </script>

        {{-- Inline style to set the HTML background color based on our theme in app.css --}}
        <style>
            html {
                background-color: oklch(1 0 0);
            }

            html.dark {
                background-color: oklch(0.145 0 0);
            }
        </style>

        {{-- SEO and link previews. Rendered here, not in React, because crawlers and chat apps don't run JavaScript. --}}
        @php
            $siteName = config('app.name');
            $pageTitle = isset($title) ? "{$title} - {$siteName}" : $siteName;
            $metaDescription = $description ?? 'Upload your resume and get it roasted by AI, with fixes to make it better.';
            $isIndexable = $indexable ?? false;
            $pageUrl = url()->current();
        @endphp
        <meta name="description" content="{{ $metaDescription }}">
        <meta name="robots" content="{{ $isIndexable ? 'index, follow' : 'noindex, follow' }}">
        @if ($isIndexable)
            <link rel="canonical" href="{{ $pageUrl }}">
        @endif
        <meta name="theme-color" content="#f7f5f0">

        <meta property="og:type" content="website">
        <meta property="og:site_name" content="{{ $siteName }}">
        <meta property="og:title" content="{{ $pageTitle }}">
        <meta property="og:description" content="{{ $metaDescription }}">
        <meta property="og:url" content="{{ $pageUrl }}">
        <meta property="og:image" content="{{ asset('og-image.png') }}">
        <meta property="og:image:width" content="1200">
        <meta property="og:image:height" content="630">
        <meta property="og:image:alt" content="Resume Roaster: ur cv is about to get cooked">
        <meta name="twitter:card" content="summary_large_image">
        <meta name="twitter:title" content="{{ $pageTitle }}">
        <meta name="twitter:description" content="{{ $metaDescription }}">
        <meta name="twitter:image" content="{{ asset('og-image.png') }}">

        @if ($isIndexable)
            <script type="application/ld+json">
                {!! json_encode([
                    '@context' => 'https://schema.org',
                    '@type' => 'WebApplication',
                    'name' => $siteName,
                    'url' => $pageUrl,
                    'description' => $metaDescription,
                    'applicationCategory' => 'BusinessApplication',
                    'operatingSystem' => 'Any',
                    'image' => asset('og-image.png'),
                ], JSON_UNESCAPED_SLASHES | JSON_HEX_TAG) !!}
            </script>
        @endif

        <link rel="icon" href="/resume-roaster-icon.png" sizes="any">
        <link rel="icon" href="/resume-roaster-icon.svg" type="image/svg+xml">
        <link rel="apple-touch-icon" href="/apple-touch-icon.png">

        @fonts

        @viteReactRefresh
        @vite(['resources/css/app.css', 'resources/js/app.tsx', "resources/js/pages/{$page['component']}.tsx"])
        <x-inertia::head>
            <title>{{ $pageTitle }}</title>
        </x-inertia::head>
    </head>
    <body class="font-sans antialiased">
        <x-inertia::app />
    </body>
</html>
