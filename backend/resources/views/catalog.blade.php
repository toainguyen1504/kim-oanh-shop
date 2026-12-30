<!doctype html>
<html lang="vi">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="robots" content="noindex">
<title>Kim Oanh · Danh mục trực tuyến</title>
<style>
*{box-sizing:border-box}body{background:#faf8f4;color:#292522;margin:0 auto;max-width:1320px;font:15px/1.55 system-ui;padding:4vw}header{text-align:center;border-bottom:1px solid #e4d6c8;padding:22px 0 36px}h1,h2{font:normal 30px Georgia,serif;margin:10px 0}h1{font-size:40px;letter-spacing:.11em}small{letter-spacing:.1em;text-transform:uppercase}main{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,310px),1fr));gap:40px 24px;margin:40px 0}article{min-width:0;max-width:520px}img{display:block;width:100%;aspect-ratio:4/5;object-fit:cover;margin-bottom:16px}p{margin:12px 0;color:#63564c}section{padding:10px 0;border-top:1px solid #e4d6c8}b{float:right}em{display:block;font:13px/1.8 system-ui;color:#62564d}a{color:inherit}
</style></head>
<body>
<header><h1>KIM OANH</h1><small>Thời trang nữ</small><p>Danh mục xem trước · Chưa nhận đơn trực tuyến</p></header>
<main>
@forelse($items as $item)
<article>
@if($item['image'])<img src="{{ $item['image'] }}" alt="{{ $item['name'] }}" loading="lazy">@endif
<small>{{ $item['category'] }}</small>
<h2>{{ $item['name'] }}</h2>
<p>{{ $item['description'] }}</p>
@foreach($item['variants'] as $variant)
<section>
<b>{{ number_format($variant['price'],0,',','.') }} ₫</b>
{{ $variant['color'] }} · Cỡ {{ $variant['size'] }}
<em>
@if($variant['status']==='preorder')
Đặt trước đến {{ date('d/m/Y',strtotime($variant['closes_on'])) }} · Dự kiến về {{ date('d/m/Y',strtotime($variant['expected_on'])) }}
@else
{{ $variant['status']==='in_stock' ? 'Có sẵn' : 'Tạm hết hàng' }}
@endif
</em></section>
@endforeach
</article>
@empty
<p>Chưa có sản phẩm được công bố.</p>
@endforelse
</main>
@if($items->previousPageUrl())<a href="{{ $items->previousPageUrl() }}">← Trang trước</a>@endif
@if($items->nextPageUrl())<a href="{{ $items->nextPageUrl() }}">Trang tiếp →</a>@endif
</body></html>
