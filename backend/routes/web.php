<?php

use App\Services\Catalog;
use Illuminate\Support\Facades\Route;

Route::get('/', fn (Catalog $catalog) => view('catalog', ['items' => $catalog->page()]));
