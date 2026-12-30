<?php

namespace App\Filament;

use App\Models\Variant;
use App\Services\Inventory;
use Filament\Actions\Action;
use Filament\Actions\EditAction;
use Filament\Forms\Components\Select;
use Filament\Forms\Components\TextInput;
use Filament\Forms\Components\Toggle;
use Filament\Notifications\Notification;
use Filament\Resources\Resource;
use Filament\Schemas\Components\Utilities\Get;
use Filament\Schemas\Schema;
use Filament\Tables\Columns\IconColumn;
use Filament\Tables\Columns\TextColumn;
use Filament\Tables\Filters\Filter;
use Filament\Tables\Filters\SelectFilter;
use Filament\Tables\Table;
use Illuminate\Validation\ValidationException;

class VariantResource extends Resource
{
    protected static ?string $model = Variant::class;

    protected static bool $hasTitleCaseModelLabel = false;

    protected static ?string $modelLabel = 'Biến thể';

    protected static ?string $pluralModelLabel = 'Biến thể';

    protected static ?int $navigationSort = 3;

    public static function getPages(): array
    {
        return ['index' => ManageVariant::route('/')];
    }

    public static function form(Schema $schema): Schema
    {
        return $schema->components([

            Select::make('product_id')->label('Sản phẩm')->relationship('product', 'name')->searchable()->preload()->required()->disabledOn('edit'),
            TextInput::make('sku')->label('Mã SKU')->required()->maxLength(64)->regex('/^[A-Z0-9_-]+$/')->unique(ignoreRecord: true)->disabledOn('edit'),
            TextInput::make('color')->label('Màu sắc')->required()->maxLength(60)->disabledOn('edit'),
            TextInput::make('size')->label('Kích cỡ')->required()->maxLength(20)->disabledOn('edit')
                ->unique(modifyRuleUsing: fn ($rule, Get $get) => $rule->where('product_id', $get('product_id'))->where('color', $get('color')))
                ->validationMessages(['unique' => 'Mẫu này đã có màu và cỡ vừa chọn.']),
            TextInput::make('price')->label('Giá bán')->suffix('₫')->integer()->minValue(1)->maxValue(1000000000)->required(),
            Toggle::make('active')->label('Hiển thị')->default(true),
        ]);
    }

    public static function table(Table $table): Table
    {
        return $table->defaultSort('id', 'desc')->columns([

            TextColumn::make('sku')->label('SKU')->searchable(),
            TextColumn::make('product.name')->label('Sản phẩm')->searchable(),
            TextColumn::make('color')->label('Màu')->searchable(),
            TextColumn::make('size')->label('Cỡ'),
            TextColumn::make('price')->label('Giá')->money('VND')->sortable(),
            TextColumn::make('stock')->label('Tồn thực tế')->sortable()->badge()->color(fn ($state) => $state <= 3 ? 'warning' : 'success'),
            IconColumn::make('active')->label('Hiển thị')->boolean(),
        ])->filters([

            SelectFilter::make('product_id')->label('Sản phẩm')->relationship('product', 'name')->searchable(),
            Filter::make('low')->label('Còn tối đa 3')->query(fn ($query) => $query->where('stock', '<=', 3)),
        ])->recordActions([
            EditAction::make()->label('Sửa'),
            Action::make('adjust')->label('Nhập / xuất')->modalSubmitActionLabel('Ghi nhận')->modalHeading(fn (Variant $record) => "Điều chỉnh $record->sku · Tồn $record->stock")
                ->schema([
                    Select::make('direction')->label('Thao tác')->options(['in' => 'Nhập kho', 'out' => 'Xuất kho'])->required()->in(['in', 'out']),
                    TextInput::make('quantity')->label('Số lượng')->required()->integer()->minValue(1)->maxValue(1000000),
                    TextInput::make('reason')->label('Lý do')->required()->maxLength(255),
                ])->action(function (Variant $record, array $data, Action $action) {
                    $delta = (int) $data['quantity'] * ($data['direction'] === 'in' ? 1 : -1);
                    try {
                        $log = app(Inventory::class)->adjust($record, $delta, $data['reason'], auth()->user());
                    } catch (ValidationException $e) {
                        Notification::make()->danger()->title($e->getMessage())->send();
                        $action->halt();

                        return;
                    }
                    Notification::make()->success()->title("Tồn mới: $log->balance")->send();
                }),
        ]);
    }
}
