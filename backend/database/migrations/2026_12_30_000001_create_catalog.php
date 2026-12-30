<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('users', function (Blueprint $t) {
            $t->id();
            $t->string('name');
            $t->string('email')->unique();
            $t->string('password');
            $t->boolean('is_admin')->default(false);
            $t->rememberToken();
            $t->timestamps();
        });
        Schema::create('categories', function (Blueprint $t) {
            $t->id();
            $t->string('name')->unique();
            $t->boolean('active')->default(true);
            $t->timestamps();
        });
        Schema::create('products', function (Blueprint $t) {
            $t->id();
            $t->foreignId('category_id')->constrained()->restrictOnDelete();
            $t->string('name');
            $t->string('slug')->unique();
            $t->text('description')->nullable();
            $t->string('photo')->nullable();
            $t->boolean('published')->default(false)->index();
            $t->timestamps();
        });
        Schema::create('variants', function (Blueprint $t) {
            $t->id();
            $t->foreignId('product_id')->constrained()->restrictOnDelete();
            $t->string('sku', 64)->unique();
            $t->string('color', 60);
            $t->string('size', 20);
            $t->unique(['product_id', 'color', 'size']);
            $t->unsignedInteger('price');
            $t->unsignedInteger('stock')->default(0);
            $t->boolean('active')->default(true);
            $t->timestamps();
        });
        Schema::create('stock_movements', function (Blueprint $t) {
            $t->id();
            $t->foreignId('variant_id')->constrained()->restrictOnDelete();
            $t->foreignId('user_id')->constrained()->restrictOnDelete();
            $t->integer('change');
            $t->unsignedInteger('balance');
            $t->string('reason');
            $t->timestamps();
        });
        Schema::create('preorders', function (Blueprint $t) {
            $t->id();
            $t->foreignId('variant_id')->constrained()->restrictOnDelete();
            $t->date('opens_on');
            $t->date('closes_on');
            $t->date('expected_on');
            $t->unsignedInteger('capacity');
            $t->boolean('active')->default(false);
            $t->index(['variant_id', 'active', 'closes_on']);
            $t->timestamps();
        });
    }

    public function down(): void
    {
        foreach (['preorders', 'stock_movements', 'variants', 'products', 'categories', 'users'] as $table) {
            Schema::dropIfExists($table);
        }
    }
};
