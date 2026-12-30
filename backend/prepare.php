<?php

foreach (['bootstrap/cache', 'storage/framework/views', 'storage/framework/cache/data', 'storage/framework/sessions', 'storage/logs', 'storage/app/public', 'resources/views'] as $folder) {
    $path = __DIR__.'/'.$folder;
    if (! is_dir($path)) {
        mkdir($path, 0755, true);
    }
}
