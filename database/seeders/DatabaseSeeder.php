<?php

namespace Database\Seeders;

use App\Models\Category;
use App\Models\Comment;
use App\Models\Like;
use App\Models\Post;
use App\Models\Tag;
use App\Models\User;
// use Illuminate\Database\Console\Seeds\WithoutModelEvents;
use Illuminate\Database\Seeder;

class DatabaseSeeder extends Seeder
{
    /**
     * Seed the application's database.
     */
    public function run(): void
    {
        $testUser = User::factory()->create([
            'name' => 'Test User',
            'email' => 'test@example.com',
        ]);

        $users = User::factory()->count(5)->create()->push($testUser);

        $categories = Category::factory()->count(5)->create();
        $tags = Tag::factory()->count(8)->create();

        $posts = Post::factory()
            ->count(15)
            ->recycle($users)
            ->recycle($categories)
            ->create();

        $posts->each(function (Post $post) use ($tags) {
            $post->tags()->attach($tags->random(rand(0, 3))->pluck('id'));
        });

        foreach ($posts->random(10) as $post) {
            $comments = Comment::factory()
                ->count(rand(1, 5))
                ->recycle($users)
                ->create(['post_id' => $post->id]);

            foreach ($comments->random(min(2, $comments->count())) as $comment) {
                Comment::factory()->recycle($users)->create([
                    'post_id' => $post->id,
                    'parent_id' => $comment->id,
                ]);
            }

            $post->update(['comments_count' => $post->comments()->count()]);
        }

        foreach ($posts->random(8) as $post) {
            foreach ($users->random(rand(1, 5)) as $liker) {
                Like::factory()->create([
                    'user_id' => $liker->id,
                    'likeable_id' => $post->id,
                    'likeable_type' => Post::class,
                ]);
            }

            $post->update(['likes_count' => $post->likes()->count()]);
        }
    }
}
