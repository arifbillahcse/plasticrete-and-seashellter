@props(['status'])
<span class="evidence {{ $status->value }}">
    <svg viewBox="0 0 18 18" aria-hidden="true">
        <path d="M9 1.5l6.5 3.75v7.5L9 16.5l-6.5-3.75v-7.5z" fill="{{ $status->value === 'tested' ? 'currentColor' : 'none' }}" stroke="currentColor" stroke-width="1.8"/>
        @if ($status->value === 'in_testing')
            <path d="M9 1.5v15l-6.5-3.75v-7.5z" fill="currentColor"/>
        @endif
    </svg>{{ $status->getLabel() }}
</span>
