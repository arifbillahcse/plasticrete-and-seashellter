@use('App\Enums\EvidenceStatus')
<x-layout title="Applications" description="Possible uses for Seashellter rings: living breakwaters, reef habitat, aquaculture and, in time, floating communities.">
    <header class="head">
        <h1>Start with a breakwater. A city can wait.</h1>
        <p class="lead">Small rings close to shore would be useful in themselves, and would teach the most. Larger ideas depend on what they show.</p>
        <ul class="key" aria-label="What the labels mean">
            <li><x-evidence :status="EvidenceStatus::Tested"/> made and tried by hand</li>
            <li><x-evidence :status="EvidenceStatus::InTesting"/> a trial is running</li>
            <li><x-evidence :status="EvidenceStatus::Concept"/> designed, not built</li>
        </ul>
    </header>
    <section class="band shoal">
        <h2>Near the shore</h2>
        <ul class="rows">
            <li><h3>Living breakwaters</h3><p>Rings linked by flexible walkways and tension lines would soften waves before they reach the coast. Seawalls need dredging and piles; these would float above the seabed.</p><x-evidence :status="EvidenceStatus::Concept"/></li>
            <li><h3>Reef and nursery habitat</h3><p>Where hexagonal pods meet, they leave shaded pockets. Below water those could shelter crabs and young fish. The harbor trial is a first look at how the surface behaves.</p><x-evidence :status="EvidenceStatus::InTesting"/></li>
            <li><h3>Aquaculture</h3><p>The ring encloses calm, sunlit water for shellfish and kelp, with the structure itself to hang lines from.</p><x-evidence :status="EvidenceStatus::Concept"/></li>
            <li><h3>Wetland platforms</h3><p>Boardwalks and observation decks in places where timber rots.</p><x-evidence :status="EvidenceStatus::Concept"/></li>
        </ul>
    </section>
    <section class="band">
        <div class="split even">
            <div class="stack">
                <x-evidence :status="EvidenceStatus::Concept"/>
                <h2>Further out</h2>
                <p class="lead">The idea began as a place to live: self-contained homes the size of an RV, set around a shared open centre, with gardens growing in the gaps.</p>
                <p><a href="{{ route('designs') }}">See the habitat designs</a></p>
                <p><a href="{{ route('stories.index') }}">Read Pete’s fiction about life there in 2222</a></p>
            </div>
            <figure>
                <img src="{{ asset('images/designs/flat-roof-lagoon.webp') }}" width="1577" height="834" loading="lazy" alt="Render of a wide planted ring deck with trees around an open lagoon">
                <figcaption>Render of a planted ring around a lagoon.</figcaption>
            </figure>
        </div>
    </section>
    <x-open-questions/>
    <x-collaborate-band/>
</x-layout>
