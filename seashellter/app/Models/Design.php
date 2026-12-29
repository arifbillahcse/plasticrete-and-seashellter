<?php

namespace App\Models;

use App\Enums\EvidenceStatus;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Support\Facades\Storage;

class Design extends Model
{
    protected $fillable = ['title', 'caption', 'image', 'image_alt', 'youtube_id', 'status', 'sort', 'is_published'];

    protected function casts(): array
    {
        return ['status' => EvidenceStatus::class, 'is_published' => 'boolean'];
    }

    public function scopePublished(Builder $query): void
    {
        $query->where('is_published', true);
    }

    /** Images uploaded in the admin live on the public disk; the seeded ones ship with the code. */
    public function imageUrl(): ?string
    {
        return match (true) {
            blank($this->image) => null,
            str_starts_with($this->image, 'images/') => asset($this->image),
            default => Storage::disk('public')->url($this->image),
        };
    }
}
