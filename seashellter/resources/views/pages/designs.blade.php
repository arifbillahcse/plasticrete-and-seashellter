<x-layout title="Designs" description="Renders and videos of Seashellter habitats: planted domes, rings around a lagoon and the inside of a pod.">
    <header class="head">
        <h1>Designs</h1>
        <p class="lead">Renders by Pete, made over several years. They explore the idea from different angles, so they do not all show the same version, and none has been built.</p>
    </header>
    <section class="band" style="padding-top:0">
        <div class="gallery">
            @forelse ($designs as $design)
                <figure @class(['wide' => $loop->first && $design->image])>
                    @if ($design->youtube_id)
                        <iframe class="video" src="https://www.youtube-nocookie.com/embed/{{ $design->youtube_id }}" title="Video: {{ $design->title }}" loading="lazy" allow="encrypted-media; picture-in-picture" allowfullscreen></iframe>
                    @else
                        <a href="{{ $design->imageUrl() }}"><img src="{{ $design->imageUrl() }}" alt="{{ $design->image_alt }}. Opens the full image." @if (! $loop->first) loading="lazy" @endif></a>
                    @endif
                    <figcaption>
                        <h2>{{ $design->title }}</h2>
                        @if ($design->caption)<p>{{ $design->caption }}</p>@endif
                        <x-evidence :status="$design->status"/>
                    </figcaption>
                </figure>
            @empty
                <p>No designs have been added yet.</p>
            @endforelse
        </div>
    </section>
    <x-collaborate-band/>
</x-layout>
