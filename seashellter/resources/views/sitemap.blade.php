{!! '<?xml version="1.0" encoding="UTF-8"?>' !!}
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
@foreach (['home', 'how-it-works', 'field-tests', 'designs', 'applications', 'journal.index', 'stories.index', 'collaborate'] as $name)
    <url><loc>{{ route($name) }}</loc></url>
@endforeach
@foreach ($posts as $post)
    <url><loc>{{ $post->url() }}</loc><lastmod>{{ $post->updated_at->toDateString() }}</lastmod></url>
@endforeach
</urlset>
