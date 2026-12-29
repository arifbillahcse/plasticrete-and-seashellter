@php($fiction = $type === App\Enums\PostType::Story)
<x-layout :title="$fiction ? 'Stories from 2222' : 'Journal'" :description="$fiction ? 'Fiction by Pete Abrams, set in floating communities two centuries from now.' : 'Updates, proposals and ideas from the Seashellter project.'">
    <header class="head">
        @if ($fiction)
            <h1><em>Stories from 2222</em></h1>
            <p class="lead">Fiction. Pete imagines life in floating communities two centuries from now. The people, places and figures in these stories are invented.</p>
        @else
            <h1>Journal</h1>
            <p class="lead">Updates, proposals and thinking behind the project. Pete’s fiction has <a href="{{ route('stories.index') }}">its own section</a>.</p>
        @endif
    </header>
    <section class="band" style="padding-top:0">
        @if ($posts->isEmpty())
            <p>Nothing has been published here yet.</p>
        @else
            <x-post-rows :posts="$posts"/>
            @if ($posts->hasPages())
                <nav class="pager" aria-label="Pages">
                    @if ($posts->previousPageUrl())<a href="{{ $posts->previousPageUrl() }}" rel="prev">Newer</a>@endif
                    @if ($posts->nextPageUrl())<a href="{{ $posts->nextPageUrl() }}" rel="next">Older</a>@endif
                </nav>
            @endif
        @endif
    </section>
</x-layout>
