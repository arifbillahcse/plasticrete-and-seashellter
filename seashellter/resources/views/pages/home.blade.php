@use('App\Enums\EvidenceStatus')
<x-layout>
    <div class="hero">
        <h1>Floating reefs and breakwaters, built one pod at a time</h1>
        <div class="stack">
            <p class="lead">Seashellter is developing ring-shaped floating structures from hexagonal pods of waste plastic film and hot sand. The first small test pod is in the sea now.</p>
            <div class="actions">
                <a class="button" href="{{ route('collaborate') }}">Write to Pete</a>
                <a href="{{ route('field-tests') }}">See the field test</a>
            </div>
        </div>
    </div>
    <x-ring-model/>

    @if ($entry)
        <section class="band sand">
            <div class="split even">
                <div class="stack">
                    <x-evidence :status="$entry->status"/>
                    <h2>{{ $entry->title }}</h2>
                    <p class="lead">{{ $entry->body }}</p>
                    <p>@if ($entry->location){{ $entry->location }}, reported @else Reported @endif{{ $entry->entry_date->format('j F Y') }}.</p>
                    <p><a href="{{ route('field-tests') }}">Follow the field tests</a></p>
                </div>
                <figure>
                    <img src="{{ $entry->photoUrl() ?? asset('images/designs/plasticrete-sheet.webp') }}" width="1698" height="1800" style="aspect-ratio:1;object-fit:cover" loading="lazy" alt="{{ $entry->photoUrl() ? $entry->photo_alt : 'A rough, sand-coloured sheet of Plasticrete lying on a wooden deck, with clear plastic film showing at one corner' }}">
                    @unless ($entry->photoUrl())
                        <figcaption>A Plasticrete sample from Pete’s earlier work, not the harbor pod. The clear film it was made from shows at the lower left.</figcaption>
                    @endunless
                </figure>
            </div>
        </section>
    @endif

    <section class="band">
        <h2>From shopping bags to a floating ring</h2>
        <ol class="steps">
            <li><h3>Wrap</h3><p>Bags, pallet wrap and farm film are wound in many layers around a hexagonal form.</p></li>
            <li><h3>Fuse</h3><p>Hot sand is poured around the form. Its heat and weight bond the layers into a rigid shell with a gritty, stone-like skin.</p></li>
            <li><h3>Connect</h3><p>Thirty-six pods bolt together into a ring that floats. New pods go in underneath, and the ring rises.</p></li>
        </ol>
        <p style="margin-top:32px"><a href="{{ route('how-it-works') }}">How the pods are made and joined</a></p>
    </section>

    <section class="band shoal">
        <h2>What it could be used for</h2>
        <ul class="rows">
            <li><h3>Living breakwaters</h3><p>Linked rings that take energy out of waves while water still passes beneath them.</p><x-evidence :status="EvidenceStatus::Concept"/></li>
            <li><h3>Reef and nursery habitat</h3><p>Rough, angled surfaces where oysters, mussels and young fish may find a hold.</p><x-evidence :status="EvidenceStatus::InTesting"/></li>
            <li><h3>Aquaculture</h3><p>A sheltered lagoon for shellfish and kelp lines.</p><x-evidence :status="EvidenceStatus::Concept"/></li>
            <li><h3>Places to live</h3><p>The long-term idea that started it: whole communities on the water.</p><x-evidence :status="EvidenceStatus::Concept"/></li>
        </ul>
        <p style="margin-top:32px"><a href="{{ route('applications') }}">More on each use, and what is still unknown</a></p>
    </section>

    @if ($designs->count() === 3)
        <section class="band">
            <div class="split">
                <h2>Where it could lead</h2>
                <p class="lead">Pete has been drawing floating communities for years. These renders show the ambition. None of them has been built.</p>
            </div>
            <div class="trio">
                @foreach ($designs as $design)
                    <img src="{{ $design->imageUrl() }}" alt="{{ $design->image_alt }}" loading="lazy">
                @endforeach
            </div>
            <p style="margin-top:24px"><a href="{{ route('designs') }}">All designs and videos</a></p>
        </section>
    @endif

    @if ($posts->isNotEmpty())
        <section class="band" style="padding-top:0">
            <h2>From the journal</h2>
            <x-post-rows :posts="$posts"/>
        </section>
    @endif

    <x-collaborate-band/>
</x-layout>
