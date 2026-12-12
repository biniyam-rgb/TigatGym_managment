<?php

namespace App\Policies;

use App\Models\User;
use Illuminate\Auth\Access\HandlesAuthorization;
use Illuminate\Auth\Access\Response;

class UserPolicy
{
    use HandlesAuthorization;

    /**
     * Determine whether the user can view any users list.
     */
    public function viewAny(User $user): bool
    {
        // Users with user/permission access can list accounts; receptionists with members.view can query members/trainers.
        return $user->hasAnyPermission('users.view', 'users.manage', 'users.permissions')
            || ($user->isReceptionist() && $user->hasPermission('members.view'));
    }

    /**
     * Determine whether the user can view a specific user's details.
     */
    public function view(User $user, User $target): bool
    {
        if ($user->id === $target->id) {
            return true;
        }

        if ($user->hasPermission('users.view')) {
            return true;
        }

        // Receptionists can view members and trainers
        if ($user->hasRole('receptionist') && $user->hasPermission('members.view') && $target->hasAnyRole('member', 'trainer')) {
            return true;
        }

        // Trainers can view members assigned to them
        if ($user->hasRole('trainer') && $user->hasPermission('members.view') && $target->hasRole('member')) {
            $isAssigned = \App\Models\TrainerAssignment::where('trainer_id', $user->id)
                ->where('member_id', $target->id)
                ->where('status', 'active')
                ->exists();

            return $isAssigned;
        }

        return false;
    }

    /**
     * Determine whether the user can create accounts.
     */
    public function create(User $user, string $targetRole = 'member'): Response
    {
        if ($user->isOwner()) {
            return Response::allow();
        }

        if ($targetRole === 'owner') {
            return Response::deny($user->isAdmin() ? 'Admins cannot create owner accounts.' : 'Only gym owners can create owner accounts.');
        }

        if ($targetRole === 'admin') {
            return Response::deny('Only gym owners can create administrator accounts.');
        }

        if ($targetRole === 'member') {
            if ($user->hasAnyPermission('members.create', 'users.manage')) {
                return Response::allow();
            }

            return Response::deny('You do not have permission to register member accounts.');
        }

        if ($targetRole === 'trainer' && $user->hasAnyPermission('users.manage', 'trainers.manage')) {
            return Response::allow();
        }

        if ($user->hasPermission('users.manage')) {
            return Response::allow();
        }

        if ($user->isReceptionist()) {
            return Response::deny('Receptionists can only register member accounts.');
        }

        return Response::deny('You do not have permission to create user accounts.');
    }

    /**
     * Determine whether the user can update the target user.
     */
    public function update(User $user, User $target): Response
    {
        if ($user->isOwner()) {
            return Response::allow();
        }

        if ($target->isOwner()) {
            return Response::deny('Only gym owners can update owner accounts.');
        }

        if ($user->id === $target->id) {
            return Response::allow();
        }

        if ($target->isAdmin()) {
            return Response::deny('Only gym owners can update administrator accounts.');
        }

        if ($target->hasRole('member') && $user->hasPermission('members.edit')) {
            return Response::allow();
        }

        if ($target->hasRole('trainer') && $user->hasPermission('trainers.manage')) {
            return Response::allow();
        }

        if ($user->hasPermission('users.manage')) {
            return Response::allow();
        }

        return Response::deny('You do not have permission to update this user.');
    }

    /**
     * Determine whether the user can change account status (active/inactive/suspended).
     */
    public function changeStatus(User $user, User $target, string $newStatus): Response
    {
        if ($user->id === $target->id && $newStatus !== 'active') {
            return Response::deny('You cannot deactivate or suspend your own account.');
        }

        if ($target->isOwner()) {
            if (! $user->isOwner()) {
                return Response::deny('Only gym owners can modify owner account status.');
            }

            if ($newStatus !== 'active') {
                $activeOwnersCount = User::role('owner')->where('status', 'active')->count();
                if ($activeOwnersCount <= 1) {
                    return Response::deny('Cannot disable the last active owner account.');
                }
            }
        }

        if ($user->isOwner()) {
            return Response::allow();
        }

        if ($target->isAdmin()) {
            return Response::deny('Only gym owners can modify administrator account status.');
        }

        if ($target->hasRole('member') && $user->hasPermission('members.manage_status')) {
            return Response::allow();
        }

        if ($target->hasRole('trainer') && $user->hasPermission('trainers.manage')) {
            return Response::allow();
        }

        if ($user->hasPermission('users.manage')) {
            return Response::allow();
        }

        return Response::deny('You do not have permission to modify account status.');
    }

