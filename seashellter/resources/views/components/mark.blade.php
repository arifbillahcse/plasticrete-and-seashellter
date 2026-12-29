<svg viewBox="0 0 32 32" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2">
    @for ($i = 0; $i < 6; $i++)
        <path transform="rotate({{ $i * 60 }} 16 16)" d="M16 1.6l3.9 2.25v4.5L16 10.6l-3.9-2.25v-4.5z"/>
    @endfor
</svg>
