<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    /**
     * Run the migrations.
     */
    public function up(): void
    {
        Schema::table('workout_logs', function (Blueprint $table) {
            $table->decimal('body_weight', 6, 2)->nullable()->after('weight_unit');
            $table->decimal('body_height', 6, 2)->nullable()->after('body_weight');
        });

        Schema::table('member_profiles', function (Blueprint $table) {
            $table->decimal('current_weight', 6, 2)->nullable()->after('fitness_goals');
            $table->decimal('current_height', 6, 2)->nullable()->after('current_weight');
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::table('workout_logs', function (Blueprint $table) {
            $table->dropColumn(['body_weight', 'body_height']);
        });

        Schema::table('member_profiles', function (Blueprint $table) {
            $table->dropColumn(['current_weight', 'current_height']);
        });
    }
};
