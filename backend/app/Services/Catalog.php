<?php

namespace App\Services;

use App\Models\Product;
use App\Models\Variant;
use Illuminate\Pagination\LengthAwarePaginator;
use Illuminate\Support\Facades\Storage;

final class Catalog
{
    public function page(?string $slug = null): LengthAwarePaginator
    {
        return Product::query()
            ->where('published', true)
            ->when($slug !== null, fn ($q) => $q->where('slug', $slug))
            ->whereHas('category', fn ($q) => $q->where('active', true))
            ->with('category')
            ->whereHas('variants', fn ($q) => $q->where('active', true))
            ->with('variants', fn ($q) => $q->where('active', true)->orderBy('id')
                ->with('preorders', fn ($q) => $q->where('active', true)
                    ->whereDate('opens_on', '<=', today()->toDateString())
                    ->whereDate('closes_on', '>=', today()->toDateString())
                    ->orderBy('expected_on')->orderBy('id')))
            ->orderBy('id')->paginate(24, ['*'], 'page', $slug === null ? null : 1)
            ->through(fn (Product $p) => [
                'slug' => $p->slug, 'name' => $p->name, 'category' => $p->category->name,
                'description' => $p->description,
                'image' => $p->photo ? Storage::disk('public')->url($p->photo) : null,
                'variants' => $p->variants->map(function (Variant $v) {
                    $status = $v->availability();
                    $batch = $status === 'preorder' ? $v->preorders->first(fn ($b) => $b->isOpen()) : null;

                    return [
                        'sku' => $v->sku, 'color' => $v->color, 'size' => $v->size, 'price' => $v->price,
                        'status' => $status, 'expected_on' => $batch?->expected_on->toDateString(),
                        'closes_on' => $batch?->closes_on->toDateString(),
                    ];
                })->values()->all(),
            ]);
    }
}
