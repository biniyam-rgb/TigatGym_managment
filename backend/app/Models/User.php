<?php

namespace App\Models;

// use Illuminate\Contracts\Auth\MustVerifyEmail;
use Database\Factories\UserFactory;
use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Attributes\Hidden;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\BelongsToMany;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Database\Eloquent\Relations\HasOne;
use Illuminate\Database\Eloquent\SoftDeletes;
use Illuminate\Foundation\Auth\User as Authenticatable;
use Illuminate\Notifications\Notifiable;
use Laravel\Sanctum\HasApiTokens;
use App\Support\PermissionCatalog;

class User extends Authenticatable
{
    /** @use HasFactory<UserFactory> */
    use HasApiTokens, HasFactory, Notifiable, SoftDeletes;

    /**
     * The attributes that are mass assignable.
     *
     * @var list<string>
     */
    protected $fillable = [
        'name',
        'email',
        'phone',
        'work_shift',
        'desk_station',
        'emergency_contact',
        'employee_id_number',
        'permissions',
        'status',
        'suspension_reason',
        'suspended_at',
        'suspended_by',
        'avatar',
        'password',
    ];

    /**
     * The attributes that should be hidden for serialization.
     *
     * @var list<string>
     */
    protected $hidden = [
        'password',
        'remember_token',
    ];

    /**
     * Get the attributes that should be cast.
     *
     * @return array<string, string>
     */
    protected function casts(): array
    {
        return [
            'email_verified_at' => 'datetime',
            'suspended_at' => 'datetime',
            'password' => 'hashed',
            'permissions' => 'array',
        ];
    }

    public function roles(): BelongsToMany
    {
        return $this->belongsToMany(Role::class)->withTimestamps();
    }

    public function suspender(): BelongsTo
    {
        return $this->belongsTo(User::class, 'suspended_by');
    }

    /**
     * Check if user has a specific role.
     */
    public function hasRole(string $roleName): bool
    {
        if ($this->relationLoaded('roles')) {
            return $this->roles->contains('name', $roleName);
        }

        return $this->roles()->where('name', $roleName)->exists();
    }

    /**
     * Check if user has any of the given roles.
     *
     * @param list<string>|string $roles
     */
    public function hasAnyRole(array|string ...$roles): bool
    {
        $flattened = [];
        foreach ($roles as $item) {
            if (is_array($item)) {
                $flattened = array_merge($flattened, $item);
            } else {
                $flattened[] = $item;
            }
        }

        if (empty($flattened)) {
            return false;
        }

        if ($this->relationLoaded('roles')) {
            return $this->roles->pluck('name')->intersect($flattened)->isNotEmpty();
        }

        return $this->roles()->whereIn('name', $flattened)->exists();
    }

    /**
     * Assign a role by name or Role instance.
     */
    public function assignRole(string|Role $role): void
    {
        $roleModel = is_string($role) ? Role::where('name', $role)->firstOrFail() : $role;
        $this->roles()->syncWithoutDetaching([$roleModel->id]);
        $this->unsetRelation('roles');
    }

    /**
     * Remove a role by name or Role instance.
     */
    public function removeRole(string|Role $role): void
    {
        $roleModel = is_string($role) ? Role::where('name', $role)->first() : $role;
        if ($roleModel) {
            $this->roles()->detach($roleModel->id);
            $this->unsetRelation('roles');
        }
    }

    public function isOwner(): bool
    {
        return $this->hasRole('owner');
    }

    public function isAdmin(): bool
    {
        return $this->hasRole('admin');
    }

    public function isReceptionist(): bool
    {
        return $this->hasRole('receptionist');
    }

    public function isTrainer(): bool
    {
        return $this->hasRole('trainer');
    }

    public function isMember(): bool
    {
        return $this->hasRole('member');
    }

    /**
     * Whether custom granular permissions override role defaults for this account.
     */
    public function hasCustomPermissions(): bool
    {
        return is_array($this->permissions);
    }

    /**
     * Resolve effective permissions for this account (Owner gets all; custom list overrides role defaults).
     *
     * @return list<string>
     */
    public function getResolvedPermissions(): array
    {
        if ($this->isOwner()) {
            return PermissionCatalog::allKeys();
        }

        if (is_array($this->permissions)) {
            return PermissionCatalog::sanitizeKeys($this->permissions);
        }

        $roleNames = $this->relationLoaded('roles')
            ? $this->roles->pluck('name')->all()
            : $this->roles()->pluck('name')->all();

        $resolved = [];
        foreach ($roleNames as $roleName) {
            foreach (PermissionCatalog::defaultsForRole((string) $roleName) as $key) {
                $resolved[$key] = $key;
            }
        }

        return array_values($resolved);
    }

    /**
     * Check whether the user possesses the given granular permission.
     */
    public function hasPermission(string $permission): bool
    {
        if ($this->isOwner()) {
            return true;
        }

        return in_array($permission, $this->getResolvedPermissions(), true);
    }

    /**
     * Check whether the user possesses at least one of the given permissions.
     */
    public function hasAnyPermission(string ...$permissions): bool
    {
        if ($this->isOwner()) {
            return true;
        }

        $resolved = $this->getResolvedPermissions();
        foreach ($permissions as $perm) {
            if (in_array($perm, $resolved, true)) {
                return true;
            }
        }

        return false;
    }

    public function isActive(): bool
    {
        return $this->status === 'active';
    }

    public function isSuspended(): bool
    {
        return $this->status === 'suspended';
    }

    public function isInactive(): bool
    {
        return $this->status === 'inactive';
    }

    public function scopeActive($query)
    {
        return $query->where('status', 'active');
    }

