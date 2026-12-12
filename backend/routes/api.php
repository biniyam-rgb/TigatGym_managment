<?php

use App\Http\Controllers\Api\AttendanceController;
use App\Http\Controllers\Api\AuditLogController;
use App\Http\Controllers\Api\AuthController;
use App\Http\Controllers\Api\EquipmentController;
use App\Http\Controllers\Api\ExpenseController;
use App\Http\Controllers\Api\FitnessClassController;
use App\Http\Controllers\Api\MemberController;
use App\Http\Controllers\Api\MembershipDocumentDeliveryController;
use App\Http\Controllers\Api\MembershipPlanController;
use App\Http\Controllers\Api\PaymentController;
use App\Http\Controllers\Api\PublicLandingController;
use App\Http\Controllers\Api\ReceptionDashboardController;
use App\Http\Controllers\Api\RoleController;
use App\Http\Controllers\Api\SubscriptionController;
use App\Http\Controllers\Api\TrainerController;
use App\Http\Controllers\Api\UserController;
use App\Http\Controllers\Api\WorkoutController;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Route;

/*
|--------------------------------------------------------------------------
| Public API Routes
|--------------------------------------------------------------------------
*/

Route::get('/status', function () {
    return response()->json([
        'system' => 'GymCore API',
        'brand' => 'TIGAT GYM',
        'version' => '1.0.0',
        'database' => DB::connection()->getPdo() ? 'connected' : 'disconnected',
        'timestamp' => now()->toIso8601String(),
    ]);
});

// Public Landing Page Showcase Data (Read-only, non-sensitive public data only)
Route::get('/public/landing', [PublicLandingController::class, 'index'])->middleware('throttle:120,1');

// Authentication Lifecycle Routes (Rate-limited)
Route::prefix('auth')->group(function () {
    Route::post('/login', [AuthController::class, 'login'])->middleware('throttle:login');
    Route::post('/forgot-password', [AuthController::class, 'forgotPassword'])->middleware('throttle:password-reset');
    Route::post('/reset-password', [AuthController::class, 'resetPassword'])->middleware('throttle:password-reset');
});

// Chapa Webhook & Callback Routes (Public, invoked by Chapa payment gateway)
Route::post('/payments/chapa/webhook', [PaymentController::class, 'handleWebhook']);
Route::match(['get', 'post'], '/payments/chapa/callback', [PaymentController::class, 'handleCallback']);

/*
|--------------------------------------------------------------------------
| Protected API Routes (Requires Authenticated Sanctum Token & Active Status)
|--------------------------------------------------------------------------
*/

