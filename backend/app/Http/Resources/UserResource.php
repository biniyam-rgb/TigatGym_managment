<?php

namespace App\Http\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class UserResource extends JsonResource
{
    /**
     * Transform the resource into an array.
     *
     * @return array<string, mixed>
     */
    public function toArray(Request $request): array
    {
        $roleNames = $this->roles->pluck('name')->values()->all();

        // Priority order for multi-role staff: owner > admin > receptionist > trainer > member
        $priorityOrder = ['owner', 'admin', 'receptionist', 'trainer', 'member'];
        $primaryRole = 'member';
        foreach ($priorityOrder as $role) {
            if (in_array($role, $roleNames, true)) {
                $primaryRole = $role;
                break;
            }
        }

        $activeAssignment = null;
        if ($this->hasRole('member')) {
            $activeAssignment = $this->activeTrainerAssignment();
        }

        return [
            'id' => $this->id,
            'name' => $this->name,
            'email' => $this->email,
            'phone' => $this->phone,
            'work_shift' => $this->work_shift,
            'desk_station' => $this->desk_station,
            'emergency_contact' => $this->emergency_contact,
            'employee_id_number' => $this->employee_id_number,
            'status' => $this->status,
            'suspension_reason' => $this->suspension_reason,
            'suspended_at' => $this->suspended_at?->toIso8601String(),
            'suspended_by' => $this->suspended_by,
            'suspended_by_name' => $this->suspender?->name,
            'avatar' => $this->avatar ? (str_starts_with($this->avatar, 'http') || str_starts_with($this->avatar, 'data:') ? $this->avatar : url($this->avatar)) : null,
            'email_verified_at' => $this->email_verified_at?->toIso8601String(),
            'roles' => RoleResource::collection($this->whenLoaded('roles', $this->roles)),
            'role_names' => $roleNames,
            'primary_role' => $primaryRole,
            'permissions' => $this->getResolvedPermissions(),
            'has_custom_permissions' => $this->hasCustomPermissions(),
            'created_at' => $this->created_at?->toIso8601String(),
            'updated_at' => $this->updated_at?->toIso8601String(),
            'member_profile' => $this->whenLoaded('memberProfile'),
            'current_weight' => $this->memberProfile?->current_weight ? (float) $this->memberProfile->current_weight : null,
            'current_height' => $this->memberProfile?->current_height ? (float) $this->memberProfile->current_height : null,
            'trainer_profile' => $this->whenLoaded('trainerProfile'),
            'assigned_trainer' => $activeAssignment ? [
                'assignment_id' => $activeAssignment->id,
                'trainer_id' => $activeAssignment->trainer_id,
                'name' => $activeAssignment->trainer?->name,
                'email' => $activeAssignment->trainer?->email,
                'phone' => $activeAssignment->trainer?->phone,
                'avatar' => $activeAssignment->trainer?->avatar ? (str_starts_with($activeAssignment->trainer->avatar, 'http') || str_starts_with($activeAssignment->trainer->avatar, 'data:') ? $activeAssignment->trainer->avatar : url($activeAssignment->trainer->avatar)) : null,
                'specialization' => $activeAssignment->trainer?->trainerProfile?->specialization,
                'monthly_fee' => (float) ($activeAssignment->trainer?->trainerProfile?->monthly_fee ?: 0),
                'start_date' => $activeAssignment->start_date?->format('Y-m-d'),
                'end_date' => $activeAssignment->end_date?->format('Y-m-d'),
            ] : null,
        ];
    }
}
