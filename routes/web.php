<?php

use App\Http\Controllers\RoastController;
use Illuminate\Support\Facades\Route;

Route::get('/', [RoastController::class, 'create'])->name('home');

Route::post('roast', [RoastController::class, 'store'])
    ->middleware('throttle:roasts')
    ->name('roast.store');

Route::get('roast/{id}/{mode}', [RoastController::class, 'show'])
    ->whereIn('mode', ['chat', 'genz',])
    ->name('roast.show');
