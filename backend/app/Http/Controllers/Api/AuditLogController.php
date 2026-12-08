<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\AuditLog;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Symfony\Component\HttpFoundation\Response;

class AuditLogController extends Controller
{
    /**
     * Display a paginated listing and summary stats of audit logs (Owner exclusive).
     */
    public function index(Request $request): JsonResponse
    {
        $this->authorize('viewAny', AuditLog::class);

        $query = AuditLog::with('user:id,name,email,avatar')->latest('id');

        // Unified search across action, actor name/email, model type, notes, or IP address
        if ($request->filled('search')) {
            $term = trim($request->string('search')->toString());
            if ($term !== '') {
                $like = '%' . $term . '%';
                $query->where(function ($q) use ($like) {
                    $q->where('action', 'like', $like)
                        ->orWhere('ip_address', 'like', $like)
                        ->orWhere('auditable_type', 'like', $like)
                        ->orWhere('notes', 'like', $like)
                        ->orWhereHas('user', function ($userQuery) use ($like) {
                            $userQuery->where('name', 'like', $like)
                                ->orWhere('email', 'like', $like);
                        });
                });
            }
        }

        if ($request->filled('action')) {
            $query->where('action', 'like', '%' . trim($request->string('action')->toString()) . '%');
        }

        if ($request->filled('user_id')) {
            $query->where('user_id', $request->user_id);
        }

        $dateRange = $request->string('date_range')->toString();
        if ($dateRange === '7d') {
            $query->where('created_at', '>=', now()->subDays(7));
        } elseif ($dateRange === '30d') {
            $query->where('created_at', '>=', now()->subDays(30));
        }

        // Compute summary KPI metrics across the search + timeframe scope (before category narrowing)
        $statsRow = (clone $query)
            ->reorder()
            ->selectRaw('
                COUNT(*) as total_activities,
                SUM(CASE WHEN action LIKE ? THEN 1 ELSE 0 END) as login_events,
                SUM(CASE WHEN action LIKE ? OR action LIKE ? OR action LIKE ? OR action LIKE ? THEN 1 ELSE 0 END) as failed_events
            ', ['auth.%', '%_failed%', '%_blocked%', '%.denied%', '%error%'])
            ->first();

        $totalActivities = (int) ($statsRow->total_activities ?? 0);
        $loginEvents = (int) ($statsRow->login_events ?? 0);
        $failedEvents = (int) ($statsRow->failed_events ?? 0);
        $systemActions = max(0, $totalActivities - $loginEvents);
        $successRate = $totalActivities > 0
            ? round((($totalActivities - $failedEvents) / $totalActivities) * 100, 1)
            : 100.0;

        // Category pill filter
        $category = $request->string('category')->toString();
        if ($category === 'auth') {
            $query->where('action', 'like', 'auth.%');
        } elseif ($category === 'system') {
            $query->where('action', 'not like', 'auth.%');
        } elseif ($category === 'failed') {
            $query->where(function ($q) {
                $q->where('action', 'like', '%_failed%')
                    ->orWhere('action', 'like', '%_blocked%')
                    ->orWhere('action', 'like', '%.denied%')
                    ->orWhere('action', 'like', '%error%');
            });
        }

        $perPage = min(100, max(1, $request->integer('per_page', 10)));
        $logs = $query->paginate($perPage);

        return response()->json(array_merge($logs->toArray(), [
            'summary' => [
                'total_activities' => $totalActivities,
                'login_events' => $loginEvents,
                'system_actions' => $systemActions,
                'failed_events' => $failedEvents,
                'success_rate' => $successRate,
            ],
        ]), Response::HTTP_OK);
    }
}
