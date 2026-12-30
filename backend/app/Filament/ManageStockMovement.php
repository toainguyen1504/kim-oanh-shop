<?php

namespace App\Filament;

use Filament\Resources\Pages\ManageRecords;

class ManageStockMovement extends ManageRecords
{
    protected static string $resource = StockMovementResource::class;
}
