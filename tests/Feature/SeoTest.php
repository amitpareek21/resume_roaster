<?php

use App\Services\RoastStore;
use Illuminate\Support\Str;

beforeEach(function () {
    config(['app.name' => 'Resume Roaster']);
});

/**
 * Requests go to a fixed host so the expected URLs don't depend on APP_URL.
 */
function seoUrl(string $path): string
{
    return 'https://resume-roaster.test'.$path;
}

test('lets search engines index the home page with its description and preview', function () {
    $response = $this->get(seoUrl('/'));

    $response->assertOk()
        ->assertSee('<title>Roast My Resume with AI - Resume Roaster</title>', false)
        ->assertSee('<meta name="robots" content="index, follow">', false)
        ->assertSee('<link rel="canonical" href="https://resume-roaster.test">', false)
        ->assertSee('<meta name="description" content="Upload your resume (PDF or DOCX) and get it roasted by AI', false)
        ->assertSee('<meta property="og:image" content="https://resume-roaster.test/og-image.png">', false)
        ->assertSee('application/ld+json', false);
});

test('keeps a shared roast out of search results but still describes it in link previews', function () {
    $id = app(RoastStore::class)->put('chat', ['level' => 'hard', 'file_type' => 'pdf']);

    $response = $this->get(seoUrl("/roast/{$id}/chat"));

    $response->assertOk()
        ->assertSee('<meta name="robots" content="noindex, follow">', false)
        ->assertDontSee('rel="canonical"', false)
        ->assertDontSee('application/ld+json', false)
        ->assertSee('<meta property="og:title" content="Chat Roast - Resume Roaster">', false)
        ->assertSee('HR, dad, big bro and mom all replied to this CV.', false);
});

test('keeps the cooled-down page out of search results', function () {
    $response = $this->get(seoUrl('/roast/'.Str::lower((string) Str::ulid()).'/genz'));

    $response->assertNotFound()
        ->assertSee('<meta name="robots" content="noindex, follow">', false);
});

test('serves robots.txt that allows crawling and points to the sitemap', function () {
    $response = $this->get(seoUrl('/robots.txt'));

    $response->assertOk()
        ->assertHeader('Content-Type', 'text/plain; charset=UTF-8')
        ->assertSee("User-agent: *\nAllow: /\n\nSitemap: https://resume-roaster.test/sitemap.xml", false);
});

test('lists only the home page in the sitemap', function () {
    $response = $this->get(seoUrl('/sitemap.xml'));

    $response->assertOk()
        ->assertHeader('Content-Type', 'application/xml; charset=UTF-8')
        ->assertSee('<loc>https://resume-roaster.test</loc>', false);
    expect(substr_count($response->getContent(), '<loc>'))->toBe(1);
});
