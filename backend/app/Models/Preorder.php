<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class Preorder extends Model
{
    protected $fillable = ['variant_id', 'opens_on', 'closes_on', 'expected_on', 'active', 'capacity'];

    protected $casts = ['opens_on' => 'date', 'closes_on' => 'date', 'expected_on' => 'date', 'capacity' => 'integer'];

    public function variant(): BelongsTo
    {
        return $this->belongsTo(Variant::class);
    }

    public function isOpen(): bool
    {
        return $this->active && $this->capacity > 0
            && today()->betweenIncluded($this->opens_on, $this->closes_on);
    }
}
