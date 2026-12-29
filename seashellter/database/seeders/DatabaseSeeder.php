<?php

namespace Database\Seeders;

use App\Enums\EvidenceStatus;
use App\Models\Design;
use App\Models\FieldEntry;
use Illuminate\Database\Seeder;

/** Starting content, taken from Pete's published posts. Safe to run again: it never overwrites edits. */
class DatabaseSeeder extends Seeder
{
    public function run(): void
    {
        FieldEntry::firstOrCreate(['title' => 'Marine immersion trial under way'], [
            'entry_date' => '2026-12-12',
            'location' => 'Accabonac Harbor, New York',
            'body' => 'A football-sized Plasticrete test pod is in the water for a one-year marine immersion trial. It is a first, small-scale look at how the sand-encrusted surface behaves in the sea.',
            'status' => EvidenceStatus::InTesting,
            'is_published' => true,
        ]);

        $designs = [
            ['Planted dome', 'planted-dome', 'Hexagonal pods stacked into a dome rising from open water, with planting in the gaps between them.', 'Render of a dome of grey hexagonal pods covered in greenery, standing in calm blue sea'],
            ['Ring with a flat roof', 'flat-roof-lagoon', 'A planted roof deck around a central lagoon. Pete has moved between flat and pointed roofs; this is the flat version.', 'Render of a wide planted ring deck with trees around an open lagoon'],
            ['Pointed-roof ring', 'ring-pointed-roof', 'Pods set around a central axis, with a planted net spanning the space inside.', 'Render of pointed hexagonal pods arranged in a ring around an opening'],
            ['The ring from above', 'ring-from-above', 'The crisscrossing tension lines that tie opposite sides of the ring together make this spiral pattern.', 'Render looking down on a ring of brown pods with a spiral lattice inside'],
            ['Inside the ring', 'inside-the-ring', 'Openings face the shared inner deck.', 'Render of pod openings above a planted inner deck, under a hexagonal canopy'],
            ['Planted wall', 'planted-wall', 'Plants rooted in the pockets where pods meet at an angle.', 'Render of bamboo and ferns growing between textured pods'],
            ['Hexagon lattice', 'hexagon-lattice', 'The structure seen from the water, through its open hexagonal frame.', 'Render of water and pods seen through a white hexagonal lattice'],
            ['Pod interior', 'pod-interior', 'An early look at the living space inside a single pod.', 'Render of the inside of a pod with seating and a bed'],
        ];

        foreach ($designs as $i => [$title, $file, $caption, $alt]) {
            Design::firstOrCreate(['title' => $title], [
                'image' => "images/designs/{$file}.webp",
                'image_alt' => $alt,
                'caption' => $caption,
                'status' => EvidenceStatus::Concept,
                'sort' => $i + 1,
                'is_published' => true,
            ]);
        }

        foreach ([['Flying around the flat-roof design', 'CGj7Ug2jq4c'], ['Cells and trees', '3-0xAN97JTc']] as $i => [$title, $id]) {
            Design::firstOrCreate(['title' => $title], [
                'youtube_id' => $id,
                'status' => EvidenceStatus::Concept,
                'sort' => 20 + $i,
                'is_published' => true,
            ]);
        }
    }
}
