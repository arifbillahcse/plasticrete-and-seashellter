<x-layout title="Field tests" description="A dated log of Seashellter tests in real water, starting with a one-year immersion trial in Accabonac Harbor, New York.">
    <header class="head">
        <h1>Field tests</h1>
        <p class="lead">What has been tried in real conditions, and what happened. Newest first.</p>
    </header>
    <section class="band sand">
        @forelse ($entries as $entry)
            <article class="split" @style(['margin-top:64px' => ! $loop->first])>
                <div class="stack">
                    <x-evidence :status="$entry->status"/>
                    <h2>{{ $entry->title }}</h2>
                    <p><time datetime="{{ $entry->entry_date->toDateString() }}">{{ $entry->entry_date->format('j F Y') }}</time>@if ($entry->location)<br>{{ $entry->location }}@endif</p>
                </div>
                <div class="stack lead">
                    <p>{!! nl2br(e($entry->body)) !!}</p>
                    @if ($entry->photoUrl())
                        <img src="{{ $entry->photoUrl() }}" alt="{{ $entry->photo_alt }}" loading="lazy">
                    @endif
                </div>
            </article>
        @empty
            <p class="lead">No tests have been logged yet.</p>
        @endforelse
    </section>
    <x-open-questions/>
    <x-collaborate-band/>
</x-layout>
