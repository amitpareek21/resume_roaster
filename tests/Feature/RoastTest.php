<?php

use App\Services\ClaudeClient;
use App\Services\RoastStore;
use Illuminate\Http\Client\Request;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Http;
use Illuminate\Support\Str;
use Inertia\Testing\AssertableInertia as Assert;

/**
 * A CV fixture from tests/Fixtures, wrapped as an upload.
 */
function cvUpload(string $fixture): UploadedFile
{
    return new UploadedFile(base_path("tests/Fixtures/{$fixture}"), $fixture, null, null, true);
}

/**
 * @return array<string, mixed>
 */
function replyFixture(string $name): array
{
    return json_decode((string) file_get_contents(base_path("tests/Fixtures/{$name}-reply.json")), true);
}

/**
 * A Messages API response the way Claude Opus 5.5 sends it: a thinking
 * block first, then the text block holding the answer.
 *
 * @return array<string, mixed>
 */
function claudeResponse(string $text): array
{
    return [
        'id' => 'msg_test',
        'type' => 'message',
        'role' => 'assistant',
        'model' => 'claude-opus-5-5',
        'content' => [
            ['type' => 'thinking', 'thinking' => '', 'signature' => 'test-signature'],
            ['type' => 'text', 'text' => $text],
        ],
        'stop_reason' => 'end_turn',
        'usage' => ['input_tokens' => 1200, 'output_tokens' => 900],
    ];
}

/**
 * Fake the Anthropic API with one reply per call, in order. Any other
 * outgoing request fails the test, so no test can reach the real API.
 */
function fakeClaude(string ...$replies): void
{
    config(['services.anthropic.key' => 'test-key']);

    $sequence = Http::sequence();

    foreach ($replies as $reply) {
        $sequence->push(claudeResponse($reply));
    }

    Http::preventStrayRequests();
    Http::fake([ClaudeClient::ENDPOINT => $sequence]);
}

function roastIdFrom(string $location): string
{
    expect($location)->toMatch('#/roast/[0-9a-hjkmnp-tv-z]{26}/(genz|chat)$#');

    return Str::of($location)->after('/roast/')->before('/')->toString();
}

test('renders the upload page at the home route', function () {
    $this->get(route('home'))
        ->assertOk()
        ->assertInertia(fn (Assert $page) => $page->component('roast/create'));
});

test('rejects a file that is not a PDF or DOCX', function () {
    fakeClaude();

    $response = $this->post(route('roast.store'), [
        'cv' => UploadedFile::fake()->image('cv.png'),
        'mode' => 'genz',
        'level' => 'hard',
    ]);

    $response->assertSessionHasErrors(['cv' => 'We can only read PDF or DOCX files.']);
    Http::assertNothingSent();
});

test('rejects a file over 5 MB', function () {
    fakeClaude();

    $response = $this->post(route('roast.store'), [
        'cv' => UploadedFile::fake()->create('cv.pdf', 5121, 'application/pdf'),
        'mode' => 'chat',
    ]);

    $response->assertSessionHasErrors(['cv' => 'That file is over 5 MB. Try a smaller one.']);
    Http::assertNothingSent();
});

test('requires a heat level in gen z mode', function () {
    fakeClaude();

    $response = $this->post(route('roast.store'), [
        'cv' => cvUpload('cv.pdf'),
        'mode' => 'genz',
    ]);

    $response->assertSessionHasErrors(['level' => 'Pick how cooked you want to be.']);
    Http::assertNothingSent();
});

test('roasts a PDF in gen z mode and saves the result', function () {
    fakeClaude(json_encode(replyFixture('genz')));

    $response = $this->post(route('roast.store'), [
        'cv' => cvUpload('cv.pdf'),
        'mode' => 'genz',
        'level' => 'nightmare',
    ]);

    $response->assertSessionHasNoErrors()->assertRedirect();
    $id = roastIdFrom($response->headers->get('Location'));
    $saved = app(RoastStore::class)->get($id);

    expect($saved['mode'])->toBe('genz')
        ->and($saved['data']['roasts'])->toHaveCount(4)
        ->and($saved['data']['level'])->toBe('nightmare')
        ->and($saved['data']['file_type'])->toBe('pdf');

    Http::assertSentCount(1);
    Http::assertSent(function (Request $request): bool {
        $prompt = $request['messages'][0]['content'];

        return $request->hasHeader('x-api-key', 'test-key')
            && $request['model'] === config('services.anthropic.model')
            && str_contains($prompt, '<cv>')
            && str_contains($prompt, 'Results-driven team player')
            && str_contains($prompt, 'Acme Widgets & Co.')
            && str_contains($prompt, 'Heat level: nightmare');
    });
});

