<?php

namespace App\Enums;

use Filament\Support\Contracts\HasLabel;

enum EnquiryField: string implements HasLabel
{
    case Ecology = 'ecology';
    case Engineering = 'engineering';
    case Aquaculture = 'aquaculture';
    case Materials = 'materials';
    case Architecture = 'architecture';
    case Other = 'other';

    public function getLabel(): string
    {
        return match ($this) {
            self::Ecology => 'Coastal or marine ecology',
            self::Engineering => 'Marine or structural engineering',
            self::Aquaculture => 'Aquaculture',
            self::Materials => 'Materials research',
            self::Architecture => 'Architecture or design',
            self::Other => 'Something else',
        };
    }
}
