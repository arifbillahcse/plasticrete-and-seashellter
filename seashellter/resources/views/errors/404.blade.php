<x-layout title="Page not found">
    <header class="head stack">
        <h1>That page isn’t here</h1>
        <p class="lead">It may have moved when this site replaced the old one.</p>
        <p><a href="{{ route('home') }}">Go to the home page</a> or <a href="{{ route('journal.index') }}">look in the journal</a>.</p>
    </header>
</x-layout>
