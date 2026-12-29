<?php

return [
    'enquiry_email' => env('ENQUIRY_EMAIL'),

    // Source for `php artisan seashellter:import`.
    'import' => [
        'api' => 'https://public-api.wordpress.com/wp/v2/sites/seashellter.wordpress.com',

        // Imported as fiction and published in the Stories section.
        'stories' => [
            'the-floating-realms-of-2222-a-vision-of-protopian-ocean-ecosystems',
            'the-floating-theorem',
            'the-spiral-tide-a-protopian-chronicle',
            '163',
            '160',
            'adrift-on-tomorrows-tide',
            'the-architecture-of-renewal-seashellters-quiet-revolution',
        ],

        // Imported to the Journal and published. Everything else arrives as an unpublished draft.
        'publish' => [
            'building-on-water-one-pod-at-a-time-growing-living-ecosystems-instead-of-dredging-the-seabed',
            'a-place-for-making',
            'about',
        ],

        // Clearer slugs for posts WordPress saved under a number or a generic name.
        'rename' => [
            '163' => 'the-hundred-story-ocean',
            '160' => 'the-genesis-of-floating-harmony',
            'about' => 'about-time',
        ],
    ],
];
