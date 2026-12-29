{{-- Plan view: 36 pods at 10 degree steps, with the tension lines that cross the opening. --}}
@php
    $point = fn (float $deg, float $r) => round(250 + sin(deg2rad($deg)) * $r, 1).','.round(250 - cos(deg2rad($deg)) * $r, 1);
@endphp
<figure>
    <svg class="plan" viewBox="0 0 500 500" role="img" aria-label="Plan of the ring: 36 long pods arranged in a circle, tied together by lines that leave a round lagoon open in the middle">
        <circle cx="250" cy="250" r="249" fill="#d3e9f1"/>
        <g stroke="#0b5c7d" stroke-width=".8">
            @for ($i = 0; $i < 36; $i++)
                @php([$x1, $y1] = explode(',', $point($i * 10, 163)))
                @php([$x2, $y2] = explode(',', $point(($i + 13) * 10, 163)))
                <line x1="{{ $x1 }}" y1="{{ $y1 }}" x2="{{ $x2 }}" y2="{{ $y2 }}"/>
            @endfor
        </g>
        <g fill="#f0dca6" stroke="#13212a" stroke-linejoin="round">
            @for ($i = 0; $i < 36; $i++)
                <polygon transform="rotate({{ $i * 10 }} 250 250)" points="245,20 255,20 268,52 264,80 254,92 246,92 236,80 232,52"/>
            @endfor
        </g>
        <polygon points="245,20 255,20 268,52 264,80 254,92 246,92 236,80 232,52" fill="#a3126a" stroke="#13212a"/>
        <text x="250" y="247" text-anchor="middle" font-size="19" font-style="italic" fill="#07384d">Lagoon</text>
        <text x="250" y="269" text-anchor="middle" font-size="14" fill="#07384d">open to light and tide</text>
    </svg>
    <figcaption>Seen from above. One pod of the 36 is picked out. Schematic, not to scale.</figcaption>
</figure>
