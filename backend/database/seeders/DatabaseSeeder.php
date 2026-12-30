<?php

namespace Database\Seeders;

use App\Models\Category;
use App\Models\Preorder;
use App\Models\Product;
use App\Models\Variant;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\Storage;
use Illuminate\Support\Str;

class DatabaseSeeder extends Seeder
{
    public function run(): void
    {
        if (! app()->environment('local', 'testing')) {
            throw new \RuntimeException('Chỉ nạp dữ liệu mẫu ở local hoặc testing.');
        }
        $rows = json_decode(file_get_contents(__DIR__.'/sample.json'), true, flags: JSON_THROW_ON_ERROR);
        foreach ($rows as $item) {
            $id = $item['id'];
            $image = "products/look-$id.webp";
            if (! Storage::disk('public')->exists($image)) {
                Storage::disk('public')->put($image, file_get_contents(base_path("../public/assets/look-$id.webp")));
            }
            $category = Category::firstOrCreate(['name' => $item['type']]);
            $product = Product::firstOrCreate(['slug' => Str::slug($item['name'])], [
                'name' => $item['name'], 'description' => $item['tip'], 'category_id' => $category->id,
                'photo' => $image, 'published' => true,
            ]);
            foreach ($item['sizes'] as $size) {
                $variant = Variant::firstOrCreate(['sku' => "KO-0$id-$size"], [
                    'product_id' => $product->id, 'color' => $item['color'], 'size' => $size,
                    'price' => $item['price'], 'active' => true,
                ]);
                if ($id === 2 && $size === 'M') {
                    Preorder::firstOrCreate(['variant_id' => $variant->id], [
                        'opens_on' => today(), 'closes_on' => today()->addWeek(),
                        'expected_on' => today()->addWeeks(2), 'capacity' => 10, 'active' => true,
                    ]);
                }
            }
        }
    }
}
