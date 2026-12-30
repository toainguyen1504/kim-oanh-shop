<?php

use App\Services\Catalog;
use Illuminate\Support\Facades\Route;

Route::get('products', fn (Catalog $catalog) => $catalog->page());
Route::get('products/{slug}', fn (Catalog $catalog, string $slug) => $catalog->page($slug)->first() ?? abort(404)
);
