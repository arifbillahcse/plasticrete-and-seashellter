<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('posts', function (Blueprint $table) {
            $table->id();
            $table->string('type', 20);
            $table->string('title');
            $table->string('slug')->unique();
            $table->text('excerpt')->nullable();
            $table->longText('body');
            $table->string('legacy_path')->nullable()->unique();
            $table->timestamp('published_at')->nullable();
            $table->timestamps();
            $table->index(['type', 'published_at']);
        });

        Schema::create('field_entries', function (Blueprint $table) {
            $table->id();
            $table->date('entry_date');
            $table->string('title');
            $table->text('body');
            $table->string('location')->nullable();
            $table->string('status', 20);
            $table->string('photo')->nullable();
            $table->string('photo_alt')->nullable();
            $table->boolean('is_published')->default(false);
            $table->timestamps();
        });

        Schema::create('designs', function (Blueprint $table) {
            $table->id();
            $table->string('title');
            $table->text('caption')->nullable();
            $table->string('image')->nullable();
            $table->string('image_alt')->nullable();
            $table->string('youtube_id', 20)->nullable();
            $table->string('status', 20);
            $table->unsignedInteger('sort')->default(0);
            $table->boolean('is_published')->default(false);
            $table->timestamps();
        });

        Schema::create('enquiries', function (Blueprint $table) {
            $table->id();
            $table->string('name');
            $table->string('email');
            $table->string('organisation')->nullable();
            $table->string('field', 30);
            $table->text('message');
            $table->timestamp('read_at')->nullable();
            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('enquiries');
        Schema::dropIfExists('designs');
        Schema::dropIfExists('field_entries');
        Schema::dropIfExists('posts');
    }
};