test('roasts a DOCX in chat mode and saves the result', function () {
    fakeClaude(json_encode(replyFixture('chat')));

    $response = $this->post(route('roast.store'), [
        'cv' => cvUpload('cv.docx'),
        'mode' => 'chat',
    ]);

    $response->assertSessionHasNoErrors();
    $saved = app(RoastStore::class)->get(roastIdFrom($response->headers->get('Location')));

    expect($saved['mode'])->toBe('chat')
        ->and($saved['data']['contacts'])->toHaveCount(5)
        ->and($saved['data']['file_type'])->toBe('docx');

    Http::assertSent(fn (Request $request): bool => str_contains($request['messages'][0]['content'], 'Acme Widgets & Co.'));
});

test('asks for a text-based PDF when the file has almost no text', function () {
    fakeClaude();

    $response = $this->post(route('roast.store'), [
        'cv' => cvUpload('scanned.pdf'),
        'mode' => 'chat',
    ]);

    $response->assertSessionHasErrors(['cv' => 'We couldn’t find much text in that file. It might be a scanned image. Try a text-based PDF (one where you can select the words) or a DOCX.']);
    Http::assertNothingSent();
});

test('shows an error without retrying when the file is not a CV', function () {
    fakeClaude('{"error": "not_a_cv"}');

    $response = $this->post(route('roast.store'), [
        'cv' => cvUpload('cv.pdf'),
        'mode' => 'chat',
    ]);

    $response->assertSessionHasErrors(['cv' => 'That doesn’t look like a CV. Upload your CV or resume and we’ll get cooking.']);
    Http::assertSentCount(1);
});

test('retries once when Claude returns broken JSON', function () {
    // The second reply is wrapped in code fences, which must be stripped.
    fakeClaude('{"score": 6420, "roasts": [', "```json\n".json_encode(replyFixture('genz'))."\n```");

    $response = $this->post(route('roast.store'), [
        'cv' => cvUpload('cv.pdf'),
        'mode' => 'genz',
        'level' => 'hard',
    ]);

    $response->assertSessionHasNoErrors();
    roastIdFrom($response->headers->get('Location'));
    Http::assertSentCount(2);
});

test('gives up with a friendly error after two broken replies', function () {
    fakeClaude('not json', 'still not json');

    $response = $this->post(route('roast.store'), [
        'cv' => cvUpload('cv.pdf'),
        'mode' => 'genz',
        'level' => 'hard',
    ]);

    $response->assertSessionHasErrors(['cv' => 'Our roaster got its words in a twist. Please try again in a minute.']);
    Http::assertSentCount(2);
});

test('rejects a chat reply where hr skips an issue', function () {
    $reply = replyFixture('chat');
    $reply['contacts'][0]['covers'] = ['i1', 'i2', 'i4'];
    fakeClaude(json_encode($reply), json_encode($reply));

    $response = $this->post(route('roast.store'), [
        'cv' => cvUpload('cv.pdf'),
        'mode' => 'chat',
    ]);

    $response->assertSessionHasErrors(['cv' => 'Our roaster got its words in a twist. Please try again in a minute.']);
    Http::assertSentCount(2);
});

test('accepts a chat reply where contacts other than hr skip issues', function () {
    $reply = replyFixture('chat');
    $reply['contacts'][2]['covers'] = [];
    fakeClaude(json_encode($reply));

    $response = $this->post(route('roast.store'), [
        'cv' => cvUpload('cv.pdf'),
        'mode' => 'chat',
    ]);

    $response->assertSessionHasNoErrors();
    Http::assertSentCount(1);
});

test('accepts a gen z reply with seven roasts and one strength', function () {
    $reply = replyFixture('genz');
    $reply['strengths'] = [$reply['strengths'][0]];

    foreach (['r5', 'r6', 'r7'] as $id) {
        $reply['roasts'][] = [...$reply['roasts'][0], 'id' => $id];
        $reply['glow_ups'][] = [...$reply['glow_ups'][0], 'id' => $id];
    }

    fakeClaude(json_encode($reply));

    $response = $this->post(route('roast.store'), [
        'cv' => cvUpload('cv.pdf'),
        'mode' => 'genz',
        'level' => 'hard',
    ]);

    $saved = app(RoastStore::class)->get(roastIdFrom($response->headers->get('Location')));

    expect($saved['data']['roasts'])->toHaveCount(7)
        ->and($saved['data']['strengths'])->toHaveCount(1);
});

test('rejects a gen z reply without an opener', function () {
    $reply = replyFixture('genz');
    unset($reply['opener']);
    fakeClaude(json_encode($reply), json_encode($reply));

    $response = $this->post(route('roast.store'), [
        'cv' => cvUpload('cv.pdf'),
        'mode' => 'genz',
        'level' => 'hard',
    ]);

    $response->assertSessionHasErrors(['cv' => 'Our roaster got its words in a twist. Please try again in a minute.']);
    Http::assertSentCount(2);
});

