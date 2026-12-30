<?php

namespace App\Filament;

use App\Models\Product;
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
use Filament\Tables\Filters\SelectFilter;
use Filament\Tables\Filters\TernaryFilter;
use Filament\Tables\Table;

class ProductResource extends Resource
{
    protected static ?string $model = Product::class;

    protected static bool $hasTitleCaseModelLabel = false;

    protected static ?string $modelLabel = 'Sản phẩm';

    protected static ?string $pluralModelLabel = 'Sản phẩm';

    protected static ?int $navigationSort = 2;

    public static function getPages(): array
    {
        return ['index' => ManageProduct::route('/')];
    }

    public static function form(Schema $schema): Schema
    {
        return $schema->components([

            Select::make('category_id')->label('Danh mục')->relationship('category', 'name')->searchable()->preload()->required(),
            TextInput::make('name')->label('Tên mẫu')->required()->maxLength(180),
            TextInput::make('slug')->label('Đường dẫn')->placeholder('ao-khoac-co-dung')->regex('/^[a-z0-9]+(-[a-z0-9]+)*$/')->maxLength(160)->required()->unique(ignoreRecord: true),
            Textarea::make('description')->label('Mô tả và gợi ý phối đồ')->maxLength(5000)->columnSpanFull(),
            FileUpload::make('photo')->label('Ảnh sản phẩm')->disk('public')->directory('products')
                ->visibility('public')->image()->acceptedFileTypes(['image/jpeg', 'image/png', 'image/webp'])
                ->preventFilePathTampering()->maxSize(4096),
            Toggle::make('published')->label('Xuất bản')->helperText('Cần danh mục và ít nhất một biến thể đang bật.'),
        ]);
    }

    public static function table(Table $table): Table
    {
        return $table->defaultSort('id', 'desc')->columns([

            TextColumn::make('name')->label('Sản phẩm')->searchable(),
            TextColumn::make('category.name')->label('Danh mục'),
            TextColumn::make('variants_count')->counts('variants')->label('Biến thể'),
            IconColumn::make('published')->label('Xuất bản')->boolean(),
        ])->filters([

            SelectFilter::make('category_id')->relationship('category', 'name')->label('Danh mục'),
            TernaryFilter::make('published')->label('Xuất bản'),
        ])->recordActions([
            EditAction::make()->label('Sửa'),
        ]);
    }
}
