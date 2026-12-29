<?php

namespace App\Filament\Resources;

use App\Enums\EvidenceStatus;
use App\Filament\Resources\FieldEntryResource\Pages;
use App\Models\FieldEntry;
use BackedEnum;
use Filament\Actions\EditAction;
use Filament\Forms\Components\DatePicker;
use Filament\Forms\Components\FileUpload;
use Filament\Forms\Components\Select;
use Filament\Forms\Components\Textarea;
use Filament\Forms\Components\TextInput;
use Filament\Forms\Components\Toggle;
use Filament\Resources\Resource;
use Filament\Schemas\Schema;
use Filament\Tables\Columns\IconColumn;
use Filament\Tables\Columns\TextColumn;
use Filament\Tables\Table;

class FieldEntryResource extends Resource
{
    protected static ?string $model = FieldEntry::class;

    protected static string|BackedEnum|null $navigationIcon = 'heroicon-o-beaker';

    protected static ?int $navigationSort = 1;

    protected static ?string $modelLabel = 'field test entry';

    protected static ?string $pluralModelLabel = 'field test log';

    protected static ?string $recordTitleAttribute = 'title';

    public static function form(Schema $schema): Schema
    {
        return $schema->components([
            TextInput::make('title')->required()->maxLength(255),
            DatePicker::make('entry_date')->label('Date')->required()->default(now()),
            TextInput::make('location')->maxLength(255),
            Select::make('status')->options(EvidenceStatus::class)->required()->default(EvidenceStatus::InTesting),
            Textarea::make('body')->label('What happened')->required()->rows(6)->columnSpanFull(),
            FileUpload::make('photo')->directory('field-tests')->disk('public')->visibility('public')->image()->acceptedFileTypes(['image/jpeg', 'image/png', 'image/webp'])->maxSize(8192),
            TextInput::make('photo_alt')->label('Describe the photo')->maxLength(255)->requiredWith('photo')->helperText('Read aloud to people who can’t see it.'),
            Toggle::make('is_published')->label('Show on the site')->default(true),
        ]);
    }

    public static function table(Table $table): Table
    {
        return $table
            ->columns([
                TextColumn::make('entry_date')->label('Date')->date()->sortable(),
                TextColumn::make('title')->searchable()->wrap(),
                TextColumn::make('status')->badge(),
                IconColumn::make('is_published')->label('Shown')->boolean(),
            ])
            ->defaultSort('entry_date', 'desc')
            ->recordActions([EditAction::make()]);
    }

    public static function getPages(): array
    {
        return [
            'index' => Pages\ListFieldEntries::route('/'),
            'create' => Pages\CreateFieldEntry::route('/create'),
            'edit' => Pages\EditFieldEntry::route('/{record}/edit'),
        ];
    }
}
