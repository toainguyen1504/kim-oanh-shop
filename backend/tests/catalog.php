<?php

// Run with composer test. This suite must never migrate a configured database.
use App\Models\Category;
use App\Models\Preorder;
use App\Models\Product;
use App\Models\StockMovement;
use App\Models\User;
use App\Models\Variant;
use App\Services\Catalog;
use App\Services\Inventory;
use Illuminate\Contracts\Console\Kernel;
use Illuminate\Database\QueryException;
use Illuminate\Support\Carbon;
use Illuminate\Support\Facades\Artisan;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\ValidationException;
use Symfony\Component\HttpKernel\Exception\HttpException;

require __DIR__.'/../vendor/autoload.php';
$app = require __DIR__.'/../bootstrap/app.php';
$app->make(Kernel::class)->bootstrap();
config(['database.default' => 'suite', 'database.connections.suite' => [
    'driver' => 'sqlite', 'database' => ':memory:', 'foreign_key_constraints' => true,
]]);
if (DB::connection()->getDatabaseName() !== ':memory:') {
    throw new RuntimeException('Expected disposable SQLite.');
}
Artisan::call('migrate', ['--database' => 'suite', '--force' => true]);

function check(bool $ok, string $name): void
{
    if (! $ok) {
        throw new RuntimeException("FAILED: $name");
    }
    echo "PASS  $name\n";
}

function rejects(string $exception, Closure $operation, string $name): void
{
    try {
        $operation();
    } catch (Throwable $e) {
        if (! $e instanceof $exception) {
            throw $e;
        }
        check(true, $name);

        return;
    }
    throw new RuntimeException("FAILED: $name");
}

Carbon::setTestNow('2026-12-30 22:00:00');
$user = User::create(['name' => 'Test', 'email' => 'test@example.test', 'password' => bin2hex(random_bytes(20))]);
$panel = Filament\Facades\Filament::getPanel('admin');
check(! $user->fresh()->canAccessPanel($panel), 'Panel denied by default');
$category = Category::create(['name' => 'Đầm']);
$product = Product::create(['category_id' => $category->id, 'slug' => 'velvet', 'name' => 'Đầm']);
$attrs = ['product_id' => $product->id, 'color' => 'Đỏ', 'size' => 'M', 'sku' => 'TEST-M', 'price' => 395000, 'active' => true];
$variant = Variant::create($attrs + ['stock' => 100])->fresh();
check($variant->stock === 0, 'Stock not mass assignable');
$inventory = new Inventory;
rejects(HttpException::class, fn () => $inventory->adjust($variant, 5, 'Nhập', $user), 'Non-admin cannot adjust');
$user->is_admin = true;
$user->save();
check($user->canAccessPanel($panel), 'Admin access');
rejects(QueryException::class, fn () => Variant::create(['sku' => 'ANOTHER'] + $attrs), 'Unique product, color and size');
rejects(QueryException::class, fn () => Variant::create(['size' => 'S'] + $attrs), 'Unique SKU');
$other = Variant::create(['sku' => 'TEST-S', 'size' => 'S', 'active' => false] + $attrs);
$catalog = new Catalog;
check($catalog->page()->isEmpty(), 'Draft hidden');
$product->update(['published' => true]);
$items = fn () => $catalog->page('velvet')->first()['variants'];
check(count($items()) === 1, 'Inactive variant excluded');
check($items()[0]['status'] === 'sold_out', 'No stock and no preorder');
$batch = Preorder::create(['variant_id' => $variant->id, 'opens_on' => today(), 'closes_on' => today()->addDay(),
    'expected_on' => today()->addWeek(), 'capacity' => 5, 'active' => true]);
check($items()[0]['status'] === 'preorder' && $items()[0]['expected_on'] === '2027-01-06', 'Opens today, ISO date');
Carbon::setTestNow('2026-12-31 23:59:59');
check($items()[0]['status'] === 'preorder', 'Inclusive closing date');
Carbon::setTestNow('2027-01-01 00:00:00');
check($items()[0]['status'] === 'sold_out', 'Expired batch');
Carbon::setTestNow('2026-12-29 23:59:59');
check($items()[0]['status'] === 'sold_out', 'Future batch');
Carbon::setTestNow('2026-12-30 12:00:00');
$inventory->adjust($variant, 8, 'Nhập', $user);
$inventory->adjust($variant, -3, 'Xuất', $user);
check($variant->fresh()->stock === 5 && StockMovement::orderBy('id')->pluck('balance')->all() === [8, 5], 'Ledger and fresh balance');
check($items()[0]['status'] === 'in_stock' && ! $items()[0]['expected_on'], 'Real stock takes priority');
rejects(ValidationException::class, fn () => $inventory->adjust($variant, -6, 'Xuất', $user), 'Negative balance rejected');
rejects(ValidationException::class, fn () => $inventory->adjust($variant, 0, 'Điều chỉnh', $user), 'Zero change rejected');
check(StockMovement::count() === 2 && $variant->fresh()->stock === 5, 'No change on rejection');
$fakeActor = clone $user;
$fakeActor->id = 2000;
rejects(QueryException::class, fn () => $inventory->adjust($variant, 1, 'Rollback', $fakeActor), 'Invalid ledger FK');
check($variant->fresh()->stock === 5, 'Atomic balance and ledger');
$category->update(['active' => false]);
check($catalog->page()->isEmpty(), 'Hidden category');
$category->update(['active' => true]);
$variant->update(['active' => false]);
check($catalog->page()->isEmpty(), 'No public variants hides product');
$variant->update(['active' => true]);
$inventory->adjust($variant, -5, 'Xuất hết', $user);
check($items()[0]['status'] === 'preorder', 'Out of stock returns to open batch');
$batch->update(['active' => false]);
check($items()[0]['status'] === 'sold_out', 'Disabled batch hidden');
check(! array_intersect(['stock', 'capacity', 'user_id', 'balance'],array_keys($items()[0])),'Internal quantities excluded');