    public function scopeWithRole($query, string $roleName)
    {
        return $query->whereHas('roles', fn ($q) => $q->where('name', $roleName));
    }

    public function scopeRole($query, string $roleName)
    {
        return $this->scopeWithRole($query, $roleName);
    }

    public function memberProfile(): HasOne
    {
        return $this->hasOne(MemberProfile::class);
    }

    public function trainerProfile(): HasOne
    {
        return $this->hasOne(TrainerProfile::class);
    }

    public function trainerAssignments(): HasMany
    {
        return $this->hasMany(TrainerAssignment::class, 'trainer_id');
    }

    public function memberTrainerAssignments(): HasMany
    {
        return $this->hasMany(TrainerAssignment::class, 'member_id');
    }

    public function currentTrainerAssignment(): HasOne
    {
        return $this->hasOne(TrainerAssignment::class, 'member_id')
            ->where('status', 'active')
            ->where(function ($q) {
                $q->whereNull('end_date')
                    ->orWhere('end_date', '>=', now()->toDateString());
            })
            ->latestOfMany();
    }

    public function activeTrainerAssignment(): ?TrainerAssignment
    {
        return $this->memberTrainerAssignments()
            ->with(['trainer.trainerProfile'])
            ->where('status', 'active')
            ->where(function ($q) {
                $q->whereNull('end_date')
                    ->orWhere('end_date', '>=', now()->toDateString());
            })
            ->latest('id')
            ->first();
    }

    public function subscriptions(): HasMany
    {
        return $this->hasMany(Subscription::class, 'member_id');
    }

    public function activeSubscription(): ?Subscription
    {
        $today = now()->toDateString();

        return $this->subscriptions()
            ->with('plan')
            ->where('status', 'active')
            ->where('end_date', '>=', $today)
            ->orderByDesc('end_date')
            ->first();
    }

    public function latestSubscription(): ?Subscription
    {
        return $this->subscriptions()
            ->with('plan')
            ->orderByDesc('id')
            ->first();
    }

    public function payments(): HasMany
    {
        return $this->hasMany(Payment::class);
    }

    public function attendanceRecords(): HasMany
    {
        return $this->hasMany(AttendanceRecord::class, 'member_id');
    }

    /**
     * Normalize Ethiopian and international phone numbers to canonical format (+251... or clean digits).
     */
    public static function normalizePhone(?string $phone): ?string
    {
        if (empty($phone)) {
            return null;
        }

        $phone = trim($phone);
        $digits = preg_replace('/\D+/', '', $phone);
        if (empty($digits)) {
            return $phone;
        }

        // If it starts with 251 and has 12 digits (e.g. 251911234567 or 251711234567)
        if (str_starts_with($digits, '251') && strlen($digits) === 12) {
            return '+251' . substr($digits, 3);
        }

        // If it starts with 0 and has 10 digits (e.g. 0911234567 or 0711234567)
        if (str_starts_with($digits, '0') && strlen($digits) === 10) {
            return '+251' . substr($digits, 1);
        }

        // If it has 9 digits starting with 9 or 7 (e.g. 911234567 or 711234567)
        if (strlen($digits) === 9 && in_array($digits[0], ['9', '7'])) {
            return '+251' . $digits;
        }

        return str_starts_with($phone, '+') ? '+' . $digits : $digits;
    }

    /**
     * Find an existing user matching the phone number across all Ethiopian format variants.
     */
    public static function findUserByPhone(?string $phone, ?int $excludeUserId = null): ?self
    {
        if (empty($phone)) {
            return null;
        }

        $phone = trim($phone);
        $normalized = self::normalizePhone($phone);
        $digits = preg_replace('/\D+/', '', $phone);
        $last9 = strlen($digits) >= 9 ? substr($digits, -9) : $digits;

        return self::where(function ($q) use ($phone, $normalized, $last9) {
            $q->where('phone', $phone)
              ->orWhere('phone', $normalized)
              ->orWhere('phone', '0' . $last9)
              ->orWhere('phone', '+251' . $last9)
              ->orWhere('phone', '251' . $last9)
              ->orWhere('phone', $last9);
        })
        ->when($excludeUserId, fn($q) => $q->where('id', '!=', $excludeUserId))
        ->first();
    }

    /**
     * Scope query to match a phone number flexibly (handling Ethiopian country code +251, leading 0, spaces, and bare digits).
     */
    public function scopeWherePhoneMatches($query, string $search)
    {
        $search = trim($search);
        $digits = preg_replace('/\D+/', '', $search);

        $candidates = [$search, $digits];
        if (str_starts_with($digits, '251') && strlen($digits) > 3) {
            $candidates[] = substr($digits, 3);
        } elseif (str_starts_with($digits, '0') && strlen($digits) > 1) {
            $candidates[] = substr($digits, 1);
        }

        $variants = [];
        foreach ($candidates as $cand) {
            if (!$cand) continue;
            $variants[] = $cand;
            $clean = preg_replace('/\D+/', '', $cand);
            if (strlen($clean) >= 2) {
                $variants[] = $clean;
                $variants[] = '0' . $clean;
                $variants[] = '+251' . $clean;
                $variants[] = '251' . $clean;
            }
        }

        $variants = array_filter(array_unique($variants));

        return $query->where(function ($q) use ($variants, $digits) {
            foreach ($variants as $v) {
                $q->orWhere('phone', 'like', "%{$v}%");
            }
            if ($digits && strlen($digits) >= 3) {
                $q->orWhereRaw("REPLACE(REPLACE(REPLACE(REPLACE(phone, ' ', ''), '-', ''), '+', ''), '(', '') LIKE ?", ["%{$digits}%"]);
            }
        });
    }
}
