<?php

namespace App\Filament;

use Filament\Actions\CreateAction;
use Filament\Resources\Pages\ManageRecords;

class ManageVariant extends ManageRecords
{
    protected static string $resource = VariantResource::class;

    protected function getHeaderActions(): array
    {
        return [CreateAction::make()->label('Thêm biến thể')];
    }
}
