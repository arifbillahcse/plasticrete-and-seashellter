<?php

namespace App\Enums;

use Filament\Support\Contracts\HasLabel;

enum PostType: string implements HasLabel
{
    case Journal = 'journal';
    case Story = 'story';

    public function getLabel(): string
    {
        return match ($this) {
            self::Journal => 'Journal (fact)',
            self::Story => 'Story (fiction)',
        };
    }

    public function routeName(): string
    {
        return $this === self::Story ? 'stories.show' : 'journal.show';
    }
}
