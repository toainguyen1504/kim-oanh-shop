<?php

use App\Models\User;
use Illuminate\Support\Facades\Artisan;
use Illuminate\Support\Facades\Validator;

Artisan::command('shop:admin {email}', function () {
    $email = strtolower(trim($this->argument('email')));
    $password = $this->secret('Mật khẩu mới (ít nhất 12 ký tự)');
    $check = Validator::make(compact('email', 'password'), [
        'email' => 'required|email|max:254|unique:users,email',
        'password' => 'required|string|min:12|max:72',
    ]);
    if ($check->fails()) {
        $this->error($check->errors()->first());

        return 1;
    }
    $user = new User(['name' => 'Quản trị Kim Oanh', 'email' => $email, 'password' => $password]);
    $user->is_admin = true;
    $user->saveOrFail();
    $this->info('Đã tạo quản trị viên.');
})->purpose('Tạo quản trị viên mới cho Kim Oanh');
