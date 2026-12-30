<?php

namespace App\Filament;

use App\Models\Preorder;
use App\Models\Product;
use App\Models\Variant;
use Filament\Widgets\StatsOverviewWidget;
use Filament\Widgets\StatsOverviewWidget\Stat;

class Overview extends StatsOverviewWidget
{
    protected function getStats(): array
    {
        return [
            Stat::make('Sản phẩm', Product::count()),
            Stat::make('Tổng tồn thực tế', Variant::sum('stock')),
            Stat::make('Mã đang bật còn tối đa 3', Variant::where('active', true)->where('stock', '<=', 3)->count()),
            Stat::make('Đợt đang nhận đặt trước', Preorder::where('active', true)
                ->whereDate('opens_on', '<=', today()->toDateString())
                ->whereDate('closes_on', '>=', today()->toDateString())->where('capacity', '>', 0)->count()),
        ];
    }
}
