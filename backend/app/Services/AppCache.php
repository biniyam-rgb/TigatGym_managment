<?php

namespace App\Services;

use Closure;
use Illuminate\Support\Facades\Cache;

class AppCache
{
    public const SCOPE_DASHBOARD = 'dashboard';

    public const SCOPE_LANDING = 'landing';

    /**
     * Get the current monotonic version integer for a cache scope.
     */
    public static function version(string $scope): int
    {
        return (int) Cache::get("app_cache_ver:{$scope}", 1);
    }

    /**
     * Invalidate an entire cache scope in O(1) without needing cache tags.
     */
    public static function bump(string $scope): void
    {
        $next = self::version($scope) + 1;
        Cache::forever("app_cache_ver:{$scope}", $next);
    }

    /**
     * Invalidate all dashboard and operational summary caches.
     */
    public static function bumpDashboard(): void
    {
        self::bump(self::SCOPE_DASHBOARD);
        Cache::forget('reception_dashboard_stats_'.today()->toDateString());
        Cache::forget('reception_dashboard_stats');
        Cache::forget('reception_activity_notifications_v3_'.today()->toDateString());
    }

    /**
     * Invalidate the public landing page cache.
     */
    public static function bumpLanding(): void
    {
        self::bump(self::SCOPE_LANDING);
    }

    /**
     * Cache a value under a versioned scope key.
     *
     * @template T
     * @param  Closure(): T  $callback
     * @return T
     */
    public static function remember(string $scope, string $keySuffix, int $ttlSeconds, Closure $callback): mixed
    {
        $version = self::version($scope);
        $fullKey = "v{$version}:{$keySuffix}";

        return Cache::remember($fullKey, $ttlSeconds, $callback);
    }
}
