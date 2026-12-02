<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class WorkoutLog extends Model
{
    use HasFactory;

    protected $fillable = [
        'member_id',
        'workout_assignment_id',
        'trainer_id',
        'recorded_by',
        'exercise_id',
        'logged_date',
        'set_number',
        'reps_completed',
        'weight_used',
        'weight_unit',
        'body_weight',
        'body_height',
        'rpe',
        'notes',
    ];

    protected $appends = ['is_trainer_recorded'];

    protected function casts(): array
    {
        return [
            'logged_date' => 'date:Y-m-d',
            'set_number' => 'integer',
            'reps_completed' => 'integer',
            'weight_used' => 'decimal:2',
            'body_weight' => 'decimal:2',
            'body_height' => 'decimal:2',
            'rpe' => 'decimal:1',
            'trainer_id' => 'integer',
            'recorded_by' => 'integer',
        ];
    }

    public function getIsTrainerRecordedAttribute(): bool
    {
        return ! empty($this->trainer_id);
    }

    public function member(): BelongsTo
    {
        return $this->belongsTo(User::class, 'member_id');
    }

    public function trainer(): BelongsTo
    {
        return $this->belongsTo(User::class, 'trainer_id');
    }

    public function recorder(): BelongsTo
    {
        return $this->belongsTo(User::class, 'recorded_by');
    }

    public function workoutAssignment(): BelongsTo
    {
        return $this->belongsTo(WorkoutAssignment::class);
    }

    public function exercise(): BelongsTo
    {
        return $this->belongsTo(Exercise::class);
    }
}
