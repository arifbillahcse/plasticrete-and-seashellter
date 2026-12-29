<?php

namespace Tests\Feature;

use App\Enums\PostType;
use App\Mail\EnquiryReceived;
use App\Models\Design;
use App\Models\Enquiry;
use App\Models\FieldEntry;
use App\Models\Post;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Http;
use Illuminate\Support\Facades\Mail;
use PHPUnit\Framework\Attributes\DataProvider;
use RuntimeException;
use Tests\TestCase;

class SiteTest extends TestCase
{
    use RefreshDatabase;

    protected function setUp(): void
    {
        parent::setUp();
        $this->withoutVite();
    }

    public static function pages(): array
    {
        return array_map(fn ($p) => [$p], ['/', '/how-it-works', '/field-tests', '/designs', '/applications', '/journal', '/stories', '/collaborate', '/sitemap.xml']);
    }

    #[DataProvider('pages')]
    public function test_page_loads_empty_and_seeded(string $path): void
    {
        $this->get($path)->assertOk();
        $this->seed();
        $this->get($path)->assertOk();
    }

    public function test_drafts_and_future_posts_are_hidden(): void
    {
        $this->post_(['slug' => 'draft', 'published_at' => null]);
        $this->post_(['slug' => 'future', 'published_at' => now()->addDay()]);
        $this->get('/journal/draft')->assertNotFound();
        $this->get('/journal/future')->assertNotFound();
        $this->get('/journal')->assertDontSee('A title');
    }

    public function test_fiction_is_kept_out_of_the_journal_and_marked(): void
    {
        $this->post_(['type' => PostType::Story, 'slug' => 'tale']);
        $this->get('/journal')->assertDontSee('A title');
        $this->get('/journal/tale')->assertNotFound();
        $this->get('/stories/tale')->assertOk()->assertSee('This is fiction');
    }

    public function test_post_body_is_sanitised(): void
    {
        $this->post_(['body' => '<p onclick="x()">Hi</p><script>alert(1)</script>']);
        $this->get('/journal/a-title')->assertSee('Hi')->assertDontSee('alert(1)', false)->assertDontSee('onclick', false);
    }

    public function test_old_wordpress_address_redirects(): void
    {
        $this->post_(['legacy_path' => '2026/12/12/old']);
        $this->get('/2026/12/12/old/')->assertStatus(301)->assertRedirect('/journal/a-title');
        $this->get('/nothing-here')->assertNotFound();
    }

    public function test_enquiry_is_saved_and_emailed(): void
    {
        Mail::fake();
        config(['seashellter.enquiry_email' => 'owner@example.com']);
        $this->post('/collaborate', $this->enquiry())->assertRedirect('/collaborate')->assertSessionHas('sent');
        $this->assertDatabaseCount('enquiries', 1);
        Mail::assertSent(EnquiryReceived::class, fn ($m) => $m->hasTo('owner@example.com') && $m->hasReplyTo('ana@example.com'));
    }

    public function test_enquiry_survives_a_mail_failure(): void
    {
        config(['seashellter.enquiry_email' => 'owner@example.com']);
        Mail::shouldReceive('to')->andThrow(new RuntimeException('SMTP down'));
        $this->post('/collaborate', $this->enquiry())->assertSessionHas('sent');
        $this->assertDatabaseCount('enquiries', 1);
    }

    public function test_invalid_and_spam_enquiries_are_not_saved(): void
    {
        $this->post('/collaborate', [])->assertSessionHasErrors(['name', 'email', 'field', 'message']);
        $this->post('/collaborate', $this->enquiry(['field' => 'nope']))->assertSessionHasErrors('field');
        $this->post('/collaborate', $this->enquiry(['website' => 'http://spam']))->assertSessionHas('sent');
        $this->assertDatabaseCount('enquiries', 0);
    }

    public function test_enquiries_are_rate_limited(): void
    {
        foreach (range(1, 5) as $_) {
            $this->post('/collaborate', $this->enquiry())->assertRedirect();
        }
        $this->post('/collaborate', $this->enquiry())->assertTooManyRequests();
    }

    public function test_import_sorts_posts_and_keeps_edits(): void
    {
        $item = fn ($slug, $body = '<p>Body</p>') => ['slug' => $slug, 'link' => "https://seashellter.wordpress.com/2025/01/01/{$slug}/", 'date_gmt' => '2025-01-01T00:00:00', 'title' => ['rendered' => "The&nbsp;{$slug}"], 'content' => ['rendered' => $body]];
        Http::fake([
            '*/posts*' => Http::response([$item('the-floating-theorem', '![Aerial](https://x.test/unclosed Maya runs</p><p>on</p>'), $item('a-place-for-making'), $item('technical-dive')]),
            '*/pages*' => Http::response([]),
        ]);

        $this->artisan('seashellter:import')->assertSuccessful();
        $story = Post::firstWhere('slug', 'the-floating-theorem');
        $this->assertSame(PostType::Story, $story->type);
        $this->assertStringContainsString('Maya runs', $story->body);
        $this->assertNotNull(Post::firstWhere('slug', 'a-place-for-making')->published_at);
        $this->assertNull(Post::firstWhere('slug', 'technical-dive')->published_at);

        $story->update(['title' => 'Edited']);
        $this->artisan('seashellter:import')->assertSuccessful();
        $this->assertSame('Edited', $story->fresh()->title);
        $this->assertDatabaseCount('posts', 3);
    }

    public function test_admin_requires_login_and_its_screens_load(): void
    {
        $this->get('/admin/posts')->assertRedirect('/admin/login');
        $this->seed();
        $post = $this->post_();
        Enquiry::create($this->enquiry());
        $this->actingAs(User::factory()->create());
        foreach (['/admin', '/admin/posts', '/admin/posts/create', "/admin/posts/{$post->id}/edit", '/admin/designs', '/admin/designs/create', '/admin/designs/'.Design::first()->id.'/edit', '/admin/field-entries', '/admin/field-entries/create', '/admin/field-entries/'.FieldEntry::first()->id.'/edit', '/admin/enquiries'] as $path) {
            $this->get($path)->assertOk();
        }
    }

    private function post_(array $with = []): Post
    {
        return Post::create($with + ['type' => PostType::Journal, 'title' => 'A title', 'slug' => 'a-title', 'body' => '<p>Text</p>', 'published_at' => now()->subDay()]);
    }

    private function enquiry(array $with = []): array
    {
        return $with + ['name' => 'Ana', 'email' => 'ana@example.com', 'field' => 'ecology', 'message' => 'I study oyster settlement on rough surfaces.'];
    }
}
