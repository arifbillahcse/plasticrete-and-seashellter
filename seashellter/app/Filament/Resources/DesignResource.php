<?php

namespace App\Filament\Resources;

use App\Enums\EvidenceStatus;
use App\Filament\Resources\DesignResource\Pages;
use App\Models\Design;
use BackedEnum;
use Filament\Actions\EditAction;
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

class DesignResource extends Resource
{
    protected static ?string $model = Design::class;

    protected static string|BackedEnum|null $navigationIcon = 'heroicon-o-photo';

    protected static ?int $navigationSort = 3;

    protected static ?string $modelLabel = 'design';

    protected static ?string $pluralModelLabel = 'designs';

    protected static ?string $recordTitleAttribute = 'title';

    public static function form(Schema $schema): Schema
    {
        return $schema->components([
            TextInput::make('title')->required()->maxLength(255),
            Select::make('status')->options(EvidenceStatus::class)->required()->default(EvidenceStatus::Concept),
            Textarea::make('caption')->rows(3)->columnSpanFull(),
            FileUpload::make('image')->directory('designs')->disk('public')->visibility('public')->image()->acceptedFileTypes(['image/jpeg', 'image/png', 'image/webp'])->maxSize(8192)
                ->requiredWithout('youtube_id')
                // The starting renders ship with the code, not on the upload disk.
                ->visible(fn (?Design $record): bool => ! str_starts_with((string) $record?->image, 'images/')),
            TextInput::make('image_alt')->label('Describe the image')->maxLength(255)->requiredWith('image'),
            TextInput::make('youtube_id')->label('YouTube video ID')->regex('/^[A-Za-z0-9_-]{11}$/')->helperText('The 11 characters after “v=” in the address.'),
            TextInput::make('sort')->label('Order')->numeric()->minValue(0)->default(0)->required(),
            Toggle::make('is_published')->label('Show on the site')->default(true),
        ]);
    }

    public static function table(Table $table): Table
    {
        return $table
            ->columns([
                TextColumn::make('title')->searchable(),
                TextColumn::make('status')->badge(),
                IconColumn::make('is_published')->label('Shown')->boolean(),
            ])
            ->defaultSort('sort')
            ->reorderable('sort')
            ->recordActions([EditAction::make()]);
    }

    public static function getPages(): array
    {
        return [
            'index' => Pages\ListDesigns::route('/'),
            'create' => Pages\CreateDesign::route('/create'),
            'edit' => Pages\EditDesign::route('/{record}/edit'),
        ];
    }
}