Route::middleware(['auth:sanctum', 'active'])->group(function () {
    // Current user & authentication management
    Route::get('/user', [AuthController::class, 'me']);
    Route::match(['post', 'put'], '/user/profile', [AuthController::class, 'updateProfile']);
    Route::prefix('auth')->group(function () {
        Route::get('/me', [AuthController::class, 'me']);
        Route::match(['post', 'put'], '/profile', [AuthController::class, 'updateProfile']);
        Route::post('/logout', [AuthController::class, 'logout']);
        Route::post('/change-password', [AuthController::class, 'changePassword']);
    });

    // Receptionist Overview Dashboard
    Route::get('/reception/dashboard', [ReceptionDashboardController::class, 'index'])->middleware('role:owner,admin,receptionist');

    // Module A: Member Management & Profiles
    Route::get('/members/check-contact', [MemberController::class, 'checkContact']);
    Route::apiResource('members', MemberController::class);
    Route::post('/members/{member}/regenerate-qr', [MemberController::class, 'regenerateQr']);
    Route::post('/members/{member}/send-card-email', [MemberController::class, 'sendCardEmail']);
    Route::post('/members/{member}/send-absence-reminder', [MemberController::class, 'sendAbsenceReminder']);

    // Module C: Membership Plans & Subscriptions
    Route::apiResource('membership-plans', MembershipPlanController::class);
    Route::apiResource('subscriptions', SubscriptionController::class);
    Route::post('/subscriptions/{subscription}/renew', [SubscriptionController::class, 'renew']);
    Route::post('/subscriptions/{subscription}/freeze', [SubscriptionController::class, 'freeze']);
    Route::post('/subscriptions/{subscription}/unfreeze', [SubscriptionController::class, 'unfreeze']);
    Route::post('/subscriptions/{subscription}/cancel', [SubscriptionController::class, 'cancel']);

    // Module D: Payments & Financial Ledger
    Route::get('/payments/summary', [PaymentController::class, 'summary']);
    Route::get('/payments/monthly-summary', [PaymentController::class, 'monthlySummary'])->middleware('role:owner,admin');
    Route::post('/payments/chapa/initialize', [PaymentController::class, 'initializeChapa']);
    Route::match(['get', 'post'], '/payments/chapa/verify/{reference?}', [PaymentController::class, 'verifyChapa']);
    Route::apiResource('payments', PaymentController::class)->except(['update', 'destroy']);
    Route::post('/payments/{payment}/refund', [PaymentController::class, 'refund']);
    Route::post('/payments/{payment}/send-receipt-email', [PaymentController::class, 'sendReceiptEmail']);

    // Automated Membership Documents (Card & Receipt PDFs)
    Route::get('/document-deliveries', [MembershipDocumentDeliveryController::class, 'index']);
    Route::get('/document-deliveries/{delivery}', [MembershipDocumentDeliveryController::class, 'show']);
    Route::post('/document-deliveries/{delivery}/resend', [MembershipDocumentDeliveryController::class, 'resend']);
    Route::get('/document-deliveries/{delivery}/download/card', [MembershipDocumentDeliveryController::class, 'downloadCard']);
    Route::get('/document-deliveries/{delivery}/download/receipt', [MembershipDocumentDeliveryController::class, 'downloadReceipt']);

    // Operating Expenses
    Route::get('/expenses/summary', [ExpenseController::class, 'summary']);
    Route::apiResource('expenses', ExpenseController::class);
    Route::post('/expenses/{expense}/approve', [ExpenseController::class, 'approve']);

    // Module E: Attendance & QR Check-in
    Route::get('/attendance/summary', [AttendanceController::class, 'summary']);
    Route::get('/attendance/lookup', [AttendanceController::class, 'lookup']);
    Route::post('/attendance/check-in', [AttendanceController::class, 'checkIn']);
    Route::post('/attendance/check-out', [AttendanceController::class, 'checkOut']);
    Route::apiResource('attendance', AttendanceController::class)->except(['store', 'destroy']);

    // Module B: Trainer Management & PT Sessions
    Route::get('/trainers/my-dashboard', [TrainerController::class, 'myDashboard']);
    Route::get('/trainers', [TrainerController::class, 'index']);
    Route::post('/trainers', [TrainerController::class, 'store']);
    Route::get('/trainers/sessions', [TrainerController::class, 'sessions']);
    Route::post('/trainers/sessions', [TrainerController::class, 'storeSession']);
    Route::patch('/trainers/sessions/{trainingSession}/status', [TrainerController::class, 'updateSessionStatus'])->whereNumber('trainingSession');
    Route::delete('/trainers/sessions/{trainingSession}', [TrainerController::class, 'cancelSession'])->whereNumber('trainingSession');
    Route::post('/trainers/assign', [TrainerController::class, 'assign']);
    Route::post('/trainers/change', [TrainerController::class, 'changeTrainer']);
    Route::post('/trainers/assign-with-payment', [TrainerController::class, 'assignWithPayment']);
    Route::get('/trainers/{trainer}/members', [TrainerController::class, 'assignedMembers'])->whereNumber('trainer');
    Route::get('/trainers/{trainer}', [TrainerController::class, 'show'])->whereNumber('trainer');
    Route::put('/trainers/{trainer}', [TrainerController::class, 'update'])->whereNumber('trainer');
    Route::delete('/trainers/{trainer}', [TrainerController::class, 'destroy'])->whereNumber('trainer');
    Route::post('/trainers/{trainer}/toggle-status', [TrainerController::class, 'toggleStatus'])->whereNumber('trainer');

    // Module G: Fitness Classes & Bookings
    Route::get('/classes/stats', [FitnessClassController::class, 'stats']);
    Route::get('/classes', [FitnessClassController::class, 'index']);
    Route::post('/classes', [FitnessClassController::class, 'store']);
    Route::get('/classes/{fitnessClass}', [FitnessClassController::class, 'show']);
    Route::put('/classes/{fitnessClass}', [FitnessClassController::class, 'update']);
    Route::delete('/classes/{fitnessClass}', [FitnessClassController::class, 'destroy']);
    Route::get('/classes/{fitnessClass}/roster', [FitnessClassController::class, 'roster']);
    Route::patch('/classes/{fitnessClass}/bookings/{classBooking}/approve', [FitnessClassController::class, 'approveBooking']);
    Route::patch('/classes/{fitnessClass}/bookings/{classBooking}/approve-cancellation', [FitnessClassController::class, 'approveCancellation']);
    Route::patch('/classes/{fitnessClass}/bookings/{classBooking}/reject-cancellation', [FitnessClassController::class, 'rejectCancellation']);
    Route::match(['patch', 'post'], '/classes/{fitnessClass}/bookings/{classBooking}/check-in', [FitnessClassController::class, 'checkInBooking']);
    Route::delete('/classes/{fitnessClass}/bookings/{classBooking}', [FitnessClassController::class, 'removeBooking']);
    Route::post('/classes/{fitnessClass}/book', [FitnessClassController::class, 'book']);
    Route::post('/classes/{fitnessClass}/cancel-booking', [FitnessClassController::class, 'cancelBooking']);

    // Module F: Workouts & Exercise Directory
    Route::get('/exercises', [WorkoutController::class, 'exercises']);
    Route::post('/exercises', [WorkoutController::class, 'storeExercise']);
    Route::delete('/exercises/{exercise}', [WorkoutController::class, 'destroyExercise'])->whereNumber('exercise');
    Route::get('/workouts/plans', [WorkoutController::class, 'plans']);
    Route::post('/workouts/plans', [WorkoutController::class, 'storePlan']);
    Route::get('/workouts/plans/{plan}', [WorkoutController::class, 'showPlan'])->whereNumber('plan');
    Route::put('/workouts/plans/{plan}', [WorkoutController::class, 'updatePlan'])->whereNumber('plan');
    Route::delete('/workouts/plans/{plan}', [WorkoutController::class, 'destroyPlan'])->whereNumber('plan');
    Route::get('/workouts/assignments', [WorkoutController::class, 'assignments']);
    Route::post('/workouts/assignments', [WorkoutController::class, 'storeAssignment']);
    Route::patch('/workouts/assignments/{assignment}/complete', [WorkoutController::class, 'completeAssignment'])->whereNumber('assignment');
    Route::post('/workouts/logs', [WorkoutController::class, 'logSet']);
    Route::get('/workouts/logs', [WorkoutController::class, 'logs']);

    // Module H: Equipment & Maintenance Inventory
    Route::apiResource('equipment', EquipmentController::class);

    // Roles directory
    Route::get('/roles', [RoleController::class, 'index'])->middleware('role:owner,admin,receptionist');

    // User & Identity Management
    Route::apiResource('users', UserController::class);
    Route::post('/users/{user}/roles', [UserController::class, 'assignRole']);
    Route::delete('/users/{user}/roles/{role}', [UserController::class, 'removeRole']);
    Route::post('/users/{user}/reset-password', [UserController::class, 'resetUserPassword']);
    Route::put('/users/{user}/permissions', [UserController::class, 'updatePermissions']);

    // Audit Logging (Authorized via AuditLogPolicy: Owner or explicit audit.view permission)
    Route::get('/audit-logs', [AuditLogController::class, 'index']);
});
