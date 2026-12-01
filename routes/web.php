<?php

use App\Http\Controllers\RoastController;
use Illuminate\Support\Facades\Route;

Route::get('/', [RoastController::class, 'create'])->name('home');

Route::post('roast', [RoastController::class, 'store'])
    ->middleware('throttle:roasts')
    ->name('roast.store');

Route::get('roast/{id}/{mode}', [RoastController::class, 'show'])
    ->whereIn('mode', ['genz', 'chat'])
    ->name('roast.show');

Route::redirect('mockup', 'mockup/genz');
Route::inertia('mockup/genz', 'mockup/genz')->name('mockup.genz');
Route::inertia('mockup/chat', 'mockup/chat')->name('mockup.chat');

Route::middleware(['auth', 'verified'])->group(function () {
    Route::inertia('dashboard', 'dashboard')->name('dashboard');
});

require __DIR__.'/settings.php';
