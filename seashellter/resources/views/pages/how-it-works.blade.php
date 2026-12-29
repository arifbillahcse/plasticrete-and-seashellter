@use('App\Enums\EvidenceStatus')
<x-layout title="How it works" description="How waste plastic film and hot sand become hexagonal pods, and how 36 pods become a floating ring that grows from below.">
    <header class="head">
        <h1>How a bag becomes a breakwater</h1>
        <p class="lead">There are two parts: making a pod by hand, and joining pods into a ring that floats. The first has been done in workshops for years. The second is a design.</p>
    </header>

    <section class="band sand">
        <div class="split">
            <div class="stack">
                <x-evidence :status="EvidenceStatus::Tested"/>
                <h2>Making the material</h2>
                <p>Pete has made Plasticrete samples and held hands-on workshops since at least 2021. Full-size pods have not been built yet.</p>
                <figure>
                    <img src="{{ asset('images/designs/plasticrete-sheet.webp') }}" width="1698" height="1800" loading="lazy" alt="A rough, sand-coloured sheet of Plasticrete lying on a wooden deck">
                    <figcaption>A finished sample. The sand becomes part of the surface.</figcaption>
                </figure>
            </div>
            <ol class="rows two" style="margin-top:0">
                <li><h3>Collect</h3><p>Thin film that is hard to recycle: shopping bags, pallet wrap, greenhouse and silage plastic.</p></li>
                <li><h3>Wrap</h3><p>Wind the film in many layers around a form. For a pod, the form is a long, tapered hexagon.</p></li>
                <li><h3>Bury in hot sand</h3><p>Pour hot sand around it. Pete’s notes give temperatures between about 150 and 180&nbsp;°C.</p></li>
                <li><h3>Let it fuse</h3><p>Heat passes slowly from the sand into the film, and the weight of the sand presses the layers together.</p></li>
                <li><h3>Cool and lift out</h3><p>The outer layer keeps a crust of sand. More layers can be added the same way until the wall is thick enough.</p></li>
            </ol>
        </div>
    </section>

    <section class="band">
        <div class="split even">
            <div class="stack">
                <x-evidence :status="EvidenceStatus::Concept"/>
                <h2>Closing the ring</h2>
                <p class="lead">Thirty-six pods, each turned 10 degrees from the last, make a full circle.</p>
                <p>A closed ring spreads the push of a wave around its whole edge. Lines stretched across the middle hold it round. The centre stays open to light and tide, so the water below is not left dark and still.</p>
                <p>Because everything is bolted, a pod can be swapped out, and the whole structure can be towed away.</p>
            </div>
            <x-ring-plan/>
        </div>
    </section>

    <section>
        <div class="band" style="padding-bottom:32px">
            <div class="split">
                <h2>Building down to rise up</h2>
                <p class="lead">New pods are never stacked on top. They go in underneath, at the waterline, and float everything above them higher. Move the slider to add tiers.</p>
            </div>
        </div>
        <x-ring-model/>
    </section>
    <x-collaborate-band/>
</x-layout>
