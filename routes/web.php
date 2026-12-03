<?php

use App\Http\Controllers\RoastController;
use App\Http\Controllers\SeoController;
use Illuminate\Support\Facades\Route;

Route::get('/', [RoastController::class, 'create'])->name('home');

Route::get('robots.txt', [SeoController::class, 'robots'])->name('robots');
Route::get('sitemap.xml', [SeoController::class, 'sitemap'])->name('sitemap');

Route::post('roast', [RoastController::class, 'store'])
    ->middleware('throttle:roasts')
    ->name('roast.store');

Route::get('roast/{id}/{mode}', [RoastController::class, 'show'])
    ->whereIn('mode', ['chat', 'genz'])
    ->name('roast.show');
