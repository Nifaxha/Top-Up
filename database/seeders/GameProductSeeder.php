<?php

namespace Database\Seeders;

use App\Models\Game;
use App\Models\Product;
use App\Models\Promo;
use App\Models\User;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\Hash;

class GameProductSeeder extends Seeder
{
    public function run(): void
    {
        User::firstOrCreate(
            ['email' => 'admin@namatoko.id'],
            [
                'name' => 'Admin HarisPoP',
                'password' => Hash::make('sandbox123'), // Ganti sebelum production!
                'role' => 'admin',
                'is_admin' => true,
                'is_active' => true,
            ]
        );

        $catalog = [
            [
                'slug' => 'mobile-legends',
                'name' => 'Mobile Legends',
                'publisher' => 'Moonton',
                'category' => 'game',
                'server_required' => true,
                'is_popular' => true,
                'items' => [
                    ['sku_code' => 'ML86', 'name' => '86 Diamonds', 'cost' => 19500, 'sell' => 21000],
                    ['sku_code' => 'ML172', 'name' => '172 Diamonds', 'cost' => 38500, 'sell' => 41500],
                    ['sku_code' => 'MLWDP', 'name' => 'Weekly Diamond Pass', 'cost' => 26000, 'sell' => 28500],
                ],
            ],
            [
                'slug' => 'free-fire',
                'name' => 'Free Fire',
                'publisher' => 'Garena',
                'category' => 'game',
                'server_required' => false,
                'is_popular' => true,
                'items' => [
                    ['sku_code' => 'FF70', 'name' => '70 Diamonds', 'cost' => 9200, 'sell' => 10500],
                    ['sku_code' => 'FF140', 'name' => '140 Diamonds', 'cost' => 18500, 'sell' => 20500],
                ],
            ],
            [
                'slug' => 'pubg-mobile',
                'name' => 'PUBG Mobile',
                'publisher' => 'Tencent Games',
                'category' => 'game',
                'server_required' => false,
                'is_popular' => true,
                'items' => [
                    ['sku_code' => 'PUBG60', 'name' => '60 UC', 'cost' => 13500, 'sell' => 15000],
                    ['sku_code' => 'PUBG325', 'name' => '325 UC', 'cost' => 68000, 'sell' => 73000],
                ],
            ],
            [
                'slug' => 'genshin-impact',
                'name' => 'Genshin Impact',
                'publisher' => 'HoYoverse',
                'category' => 'game',
                'server_required' => true,
                'server_options' => [
                    'os_asia' => 'Asia',
                    'os_usa' => 'America',
                    'os_euro' => 'Europe',
                    'os_cht' => 'TW/HK/MO',
                ],
                'is_popular' => true,
                'items' => [
                    ['sku_code' => 'GI60', 'name' => '60 Genesis Crystals', 'cost' => 14500, 'sell' => 16000],
                    ['sku_code' => 'GIWELKIN', 'name' => 'Blessing of the Welkin Moon', 'cost' => 68000, 'sell' => 74000],
                ],
            ],
            [
                'slug' => 'valorant',
                'name' => 'Valorant',
                'publisher' => 'Riot Games',
                'category' => 'game',
                'server_required' => false,
                'is_popular' => true,
                'items' => [
                    ['sku_code' => 'VAL475', 'name' => '475 VP', 'cost' => 52000, 'sell' => 56000],
                    ['sku_code' => 'VAL1000', 'name' => '1000 VP', 'cost' => 104000, 'sell' => 111000],
                ],
            ],
            [
                'slug' => 'voucher-steam',
                'name' => 'Voucher Steam Wallet',
                'publisher' => 'Valve',
                'category' => 'voucher',
                'server_required' => false,
                'is_popular' => false,
                'items' => [
                    ['sku_code' => 'STEAM12K', 'name' => 'Steam Wallet IDR 12.000', 'cost' => 12200, 'sell' => 13500],
                    ['sku_code' => 'STEAM60K', 'name' => 'Steam Wallet IDR 60.000', 'cost' => 60500, 'sell' => 64000],
                ],
            ],
        ];

        foreach ($catalog as $entry) {
            $items = $entry['items'];
            unset($entry['items']);

            $game = Game::updateOrCreate(['slug' => $entry['slug']], $entry);

            foreach ($items as $item) {
                Product::updateOrCreate(
                    ['sku_code' => $item['sku_code']],
                    [
                        'game_id' => $game->id,
                        'name' => $item['name'],
                        'cost_price' => $item['cost'],
                        'selling_price' => $item['sell'],
                        'is_active' => true,
                    ]
                );
            }
        }

        Promo::updateOrCreate(
            ['code' => 'GGWP10'],
            [
                'discount_type' => 'percent',
                'discount_value' => 10,
                'max_discount' => 10000,
                'min_purchase' => 15000,
                'quota' => 500,
                'is_active' => true,
            ]
        );
    }
}