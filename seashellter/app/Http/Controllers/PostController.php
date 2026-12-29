<?php

namespace App\Http\Controllers;

use App\Enums\PostType;
use App\Models\Post;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\View\View;

class PostController extends Controller
{
    public function journal(): View
    {
        return $this->index(PostType::Journal);
    }

    public function stories(): View
    {
        return $this->index(PostType::Story);
    }

    public function showJournal(string $slug): View
    {
        return $this->show(PostType::Journal, $slug);
    }

    public function showStory(string $slug): View
    {
        return $this->show(PostType::Story, $slug);
    }

    /** Sends old WordPress addresses, such as /2026/12/12/some-post/, to the new page. */
    public function legacy(Request $request): RedirectResponse
    {
        return redirect(Post::published()->where('legacy_path', trim($request->path(), '/'))->firstOrFail()->url(), 301);
    }

    private function index(PostType $type): View
    {
        return view('posts.index', [
            'type' => $type,
            'posts' => Post::published()->ofType($type)->latest('published_at')->paginate(12),
        ]);
    }

    private function show(PostType $type, string $slug): View
    {
        return view('posts.show', [
            'type' => $type,
            'post' => Post::published()->ofType($type)->where('slug', $slug)->firstOrFail(),
        ]);
    }
}
