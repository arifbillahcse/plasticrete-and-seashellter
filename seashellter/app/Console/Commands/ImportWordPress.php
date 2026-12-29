<?php

namespace App\Console\Commands;

use App\Enums\PostType;
use App\Models\Post;
use Illuminate\Console\Command;
use Illuminate\Support\Carbon;
use Illuminate\Support\Facades\Http;
use Illuminate\Support\Str;

class ImportWordPress extends Command
{
    protected $signature = 'seashellter:import {--force : Overwrite posts that were already imported}';

    protected $description = 'Import the posts and pages of the existing Seashellter WordPress site';

    public function handle(): int
    {
        $config = config('seashellter.import');
        $counts = ['imported' => 0, 'skipped' => 0];

        foreach (['posts', 'pages'] as $endpoint) {
            $items = Http::timeout(60)->retry(3, 1000)->acceptJson()
                ->get("{$config['api']}/{$endpoint}", ['per_page' => 100])
                ->throw()
                ->json();

            foreach ($items as $item) {
                $counts[$this->import($item, $config) ? 'imported' : 'skipped']++;
            }
        }

        $this->info("Imported {$counts['imported']}, skipped {$counts['skipped']} already present.");
        $this->line('Drafts waiting for review: '.Post::whereNull('published_at')->count());

        return self::SUCCESS;
    }

    private function import(array $item, array $config): bool
    {
        $legacyPath = trim((string) parse_url($item['link'], PHP_URL_PATH), '/');
        $existing = Post::firstWhere('legacy_path', $legacyPath);

        // Edits made in the admin panel must survive a second import.
        if ($existing && ! $this->option('force')) {
            return false;
        }

        $slug = $item['slug'];
        $isStory = in_array($slug, $config['stories'], true);
        $isPublished = $isStory || in_array($slug, $config['publish'], true);
        $date = Carbon::parse($item['date_gmt'], 'UTC');

        $post = $existing ?? new Post(['legacy_path' => $legacyPath]);
        $post->fill([
            'type' => $isStory ? PostType::Story : PostType::Journal,
            'title' => Str::squish(str_replace("\u{a0}", ' ', html_entity_decode(strip_tags($item['title']['rendered']), ENT_QUOTES | ENT_HTML5))),
            'slug' => $config['rename'][$slug] ?? $slug,
            'body' => $this->clean($item['content']['rendered']),
            'published_at' => $isPublished ? $date : null,
        ]);
        $post->created_at = $date;
        $post->save();

        return true;
    }

    /** Drop WordPress.com widgets, scripts and leftover markdown images, then sanitise. */
    private function clean(string $html): string
    {
        $html = preg_replace('#<(script|style|form|iframe|noscript)\b.*?</\1>#is', '', $html);
        $html = preg_replace('#<div[^>]+(sharedaddy|jp-relatedposts).*$#is', '', $html);
        $html = preg_replace('#!\[[^\]]*\]\([^)\s]*\)?#', '', $html);

        return trim((string) str($html)->sanitizeHtml());
    }
}
