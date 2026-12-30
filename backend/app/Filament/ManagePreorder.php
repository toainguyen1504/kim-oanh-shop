<?php

namespace App\Filament;

use Filament\Actions\CreateAction;
use Filament\Resources\Pages\ManageRecords;

class ManagePreorder extends ManageRecords
{
    protected static string $resource = PreorderResource::class;

    protected function getHeaderActions(): array
    {
        return [CreateAction::make()->label('Thêm đợt gom hàng')];
    }
}
