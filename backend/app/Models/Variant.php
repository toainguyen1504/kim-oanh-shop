<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;

class Variant extends Model
{
    protected $fillable = ['product_id', 'sku', 'color', 'size', 'price', 'active'];

    protected $casts = ['stock' => 'integer', 'price' => 'integer'];

    public function product(): BelongsTo
    {
        return $this->belongsTo(Product::class);
    }

    public function preorders(): HasMany
    {
        return $this->hasMany(Preorder::class);
    }

    public function availability(): string
    {
        if (! $this->active) {
            return 'inactive';
        }
        if ($this->stock > 0) {
            return 'in_stock';
        }

        return $this->preorders->contains(fn ($batch) => $batch->isOpen()) ? 'preorder' : 'sold_out';
    }
}
