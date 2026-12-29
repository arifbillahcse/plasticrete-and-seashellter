<?php

namespace App\Models;

use App\Enums\PostType;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Support\Str;

class Post extends Model
{
    protected $fillable = ['type', 'title', 'slug', 'excerpt', 'body', 'legacy_path', 'published_at'];

    protected function casts(): array
    {
        return ['type' => PostType::class, 'published_at' => 'datetime'];
    }

    public function scopePublished(Builder $query): void
    {
        $query->whereNotNull('published_at')->where('published_at', '<=', now());
    }

    public function scopeOfType(Builder $query, PostType $type): void
    {
        $query->where('type', $type->value);
    }

    public function url(): string
    {
        return route($this->type->routeName(), $this->slug);
    }

    public function summary(int $length = 200): string
    {
        $text = html_entity_decode(strip_tags(str_replace('<', ' <', $this->excerpt ?: $this->body)), ENT_QUOTES | ENT_HTML5);

        return Str::limit(Str::squish($text), $length, preserveWords: true);
    }

    public function readingMinutes(): int
    {
        return max(1, (int) round(str_word_count(strip_tags($this->body)) / 220));
    }
}
