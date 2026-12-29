@props(['title' => null, 'description' => 'Seashellter is developing floating structures from hexagonal pods made of waste plastic film and hot sand.', 'image' => 'images/designs/planted-dome.webp', 'type' => 'website'])
@php($pageTitle = $title ? "$title | Seashellter" : 'Seashellter | Modular floating structures from waste plastic film')
@php($nav = ['how-it-works' => 'How it works', 'field-tests' => 'Field tests', 'designs' => 'Designs', 'applications' => 'Applications', 'journal.index' => 'Journal', 'collaborate' => 'Collaborate'])
<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <title>{{ $pageTitle }}</title>
    <meta name="description" content="{{ $description }}">
    <link rel="canonical" href="{{ url()->current() }}">
    <meta property="og:site_name" content="Seashellter">
    <meta property="og:title" content="{{ $title ?? 'Seashellter' }}">
    <meta property="og:description" content="{{ $description }}">
    <meta property="og:type" content="{{ $type }}">
    <meta property="og:url" content="{{ url()->current() }}">
    <meta property="og:image" content="{{ asset($image) }}">
    <meta name="twitter:card" content="summary_large_image">
    <meta name="theme-color" content="#07384d">
    <link rel="icon" href="{{ asset('favicon.svg') }}" type="image/svg+xml">
    <script>document.documentElement.classList.add('js')</script>
    @fonts
    @vite(['resources/css/app.css', 'resources/js/app.js'])
</head>
<body>
    <a class="skip" href="#main">Skip to content</a>
    <header class="site">
        <a class="brand" href="{{ route('home') }}"><x-mark/>Seashellter</a>
        <button class="menu" type="button" aria-expanded="false" aria-controls="nav">Menu</button>
        <nav id="nav" aria-label="Main">
            <ul>
                @foreach ($nav as $route => $label)
                    <li><a href="{{ route($route) }}" @if (request()->routeIs(Str::before($route, '.').'*')) aria-current="{{ request()->routeIs($route) ? 'page' : 'true' }}" @endif>{{ $label }}</a></li>
                @endforeach
            </ul>
        </nav>
    </header>
    <main id="main">{{ $slot }}</main>
    <footer class="site-foot">
        <div class="stack">
            <a class="brand" href="{{ route('home') }}"><x-mark/>Seashellter</a>
            <p>A project by Pete Abrams, developing floating structures from Plasticrete: waste plastic film fused with hot sand.</p>
        </div>
        <ul>
            @foreach ($nav as $route => $label)
                <li><a href="{{ route($route) }}">{{ $label }}</a></li>
            @endforeach
        </ul>
        <ul>
            <li><a href="{{ route('stories.index') }}">Stories from 2222</a></li>
            <li><a href="https://plasticrete.net">Plasticrete, the material</a></li>
            <li><a href="https://www.youtube.com/@bigolwasteatime">Pete on YouTube</a></li>
        </ul>
    </footer>
</body>
</html>
