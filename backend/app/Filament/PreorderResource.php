<?php

namespace App\Filament;

use App\Models\Preorder;
use Filament\Actions\EditAction;
use Filament\Forms\Components\DatePicker;
use Filament\Forms\Components\Select;
use Filament\Forms\Components\TextInput;
use Filament\Forms\Components\Toggle;
use Filament\Resources\Resource;
use Filament\Schemas\Schema;
use Filament\Tables\Columns\IconColumn;
use Filament\Tables\Columns\TextColumn;
use Filament\Tables\Table;

class PreorderResource extends Resource
{
    protected static ?string $model = Preorder::class;

    protected static bool $hasTitleCaseModelLabel = false;

    protected static ?string $modelLabel = 'Đợt gom hàng';

    protected static ?string $pluralModelLabel = 'Đợt gom hàng';

    protected static ?int $navigationSort = 4;

    public static function getPages(): array
    {
        return ['index' => ManagePreorder::route('/')];
    }

    public static function form(Schema $schema): Schema
    {
        return $schema->components([

            Select::make('variant_id')->label('Mã SKU')->relationship('variant', 'sku')->searchable()->preload()->required()->disabledOn('edit'),
            TextInput::make('capacity')->label('Số lượng tối đa nhận đặt')->integer()->minValue(1)->maxValue(1000000)->required(),
            DatePicker::make('opens_on')->label('Mở nhận')->required(),
            DatePicker::make('closes_on')->label('Chốt đơn')->required()->afterOrEqual('opens_on'),
            DatePicker::make('expected_on')->label('Dự kiến hàng về')->required()->afterOrEqual('closes_on'),
            Toggle::make('active')->label('Cho phép nhận đặt')->default(false),
        ]);
    }

    public static function table(Table $table): Table
    {
        return $table->defaultSort('id', 'desc')->columns([

            TextColumn::make('variant.sku')->label('SKU')->searchable(),
            TextColumn::make('opens_on')->label('Mở')->date('d/m/Y'),
            TextColumn::make('closes_on')->label('Chốt')->date('d/m/Y')->sortable(),
            TextColumn::make('expected_on')->label('Hàng về')->date('d/m/Y'),
            TextColumn::make('capacity')->label('Hạn mức'),
            IconColumn::make('open')->state(fn (Preorder $record) => $record->isOpen())->boolean()->label('Đang mở'),
        ])->recordActions([
            EditAction::make()->label('Sửa'),
        ]);
    }
}
