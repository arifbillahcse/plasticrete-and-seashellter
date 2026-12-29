<?php

namespace App\Filament\Resources\FieldEntryResource\Pages;

use App\Filament\Resources\FieldEntryResource;
use Filament\Actions\DeleteAction;
use Filament\Resources\Pages\EditRecord;

class EditFieldEntry extends EditRecord
{
    protected static string $resource = FieldEntryResource::class;

    protected function getHeaderActions(): array
    {
        return [DeleteAction::make()];
    }
}
