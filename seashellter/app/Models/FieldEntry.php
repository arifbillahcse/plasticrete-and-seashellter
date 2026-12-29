<?php

namespace App\Models;

use App\Enums\EvidenceStatus;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Support\Facades\Storage;

class FieldEntry extends Model
{
    protected $fillable = ['entry_date', 'title', 'body', 'location', 'status', 'photo', 'photo_alt', 'is_published'];

    protected function casts(): array
    {
        return ['entry_date' => 'date', 'status' => EvidenceStatus::class, 'is_published' => 'boolean'];
    }

    public function scopePublished(Builder $query): void
    {
        $query->where('is_published', true);
    }

    public function photoUrl(): ?string
    {
        return $this->photo ? Storage::disk('public')->url($this->photo) : null;
    }
}
