<?php

namespace App\Http\Controllers;

use App\Enums\PostType;
use App\Models\Design;
use App\Models\FieldEntry;
use App\Models\Post;
use Illuminate\Http\Response;
use Illuminate\View\View;

class PageController extends Controller
{
    public function home(): View
    {
        return view('pages.home', [
            'entry' => FieldEntry::published()->latest('entry_date')->first(),
            'designs' => Design::published()->whereNotNull('image')->orderBy('sort')->limit(3)->get(),
            'posts' => Post::published()->ofType(PostType::Journal)->latest('published_at')->limit(3)->get(),
        ]);
    }

    public function fieldTests(): View
    {
        return view('pages.field-tests', ['entries' => FieldEntry::published()->latest('entry_date')->latest('id')->get()]);
    }

    public function designs(): View
    {
        return view('pages.designs', ['designs' => Design::published()->orderBy('sort')->get()]);
    }

    public function sitemap(): Response
    {
        return response()
            ->view('sitemap', ['posts' => Post::published()->latest('published_at')->get()])
            ->header('Content-Type', 'application/xml');
    }
}
