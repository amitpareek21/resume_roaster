<?php

namespace App\Http\Controllers;

use App\Exceptions\RoastException;
use App\Http\Requests\StoreRoastRequest;
use App\Services\RoastService;
use App\Services\RoastStore;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Str;
use Inertia\Inertia;
use Inertia\Response;
use Symfony\Component\HttpFoundation\Response as SymfonyResponse;

class RoastController extends Controller
{
    /**
     * The upload page.
     */
    public function create(): Response
    {
        return Inertia::render('roast/create');
    }

    /**
     * Validate, roast, save, redirect. All the work happens in RoastService.
     */
    public function store(StoreRoastRequest $request, RoastService $roaster, RoastStore $store): RedirectResponse
    {
        // The built-in PHP server stops scripts after 30 seconds. A roast can
        // take two Claude calls, so allow both to finish.
        set_time_limit(2 * (int) config('services.anthropic.timeout') + 30);

        $mode = $request->string('mode')->toString();
        /** @var UploadedFile $file */
        $file = $request->file('cv');

        try {
            $data = $roaster->roast($file, $mode, $request->level());
        } catch (RoastException $exception) {
            return back()->withErrors(['cv' => $exception->getMessage()]);
        }

        $id = $store->put($mode, [
            ...$data,
            'level' => $request->level(),
            'file_type' => Str::lower($file->getClientOriginalExtension()) === 'docx' ? 'docx' : 'pdf',
        ]);

        return to_route('roast.show', ['id' => $id, 'mode' => $mode]);
    }

    /**
     * The results page, also used as the share link.
     */
    public function show(Request $request, RoastStore $store, string $id, string $mode): SymfonyResponse
    {
        $roast = $store->get($id);

        if ($roast === null) {
            return Inertia::render('roast/expired')->toResponse($request)->setStatusCode(404);
        }

        // Only the chosen mode is generated, so send people to the one that exists.
        if ($roast['mode'] !== $mode) {
            return to_route('roast.show', ['id' => $id, 'mode' => $roast['mode']]);
        }

        return Inertia::render("mockup/{$mode}", [
            'roast' => $roast['data'],
            'shareUrl' => route('roast.show', ['id' => $id, 'mode' => $mode]),
        ])->toResponse($request);
    }
}