    /**
     * Determine whether the user can delete the target user.
     */
    public function delete(User $user, User $target): Response
    {
        if ($target->isOwner()) {
            if (! $user->isOwner()) {
                return Response::deny('Only gym owners can delete owner accounts.');
            }

            $activeOwnersCount = User::role('owner')->where('status', 'active')->count();
            if ($activeOwnersCount <= 1) {
                return Response::deny('Cannot delete the last active owner account.');
            }
        }

        if ($user->id === $target->id) {
            return Response::deny('You cannot delete your own account.');
        }

        if ($user->isOwner()) {
            return Response::allow();
        }

        if ($target->isAdmin()) {
            return Response::deny('Only gym owners can delete administrator accounts.');
        }

        if ($target->hasRole('member') && $user->hasPermission('members.manage_status')) {
            return Response::allow();
        }

        if ($user->hasPermission('users.manage')) {
            return Response::allow();
        }

        return Response::deny('You do not have permission to delete this user.');
    }

    /**
     * Determine whether the user can assign a role to target.
     */
    public function assignRole(User $user, User $target, string $roleName): Response
    {
        if (! $user->isOwner() && ! ($user->isAdmin() && $user->hasPermission('users.manage'))) {
            return Response::deny('You do not have permission to assign roles.');
        }

        if ($roleName === 'owner' && ! $user->isOwner()) {
            return Response::deny('Only gym owners can grant the owner role.');
        }

        if ($roleName === 'admin' && ! $user->isOwner()) {
            return Response::deny('Only gym owners can grant administrator privileges.');
        }

        if ($target->isOwner() && ! $user->isOwner()) {
            return Response::deny('Only gym owners can modify roles of an owner.');
        }

        return Response::allow();
    }

    /**
     * Determine whether the user can remove a role from target.
     */
    public function removeRole(User $user, User $target, string $roleName): Response
    {
        if (! $user->isOwner() && ! ($user->isAdmin() && $user->hasPermission('users.manage'))) {
            return Response::deny('You do not have permission to manage roles.');
        }

        if ($target->isOwner() && ! $user->isOwner()) {
            return Response::deny('Only gym owners can remove roles from an owner.');
        }

        if ($roleName === 'admin' && ! $user->isOwner()) {
            return Response::deny('Only gym owners can revoke administrator privileges.');
        }

        if ($roleName === 'owner') {
            if (! $user->isOwner()) {
                return Response::deny('Only gym owners can revoke the owner role.');
            }

            $activeOwnersCount = User::role('owner')->where('status', 'active')->count();
            if ($activeOwnersCount <= 1) {
                return Response::deny('Cannot revoke the owner role from the last active owner account.');
            }
        }

        return Response::allow();
    }

    /**
     * Determine whether an Owner or Admin can configure granular permissions for a user or target role.
     */
    public function managePermissions(User $user, ?User $target = null, ?string $targetRole = null): Response
    {
        if ($user->isOwner()) {
            return Response::allow();
        }

        if ($target !== null) {
            if ($user->id === $target->id) {
                return Response::deny('You cannot modify your own permissions.');
            }

            if ($target->isOwner() || $target->isAdmin()) {
                return Response::deny('Only gym owners can configure owner or administrator permissions.');
            }
        }

        if ($targetRole !== null && in_array(strtolower($targetRole), ['owner', 'admin'], true)) {
            return Response::deny('Only gym owners can configure owner or administrator permissions.');
        }

        if ($user->isAdmin() && $user->hasPermission('users.permissions')) {
            return Response::allow();
        }

        return Response::deny('You do not have permission to configure staff permissions.');
    }

    /**
     * Determine whether an Owner or Admin can directly reset a user's password.
     */
    public function resetPassword(User $user, User $target): Response
    {
        if ($user->isOwner()) {
            return Response::allow();
        }

        if ($target->isOwner()) {
            return Response::deny('Only gym owners can reset an owner password.');
        }

        if ($target->isAdmin()) {
            return Response::deny('Only gym owners can reset an administrator password.');
        }

        if ($user->hasPermission('users.manage')) {
            return Response::allow();
        }

        return Response::deny('You do not have permission to reset another account password.');
    }
}
