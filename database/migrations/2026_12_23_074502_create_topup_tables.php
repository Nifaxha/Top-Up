<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        if (! Schema::hasColumn('users', 'is_admin')) {
            Schema::table('users', function (Blueprint $table): void {
                $table->boolean('is_admin')->default(false)->after('password');
            });
        }

        Schema::create('games', function (Blueprint $table): void {
            $table->id();
            $table->string('slug')->unique();
            $table->string('name');
            $table->string('publisher');
            $table->string('category')->default('game');
            $table->string('image_url')->nullable();
            $table->boolean('server_required')->default(false);
            $table->json('server_options')->nullable();
            $table->boolean('is_popular')->default(false);
            $table->boolean('is_active')->default(true);
            $table->timestamps();
        });

        Schema::create('products', function (Blueprint $table): void {
            $table->id();
            $table->foreignId('game_id')->constrained()->cascadeOnDelete();
            $table->string('sku_code')->unique();
            $table->string('name');
            $table->unsignedBigInteger('cost_price');
            $table->unsignedBigInteger('selling_price');
            $table->boolean('is_active')->default(true);
            $table->timestamps();
        });

        Schema::create('promos', function (Blueprint $table): void {
            $table->id();
            $table->string('code')->unique();
            $table->string('discount_type'); // percent | fixed
            $table->unsignedInteger('discount_value');
            $table->unsignedInteger('max_discount')->nullable();
            $table->unsignedInteger('min_purchase')->default(0);
            $table->unsignedInteger('quota')->default(0);
            $table->unsignedInteger('used_count')->default(0);
            $table->boolean('is_active')->default(true);
            $table->timestamps();
        });

        Schema::create('orders', function (Blueprint $table): void {
            $table->id();
            $table->string('invoice_number')->unique();
            $table->foreignId('game_id')->constrained()->restrictOnDelete();
            $table->foreignId('product_id')->constrained()->restrictOnDelete();
            $table->foreignId('promo_id')->nullable()->constrained()->nullOnDelete();
            $table->string('game_user_id');
            $table->string('game_server_id')->nullable();
            $table->string('game_nickname')->nullable();
            $table->string('whatsapp_number');
            $table->string('payment_method');
            $table->unsignedBigInteger('product_price');
            $table->unsignedBigInteger('payment_fee')->default(0);
            $table->unsignedBigInteger('discount_amount')->default(0);
            $table->unsignedBigInteger('total_amount');
            $table->string('payment_status')->default('pending'); // pending | paid | expired | failed
            $table->string('fulfillment_status')->default('waiting'); // waiting | processing | success | failed
            $table->string('payment_reference')->nullable();
            $table->text('payment_url')->nullable();
            $table->string('supplier_ref_id')->nullable();
            $table->string('supplier_sn')->nullable();
            $table->text('supplier_message')->nullable();
            $table->timestamp('paid_at')->nullable();
            $table->timestamps();

            $table->index(['payment_status', 'fulfillment_status']);
        });

        Schema::create('testimonials', function (Blueprint $table): void {
            $table->id();
            $table->foreignId('order_id')->nullable()->constrained()->nullOnDelete();
            $table->string('display_name');
            $table->text('comment');
            $table->unsignedTinyInteger('rating')->default(5);
            $table->boolean('is_published')->default(false);
            $table->timestamps();
        });

        Schema::create('webhook_logs', function (Blueprint $table): void {
            $table->id();
            $table->string('provider'); // midtrans | digiflazz
            $table->string('event_type')->nullable();
            $table->string('invoice_number')->nullable();
            $table->boolean('signature_valid')->default(false);
            $table->json('payload')->nullable();
            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('webhook_logs');
        Schema::dropIfExists('testimonials');
        Schema::dropIfExists('orders');
        Schema::dropIfExists('promos');
        Schema::dropIfExists('products');
        Schema::dropIfExists('games');

        if (Schema::hasColumn('users', 'is_admin')) {
            Schema::table('users', function (Blueprint $table): void {
                $table->dropColumn('is_admin');
            });
        }
    }
};