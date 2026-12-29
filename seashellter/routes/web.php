<?php

use App\Http\Controllers\EnquiryController;
use App\Http\Controllers\PageController;
use App\Http\Controllers\PostController;
use Illuminate\Support\Facades\Route;

Route::get('/', [PageController::class, 'home'])->name('home');
Route::view('/how-it-works', 'pages.how-it-works')->name('how-it-works');
Route::get('/field-tests', [PageController::class, 'fieldTests'])->name('field-tests');
Route::get('/designs', [PageController::class, 'designs'])->name('designs');
Route::view('/applications', 'pages.applications')->name('applications');

Route::get('/journal', [PostController::class, 'journal'])->name('journal.index');
Route::get('/journal/{slug}', [PostController::class, 'showJournal'])->name('journal.show');
Route::get('/stories', [PostController::class, 'stories'])->name('stories.index');
Route::get('/stories/{slug}', [PostController::class, 'showStory'])->name('stories.show');

Route::get('/collaborate', [EnquiryController::class, 'create'])->name('collaborate');
Route::post('/collaborate', [EnquiryController::class, 'store'])->middleware('throttle:5,10')->name('collaborate.store');

Route::get('/sitemap.xml', [PageController::class, 'sitemap'])->name('sitemap');

Route::fallback([PostController::class, 'legacy']);
