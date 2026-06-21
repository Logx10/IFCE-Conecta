<?php

namespace Database\Factories;

use App\Models\Category;
use App\Models\Post;
use App\Models\User;
use Illuminate\Database\Eloquent\Factories\Factory;

/**
 * @extends Factory<Post>
 */
class PostFactory extends Factory
{
    /**
     * Define the model's default state.
     *
     * @return array<string, mixed>
     */
    public function definition(): array
    {
        $title = fake()->unique()->sentence(6);

        return [
            'user_id' => User::factory(),
            'category_id' => Category::factory(),
            'title' => $title,
            'slug' => str($title)->slug().'-'.fake()->unique()->numberBetween(1000, 999999),
            'body' => fake()->paragraphs(3, true),
            'status' => 'published',
            'views_count' => 0,
            'likes_count' => 0,
            'comments_count' => 0,
            'is_pinned' => false,
            'last_activity_at' => now(),
        ];
    }
}
