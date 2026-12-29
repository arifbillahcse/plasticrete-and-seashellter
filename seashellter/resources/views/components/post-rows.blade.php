@props(['posts'])
<ul class="rows two">
    @foreach ($posts as $post)
        <li>
            <div>
                <h3><a href="{{ $post->url() }}">{{ $post->title }}</a></h3>
                <p class="small muted" style="margin-top:6px"><time datetime="{{ $post->published_at->toDateString() }}">{{ $post->published_at->format('j F Y') }}</time>, {{ $post->readingMinutes() }} min read</p>
            </div>
            <p>{{ $post->summary(230) }}</p>
        </li>
    @endforeach
</ul>
