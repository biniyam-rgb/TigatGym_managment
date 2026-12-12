<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Http\Resources\RoleResource;
use App\Models\Role;
use App\Support\PermissionCatalog;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Symfony\Component\HttpFoundation\Response;

class RoleController extends Controller
{
    /**
     * Display a listing of system roles along with granular permission catalog metadata.
     */
    public function index(Request $request): JsonResponse
    {
        $roles = Role::orderBy('id')->get();

        return response()->json([
            'roles' => RoleResource::collection($roles),
            'permission_catalog' => PermissionCatalog::catalog(),
            'role_defaults' => PermissionCatalog::roleDefaultsMap(),
            'grantable_permissions' => PermissionCatalog::grantableKeysFor($request->user()),
        ], Response::HTTP_OK);
    }
}
