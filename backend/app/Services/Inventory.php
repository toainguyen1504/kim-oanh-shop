<?php

namespace App\Services;

use App\Models\StockMovement;
use App\Models\User;
use App\Models\Variant;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\ValidationException;

final class Inventory
{
    public function adjust(Variant $variant, int $delta, string $reason, User $actor): StockMovement
    {
        abort_unless($actor->exists && $actor->is_admin, 403);
        if (! $delta || abs($delta) > 1000000 || blank($reason) || mb_strlen($reason) > 255) {
            throw ValidationException::withMessages(['change' => 'Kiểm tra số lượng và lý do điều chỉnh.']);
        }

        return DB::transaction(function () use ($variant, $delta, $reason, $actor) {
            $current = Variant::lockForUpdate()->findOrFail($variant->id);
            $balance = $current->stock + $delta;
            if ($balance < 0 || $balance > 1000000000) {
                throw ValidationException::withMessages(['change' => 'Tồn kho sau điều chỉnh không hợp lệ.']);
            }
            $current->stock = $balance;
            $current->saveOrFail();

            $movement = new StockMovement;
            $movement->variant_id = $current->id;
            $movement->user_id = $actor->id;
            $movement->change = $delta;
            $movement->balance = $balance;
            $movement->reason = trim($reason);
            $movement->saveOrFail();

            return $movement;
        }, 3);
    }
}
