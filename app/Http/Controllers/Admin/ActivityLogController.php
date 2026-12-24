<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\ActivityLog;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class ActivityLogController extends Controller
{
    public function index(Request $request): Response
    {
        $action = trim((string) $request->query('action', ''));
        $q = trim((string) $request->query('q', ''));

        $logs = ActivityLog::with('user:id,name,email,role')
            ->when($action !== '', fn ($query) => $query->where('action', $action))
            ->when($q !== '', fn ($query) => $query->whereRaw('LOWER(description) LIKE ?', ['%'.mb_strtolower($q).'%']))
            ->latest()
            ->paginate(30)
            ->withQueryString()
            ->through(fn (ActivityLog $log): array => [
                'id' => $log->id,
                'action' => $log->action,
                'description' => $log->description,
                'actor' => $log->user ? "{$log->user->name} ({$log->user->role})" : 'Tamu / Sistem',
                'ip_address' => $log->ip_address ?? '-',
                'properties' => $log->properties,
                'created_at_wib' => $log->created_at->copy()->timezone('Asia/Jakarta')->format('d/m/Y H:i:s').' WIB',
            ]);

        $actions = ActivityLog::query()->select('action')->distinct()->orderBy('action')->pluck('action');

        return Inertia::render('Admin/ActivityLogs', [
            'logs' => $logs,
            'actions' => $actions,
            'filters' => ['action' => $action, 'q' => $q],
        ]);
    }
}