test('sets the tier from the score and makes mom ask if you have eaten', function () {
    $reply = replyFixture('chat');
    $reply['tier'] = 'S';
    array_pop($reply['contacts'][3]['messages']);
    fakeClaude(json_encode($reply));

    $response = $this->post(route('roast.store'), [
        'cv' => cvUpload('cv.pdf'),
        'mode' => 'chat',
    ]);

    $saved = app(RoastStore::class)->get(roastIdFrom($response->headers->get('Location')));
    $momMessages = $saved['data']['contacts'][3]['messages'];

    expect($saved['data']['tier'])->toBe('B')
        ->and(end($momMessages)['text'])->toBe('Have you eaten?');
});

test('makes the partner male when the reply leaves out their gender', function () {
    $reply = replyFixture('chat');
    unset($reply['contacts'][4]['gender']);
    fakeClaude(json_encode($reply));

    $response = $this->post(route('roast.store'), [
        'cv' => cvUpload('cv.pdf'),
        'mode' => 'chat',
    ]);

    $saved = app(RoastStore::class)->get(roastIdFrom($response->headers->get('Location')));

    expect($saved['data']['contacts'][4]['gender'])->toBe('male');
    Http::assertSentCount(1);
});

test('rejects a chat reply with an unknown partner gender', function () {
    $reply = replyFixture('chat');
    $reply['contacts'][4]['gender'] = 'other';
    fakeClaude(json_encode($reply), json_encode($reply));

    $response = $this->post(route('roast.store'), [
        'cv' => cvUpload('cv.pdf'),
        'mode' => 'chat',
    ]);

    $response->assertSessionHasErrors(['cv' => 'Our roaster got its words in a twist. Please try again in a minute.']);
    Http::assertSentCount(2);
});

test('shows a friendly error when the API is down', function () {
    config(['services.anthropic.key' => 'test-key']);
    Http::preventStrayRequests();
    Http::fake([ClaudeClient::ENDPOINT => Http::response(['type' => 'error', 'error' => ['type' => 'overloaded_error', 'message' => 'Overloaded']], 529)]);

    $response = $this->post(route('roast.store'), [
        'cv' => cvUpload('cv.pdf'),
        'mode' => 'chat',
    ]);

    $response->assertSessionHasErrors(['cv' => 'The roaster is overheated. Give it a minute and try again.']);
    Http::assertSentCount(1);
});

test('shows a cool-down message on the fourth roast within an hour', function () {
    config(['services.anthropic.roasts_per_hour' => 3]);
    $reply = json_encode(replyFixture('chat'));
    fakeClaude($reply, $reply, $reply, $reply);

    foreach (range(1, 3) as $roast) {
        $this->post(route('roast.store'), ['cv' => cvUpload('cv.pdf'), 'mode' => 'chat'])
            ->assertSessionHasNoErrors();
    }

    $response = $this->post(route('roast.store'), ['cv' => cvUpload('cv.pdf'), 'mode' => 'chat']);

    $response->assertSessionHasErrors(['cv' => 'The roaster needs to cool down. You can roast another CV in 60 minutes.']);
    Http::assertSentCount(3);
});

test('renders a saved gen z roast with its data', function () {
    $id = app(RoastStore::class)->put('genz', [...replyFixture('genz'), 'level' => 'hard', 'file_type' => 'pdf']);

    $this->get(route('roast.show', ['id' => $id, 'mode' => 'genz']))
        ->assertOk()
        ->assertInertia(fn (Assert $page) => $page
            ->component('mockup/genz')
            ->where('roast.tier', 'B')
            ->has('roast.roasts', 4)
            ->where('shareUrl', route('roast.show', ['id' => $id, 'mode' => 'genz'])));
});

test('redirects to the mode the roast was made in', function () {
    $id = app(RoastStore::class)->put('chat', replyFixture('chat'));

    $this->get(route('roast.show', ['id' => $id, 'mode' => 'genz']))
        ->assertRedirect(route('roast.show', ['id' => $id, 'mode' => 'chat']));
});

test('shows the cooled-down page for an unknown or expired roast', function () {
    $this->get(route('roast.show', ['id' => Str::lower((string) Str::ulid()), 'mode' => 'genz']))
        ->assertNotFound()
        ->assertInertia(fn (Assert $page) => $page->component('roast/expired'));
});

test('returns 404 for a mode that does not exist', function () {
    $this->get('/roast/'.Str::lower((string) Str::ulid()).'/linkedin')->assertNotFound();
});
