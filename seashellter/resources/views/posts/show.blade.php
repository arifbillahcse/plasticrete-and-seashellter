@php($fiction = $type === App\Enums\PostType::Story)
<x-layout :title="$post->title" :description="$post->summary(155)" type="article">
    <article>
        <header class="head" style="padding-bottom:40px">
            <h1 style="max-width:20ch">@if ($fiction)<em>{{ $post->title }}</em>@else{{ $post->title }}@endif</h1>
            <p class="muted" style="margin-top:20px">Pete Abrams, <time datetime="{{ $post->published_at->toDateString() }}">{{ $post->published_at->format('j F Y') }}</time>, {{ $post->readingMinutes() }} min read</p>
            @if ($fiction)
                <p class="notice" style="margin-top:24px">This is fiction. The people, places and figures in it are invented.</p>
            @endif
        </header>
        <div class="band" style="padding-top:0">
            <div class="prose">{!! str($post->body)->sanitizeHtml() !!}</div>
            <p style="margin-top:56px"><a href="{{ route($fiction ? 'stories.index' : 'journal.index') }}">{{ $fiction ? 'All stories' : 'All journal posts' }}</a></p>
        </div>
    </article>
    <x-collaborate-band/>
</x-layout>
