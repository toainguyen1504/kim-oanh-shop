<?php

namespace App\Filament;

use App\Models\StockMovement;
use Filament\Resources\Resource;
use Filament\Tables\Columns\TextColumn;
use Filament\Tables\Filters\SelectFilter;
use Filament\Tables\Table;

class StockMovementResource extends Resource
{
    protected static ?string $model = StockMovement::class;

    protected static bool $hasTitleCaseModelLabel = false;

    protected static ?string $modelLabel = 'Lịch sử kho';

    protected static ?string $pluralModelLabel = 'Lịch sử kho';

    protected static ?int $navigationSort = 5;

    public static function getPages(): array
    {
        return ['index' => ManageStockMovement::route('/')];
    }

    public static function table(Table $table): Table
    {
        return $table->defaultSort('id', 'desc')->columns([

            TextColumn::make('created_at')->label('Thời điểm')->dateTime('d/m/Y H:i'),
            TextColumn::make('variant.sku')->label('SKU')->searchable(),
            TextColumn::make('change')->label('Thay đổi')->formatStateUsing(fn ($state) => sprintf('%+d', $state)),
            TextColumn::make('balance')->label('Tồn sau'),
            TextColumn::make('reason')->label('Lý do')->wrap(),
            TextColumn::make('user.email')->label('Người thực hiện'),
        ])->filters([

            SelectFilter::make('variant_id')->label('SKU')->relationship('variant', 'sku')->searchable(),
        ]);
    }
}
