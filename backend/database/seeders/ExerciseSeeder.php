<?php

namespace Database\Seeders;

use App\Models\Exercise;
use Illuminate\Database\Seeder;
use Illuminate\Support\Str;

class ExerciseSeeder extends Seeder
{
    /**
     * Run the database seeds.
     */
    public function run(): void
    {
        $exercises = [
            [
                'name' => 'Barbell Bench Press',
                'category' => 'Barbell',
                'muscle_group' => 'Chest',
                'equipment_needed' => 'Flat Bench',
                'difficulty' => 'intermediate',
                'instructions' => "1. Lie flat on bench with eyes positioned directly under the barbell.\n2. Grip the bar slightly wider than shoulder-width with a secure, thumb-wrapped grip.\n3. Retract scapula, arch upper back slightly, and firmly plant feet flat on the floor.\n4. Unrack bar and lower with control to mid-chest/sternum (2-3 sec eccentric).\n5. Drive feet into the floor and press the bar upwards in a slight natural arc to full lockout.",
            ],
            [
                'name' => 'Incline Dumbbell Press',
                'category' => 'Dumbbell',
                'muscle_group' => 'Chest',
                'equipment_needed' => 'Adjustable Bench',
                'difficulty' => 'intermediate',
                'instructions' => "1. Adjust bench to a 30° to 45° incline.\n2. Kick dumbbells to shoulder level and pinch shoulder blades together against the bench.\n3. Lower dumbbells with elbows tucked at roughly 45° until a comfortable chest stretch is felt.\n4. Press dumbbells upward toward the ceiling, converging slightly at the top without touching.",
            ],
            [
                'name' => 'Barbell Back Squat',
                'category' => 'Barbell',
                'muscle_group' => 'Legs',
                'equipment_needed' => 'Squat Rack',
                'difficulty' => 'advanced',
                'instructions' => "1. Position bar on upper trapezius (high bar) or across rear deltoids (low bar).\n2. Unrack with feet shoulder-width apart, toes flared slightly outward.\n3. Take a deep diaphragmatic breath and brace abdominals firmly 360°.\n4. Hinge at hips and bend knees simultaneously, descending until hip crease passes below knee level.\n5. Drive forcefully upward through mid-foot, keeping chest proud and knees tracking in line with toes.",
            ],
            [
                'name' => 'Romanian Deadlift (RDL)',
                'category' => 'Barbell',
                'muscle_group' => 'Legs',
                'equipment_needed' => 'Olympic Barbell',
                'difficulty' => 'intermediate',
                'instructions' => "1. Hold barbell with an overhand shoulder-width grip, standing tall with soft knees.\n2. Keeping spine in rigid neutral alignment, push hips straight backward.\n3. Slide the barbell down along the thighs and shins until maximum hamstring tension is achieved.\n4. Squeeze glutes and drive hips forward through the floor to return upright.",
            ],
            [
                'name' => 'Conventional Deadlift',
                'category' => 'Barbell',
                'muscle_group' => 'Back',
                'equipment_needed' => 'Olympic Barbell',
                'difficulty' => 'advanced',
                'instructions' => "1. Stand with feet hip-width apart, barbell cutting over mid-foot.\n2. Hinge down and take a double overhand or mixed grip just outside knees.\n3. Pull chest tall, engage lats (imagine squeezing oranges in armpits), and set neutral spine.\n4. Push the floor away through your heels, keeping bar in contact with legs throughout the pull.",
            ],
            [
                'name' => 'Lat Pulldown',
                'category' => 'Cable',
                'muscle_group' => 'Back',
                'equipment_needed' => 'Lat Pulldown Machine',
                'difficulty' => 'beginner',
                'instructions' => "1. Sit facing the machine with thighs firmly secured beneath the roller pads.\n2. Grip wide angled bar with overhand grip.\n3. Lean torso back 10-15 degrees and pull elbows down and back toward your ribcage.\n4. Touch upper chest gently, squeeze lats for 1 second, then control weight up to full stretch.",
            ],
            [
                'name' => 'Seated Cable Row',
                'category' => 'Cable',
                'muscle_group' => 'Back',
                'equipment_needed' => 'Cable Crossover',
                'difficulty' => 'beginner',
                'instructions' => "1. Sit upright on low row station with knees soft and feet on footrests.\n2. Grip double-D handle and establish an upright neutral torso.\n3. Retract shoulder blades and pull handle smoothly toward lower navel.\n4. Avoid excessive swinging; maintain strict core control and release with a smooth eccentric tempo.",
            ],
            [
                'name' => 'Standing Overhead Dumbbell Press',
                'category' => 'Dumbbell',
                'muscle_group' => 'Shoulders',
                'equipment_needed' => 'Dumbbell Set',
                'difficulty' => 'intermediate',
                'instructions' => "1. Stand tall with feet shoulder-width apart, holding dumbbells at ear height.\n2. Squeeze glutes and brace core to prevent hyperextending lower back.\n3. Press dumbbells directly overhead until elbows are fully extended over ears.\n4. Lower dumbbells under control for 2 seconds back to ear height.",
            ],
            [
                'name' => 'Dumbbell Lateral Raise',
                'category' => 'Dumbbell',
                'muscle_group' => 'Shoulders',
                'equipment_needed' => 'Dumbbell Set',
                'difficulty' => 'beginner',
                'instructions' => "1. Stand with dumbbells resting at sides, slight forward lean at hips.\n2. Keeping elbows softly bent, raise arms out to sides leading with the elbows.\n3. Stop when dumbbells reach shoulder height (parallel to floor).\n4. Lower smoothly under control for 2-3 seconds without using momentum.",
            ],
            [
                'name' => 'EZ-Bar Bicep Curl',
                'category' => 'Barbell',
                'muscle_group' => 'Arms',
                'equipment_needed' => 'EZ Bar',
                'difficulty' => 'beginner',
                'instructions' => "1. Grip EZ bar on inner angled grips with palms facing upward.\n2. Pin elbows tight against ribcage and stand tall with athletic posture.\n3. Curl the bar upward toward upper chest, maintaining tension on the biceps.\n4. Squeeze biceps hard at the peak, then lower slowly for 3 seconds to full extension.",
            ],
            [
                'name' => 'Cable Triceps Rope Pushdown',
                'category' => 'Cable',
                'muscle_group' => 'Arms',
                'equipment_needed' => 'Cable Crossover',
                'difficulty' => 'beginner',
                'instructions' => "1. Attach rope to high cable pulley and grip with palms facing each other.\n2. Lock elbows firmly to sides of ribcage and hinge slightly forward.\n3. Push rope down toward hips, spreading ends apart at the bottom to maximize peak triceps contraction.\n4. Slowly allow forearms to return to 90 degrees while keeping upper arms motionless.",
            ],
            [
                'name' => 'Hanging Knee / Leg Raise',
                'category' => 'Bodyweight',
                'muscle_group' => 'Core',
                'equipment_needed' => 'Pull-Up Bar',
                'difficulty' => 'intermediate',
                'instructions' => "1. Hang from pull-up bar with overhand shoulder-width grip.\n2. Engage lats and depress shoulders to avoid hanging loose on ligaments.\n3. Without swinging, curl pelvis forward and lift knees or straight legs up toward chest.\n4. Pause for a count at peak contraction, then lower legs with complete abdominal control.",
            ],
        ];

        foreach ($exercises as $data) {
            $slug = Str::slug($data['name']);
            Exercise::firstOrCreate(
                ['slug' => $slug],
                array_merge($data, [
                    'slug' => $slug,
                    'is_active' => true,
                ])
            );
        }
    }
}
