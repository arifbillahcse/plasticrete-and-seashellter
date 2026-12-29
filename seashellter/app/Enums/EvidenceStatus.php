<?php

namespace App\Enums;

use Filament\Support\Contracts\HasColor;
use Filament\Support\Contracts\HasLabel;

/** How well supported a statement, design or result is. Shown to visitors beside the item. */
enum EvidenceStatus: string implements HasColor, HasLabel
{
    case Tested = 'tested';
    case InTesting = 'in_testing';
    case Concept = 'concept';

    public function getLabel(): string
    {
        return match ($this) {
            self::Tested => 'Tested',
            self::InTesting => 'In testing',
            self::Concept => 'Concept',
        };
    }

    public function getColor(): string
    {
        return match ($this) {
            self::Tested => 'success',
            self::InTesting => 'warning',
            self::Concept => 'gray',
        };
    }
}
