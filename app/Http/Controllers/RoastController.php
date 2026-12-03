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
     * The page title and link-preview text for a shared result, by mode.
     *
     * @var array<string, array{title: string, description: string}>
     */
    private const array SHARE_PREVIEWS = [
        'genz' => [
            'title' => 'Gen Z Roast',
            'description' => 'This CV just got cooked in the group chat: aura, tiers, badges and a glow-up plan. Get yours roasted next.',
        ],
        'chat' => [
            'title' => 'Chat Roast',
            'description' => 'HR, dad, big bro and mom all replied to this CV. See the roast, then get yours.',
        ],
    ];

    /**
     * The upload page.
     */
    public function create(): Response
    {
        return Inertia::render('roast/create')->withViewData([
            'title' => 'Roast My Resume with AI',
            'description' => 'Upload your resume (PDF or DOCX) and get it roasted by AI, Gen Z group-chat style or by HR, dad, big bro and mom. Then get the fixes. We never keep your CV.',
            'indexable' => true,
        ]);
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
            return Inertia::render('roast/expired')
                ->withViewData(['title' => 'This roast has cooled down'])
                ->toResponse($request)
                ->setStatusCode(404);
        }

        // Only the chosen mode is generated, so send people to the one that exists.
        if ($roast['mode'] !== $mode) {
            return to_route('roast.show', ['id' => $id, 'mode' => $roast['mode']]);
        }

        // Results hold someone's CV and expire, so search engines skip them,
        // but link previews still describe the roast when it is shared.
        return Inertia::render("mockup/{$mode}", [
            'roast' => $roast['data'],
            'shareUrl' => route('roast.show', ['id' => $id, 'mode' => $mode]),
        ])->withViewData(self::SHARE_PREVIEWS[$mode])->toResponse($request);
    }
}
