<?php

namespace App\Filament\Resources\FieldEntryResource\Pages;

use App\Filament\Resources\FieldEntryResource;
use Filament\Actions\CreateAction;
use Filament\Resources\Pages\ListRecords;

class ListFieldEntries extends ListRecords
{
    protected static string $resource = FieldEntryResource::class;

    protected function getHeaderActions(): array
    {
        return [CreateAction::make()];
    }
}
