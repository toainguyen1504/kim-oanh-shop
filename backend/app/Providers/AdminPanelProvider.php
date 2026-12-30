<?php

namespace App\Providers;

use App\Filament\Overview;
use Filament\Http\Middleware\Authenticate;
use Filament\Http\Middleware\AuthenticateSession;
use Filament\Http\Middleware\DisableBladeIconComponents;
use Filament\Http\Middleware\DispatchServingFilamentEvent;
use Filament\Pages\Dashboard;
use Filament\Panel;
use Filament\PanelProvider;
use Filament\Support\Colors\Color;
use Illuminate\Cookie\Middleware\AddQueuedCookiesToResponse;
use Illuminate\Cookie\Middleware\EncryptCookies;
use Illuminate\Foundation\Http\Middleware\PreventRequestForgery;
use Illuminate\Routing\Middleware\SubstituteBindings;
use Illuminate\Session\Middleware\StartSession;
use Illuminate\View\Middleware\ShareErrorsFromSession;

class AdminPanelProvider extends PanelProvider
{
    public function panel(Panel $panel): Panel
    {
        return $panel->default()->id('admin')->path('admin')->login()
            ->brandName('Kim Oanh · Quản lý')->brandLogo(asset('brand/Name-Charcoal.svg'))->darkModeBrandLogo(asset('brand/KO-Ivory.svg'))->brandLogoHeight('1.5rem')->favicon(asset('brand/KO-Charcoal.svg'))
            ->colors(['primary' => Color::hex('#805940')])
            ->discoverResources(in: app_path('Filament'), for: 'App\\Filament')
            ->pages([Dashboard::class])
            ->widgets([Overview::class])
            ->middleware([
                DisableBladeIconComponents::class, EncryptCookies::class,
                AddQueuedCookiesToResponse::class, StartSession::class,
                ShareErrorsFromSession::class, PreventRequestForgery::class,
                AuthenticateSession::class, SubstituteBindings::class,
                DispatchServingFilamentEvent::class,
            ])->authMiddleware([Authenticate::class], isPersistent: true);
    }
}
