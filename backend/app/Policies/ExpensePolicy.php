<?php

namespace App\Policies;

use App\Models\Expense;
use App\Models\User;
use Illuminate\Auth\Access\HandlesAuthorization;
use Illuminate\Auth\Access\Response;

class ExpensePolicy
{
    use HandlesAuthorization;

    /**
     * Determine whether the user can view any expenses.
     */
    public function viewAny(User $user): bool
    {
        return $user->hasAnyPermission('expenses.view', 'expenses.create', 'expenses.approve', 'expenses.delete');
    }

    /**
     * Determine whether the user can view the expense.
     */
    public function view(User $user, Expense $expense): bool
    {
        return $user->hasAnyPermission('expenses.view', 'expenses.create', 'expenses.approve', 'expenses.delete');
    }

    /**
     * Determine whether the user can record an expense.
     */
    public function create(User $user): Response
    {
        if ($user->hasPermission('expenses.create')) {
            return Response::allow();
        }

        return Response::deny('You do not have permission to submit operational expenses.');
    }

    /**
     * Determine whether the user can update the expense.
     */
    public function update(User $user, Expense $expense): Response
    {
        if ($user->hasPermission('expenses.approve')) {
            return Response::allow();
        }

        if (
            $user->hasPermission('expenses.create')
            && $expense->status === 'pending'
            && (int) $expense->recorded_by === (int) $user->id
        ) {
            return Response::allow();
        }

        return Response::deny('Only the gym owner or staff with direct expense approval permission can edit approved expenses.');
    }

    /**
     * Determine whether the user can approve the expense.
     */
    public function approve(User $user, Expense $expense): Response
    {
        if ($user->hasPermission('expenses.approve')) {
            return Response::allow();
        }

        return Response::deny('Only the gym owner or an administrator with expense approval permission can approve expenses.');
    }

    /**
     * Determine whether the user can delete the expense.
     */
    public function delete(User $user, Expense $expense): Response
    {
        if ($user->hasPermission('expenses.delete')) {
            return Response::allow();
        }

        return Response::deny('You do not have permission to delete expense records.');
    }
}
