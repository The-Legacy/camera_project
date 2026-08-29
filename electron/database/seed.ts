import type Database from 'better-sqlite3';
import type { EditingDifficulty } from '../../shared/types';

interface SeedEditingNote {
  title: string;
  category: string;
  explanation: string;
  whyItMatters: string;
  whatToLookFor: string;
  startingPoint: string;
  difficulty: EditingDifficulty;
  tags: string[];
}

const EDITING_NOTES: SeedEditingNote[] = [
  {
    title: 'Recovering Highlights',
    category: 'Exposure',
    explanation:
      'Highlights control the brightest portions of an image. If a sky or bright surface has lost detail, reducing highlights can help bring it back.',
    whyItMatters:
      'Blown-out highlights are difficult or impossible to recover after export, so learning to control them keeps skies and bright surfaces looking natural.',
    whatToLookFor: 'Look for flat white skies, blown-out clouds, or bright skin that has lost texture.',
    startingPoint: 'Try -10 to -30 as a starting point, then adjust visually.',
    difficulty: 'beginner',
    tags: ['exposure', 'highlights', 'raw'],
  },
  {
    title: 'Lifting Shadows',
    category: 'Exposure',
    explanation: 'Shadows control the darkest parts of an image. Raising them reveals detail hidden in dark areas.',
    whyItMatters:
      'Modern cameras capture more shadow detail than the default preview shows — lifting shadows can rescue a photo taken in harsh light.',
    whatToLookFor: 'Look for underexposed foregrounds, silhouettes you did not intend, or muddy dark areas.',
    startingPoint: 'Try +15 to +40 as a starting point. Push too far and the image can look flat or noisy.',
    difficulty: 'beginner',
    tags: ['exposure', 'shadows', 'raw'],
  },
  {
    title: 'White Balance',
    category: 'Color',
    explanation:
      'White balance corrects the overall color cast of a photo so that whites look white, based on the color temperature of the light source.',
    whyItMatters: 'An incorrect white balance makes photos look too orange (warm) or too blue (cool), even if exposure is perfect.',
    whatToLookFor: 'Look at anything that should be neutral gray or white — snow, walls, paper. If it has a color tint, white balance is off.',
    startingPoint: 'Use the eyedropper/picker on a neutral surface first, then fine-tune by eye.',
    difficulty: 'beginner',
    tags: ['color', 'white-balance'],
  },
  {
    title: 'Exposure Basics',
    category: 'Exposure',
    explanation: 'Exposure is the overall brightness of an image, controlled in-camera by aperture, shutter speed, and ISO.',
    whyItMatters: 'Getting exposure close to correct in-camera preserves the most detail and gives you the most room to edit later.',
    whatToLookFor: 'Check the histogram: a spike jammed against the left edge means underexposed, against the right means overexposed.',
    startingPoint: 'Adjust the overall exposure slider by half-stop increments and check the histogram after each change.',
    difficulty: 'beginner',
    tags: ['exposure', 'fundamentals'],
  },
  {
    title: 'Contrast',
    category: 'Exposure',
    explanation: 'Contrast is the difference between the light and dark areas of an image. More contrast makes an image feel punchier; less makes it feel flatter and softer.',
    whyItMatters: 'Contrast strongly affects the mood of a photo — too little can look hazy, too much can lose detail in shadows and highlights.',
    whatToLookFor: 'If a photo looks "flat" or "washed out", it likely needs more contrast. If it looks harsh, it may have too much.',
    startingPoint: 'Try +10 to +20 for a subtle punch. Watch the histogram to avoid clipping shadows or highlights.',
    difficulty: 'beginner',
    tags: ['exposure', 'contrast'],
  },
  {
    title: 'Saturation vs. Vibrance',
    category: 'Color',
    explanation:
      'Saturation increases the intensity of all colors equally. Vibrance increases mostly the less-saturated colors while protecting skin tones.',
    whyItMatters: 'Saturation can quickly oversaturate skin tones and skies; vibrance is usually the safer first tool for a natural look.',
    whatToLookFor: 'If skin tones look sunburnt or colors look artificial, you have likely oversaturated rather than used vibrance.',
    startingPoint: 'Start with vibrance +10 to +20 before touching saturation at all.',
    difficulty: 'beginner',
    tags: ['color', 'saturation', 'vibrance'],
  },
  {
    title: 'Color Grading',
    category: 'Color',
    explanation:
      'Color grading shifts the hue of shadows, midtones, and highlights independently to create a consistent mood or style across a photo.',
    whyItMatters: 'Subtle color grading is what gives a photographer a recognizable "look" beyond a single edited photo.',
    whatToLookFor: 'Look at your shadows and highlights separately — do they lean warm, cool, teal, or orange? Consistency across a shot builds mood.',
    startingPoint: 'Try a small warm push (+5-10) in highlights and a small cool push (+5-10) in shadows as a classic starting combination.',
    difficulty: 'intermediate',
    tags: ['color', 'grading', 'style'],
  },
  {
    title: 'Sharpening',
    category: 'Detail',
    explanation: 'Sharpening increases edge contrast to make a photo appear crisper, compensating for softness introduced by lenses and sensors.',
    whyItMatters: 'Every digital photo benefits from some sharpening, but oversharpening introduces harsh halos and artificial-looking edges.',
    whatToLookFor: 'Zoom to 100% and look at edges — if you see bright outlines or "crunchy" texture, you have oversharpened.',
    startingPoint: 'Start around 40-60 amount with a masking value of 20-40 to protect smooth areas like skin and sky.',
    difficulty: 'intermediate',
    tags: ['detail', 'sharpening'],
  },
  {
    title: 'Noise Reduction',
    category: 'Detail',
    explanation: 'Noise reduction smooths out the random grain/speckling that appears in photos, especially at high ISO.',
    whyItMatters: 'Too little noise reduction leaves distracting grain; too much makes photos look waxy or plastic and loses fine detail.',
    whatToLookFor: 'Zoom into shadow areas and skies, where noise is most visible, especially in photos taken at ISO 1600 and above.',
    startingPoint: 'Start with luminance noise reduction around 20-40 and increase only as needed for the ISO used.',
    difficulty: 'intermediate',
    tags: ['detail', 'noise', 'iso'],
  },
  {
    title: 'Cropping',
    category: 'Composition',
    explanation: 'Cropping removes parts of the frame after the fact to improve composition, remove distractions, or change the aspect ratio.',
    whyItMatters: 'A crop can rescue a distracted or off-balance composition, but heavy crops reduce resolution and image quality.',
    whatToLookFor: 'Look for distracting elements at the edges of the frame, or a subject that feels too small or off-balance.',
    startingPoint: 'Try cropping just enough to remove the distraction while keeping the subject away from dead-center.',
    difficulty: 'beginner',
    tags: ['composition', 'cropping'],
  },
  {
    title: 'Rule of Thirds',
    category: 'Composition',
    explanation: 'The rule of thirds divides the frame into a 3x3 grid; placing key subjects along those lines or intersections tends to feel balanced.',
    whyItMatters: 'Centered subjects can feel static — off-center placement using the grid often creates a more dynamic, natural composition.',
    whatToLookFor: 'Check where your main subject and horizon line fall. Dead-center subjects and horizons are the most common giveaway.',
    startingPoint: 'When composing or cropping, try aligning the subject or horizon to one of the grid lines rather than the center.',
    difficulty: 'beginner',
    tags: ['composition', 'rule-of-thirds'],
  },
  {
    title: 'Leading Lines',
    category: 'Composition',
    explanation: 'Leading lines are elements in a scene (paths, rivers, fences, branches) that draw the eye toward the main subject.',
    whyItMatters: 'Leading lines give a photo a sense of depth and direction, guiding the viewer’s attention deliberately.',
    whatToLookFor: 'Look for natural lines in the scene while shooting — a trail, shoreline, or row of trees can all serve as leading lines.',
    startingPoint: 'Position yourself so the line enters from a corner of the frame and travels toward your subject.',
    difficulty: 'intermediate',
    tags: ['composition', 'leading-lines'],
  },
];

/** ~25 common North American species to make the Birds section usable before any imports/API integration. */
const BIRD_SPECIES: Array<{ commonName: string; scientificName: string; family: string }> = [
  { commonName: 'American Robin', scientificName: 'Turdus migratorius', family: 'Thrushes' },
  { commonName: 'Northern Cardinal', scientificName: 'Cardinalis cardinalis', family: 'Cardinals' },
  { commonName: 'Blue Jay', scientificName: 'Cyanocitta cristata', family: 'Crows and Jays' },
  { commonName: 'Great Blue Heron', scientificName: 'Ardea herodias', family: 'Herons' },
  { commonName: 'Belted Kingfisher', scientificName: 'Megaceryle alcyon', family: 'Kingfishers' },
  { commonName: 'Bald Eagle', scientificName: 'Haliaeetus leucocephalus', family: 'Eagles and Hawks' },
  { commonName: 'Red-tailed Hawk', scientificName: 'Buteo jamaicensis', family: 'Eagles and Hawks' },
  { commonName: 'Mallard', scientificName: 'Anas platyrhynchos', family: 'Ducks' },
  { commonName: 'Canada Goose', scientificName: 'Branta canadensis', family: 'Geese' },
  { commonName: 'Sandhill Crane', scientificName: 'Antigone canadensis', family: 'Cranes' },
  { commonName: 'Black-capped Chickadee', scientificName: 'Poecile atricapillus', family: 'Chickadees and Titmice' },
  { commonName: 'Downy Woodpecker', scientificName: 'Dryobates pubescens', family: 'Woodpeckers' },
  { commonName: 'Red-winged Blackbird', scientificName: 'Agelaius phoeniceus', family: 'Blackbirds' },
  { commonName: 'Great Horned Owl', scientificName: 'Bubo virginianus', family: 'Owls' },
  { commonName: 'Osprey', scientificName: 'Pandion haliaetus', family: 'Ospreys' },
  { commonName: 'American Goldfinch', scientificName: 'Spinus tristis', family: 'Finches' },
  { commonName: 'Ruby-throated Hummingbird', scientificName: 'Archilochus colubris', family: 'Hummingbirds' },
  { commonName: 'Snowy Owl', scientificName: 'Bubo scandiacus', family: 'Owls' },
  { commonName: 'Piping Plover', scientificName: 'Charadrius melodus', family: 'Plovers' },
  { commonName: 'Common Loon', scientificName: 'Gavia immer', family: 'Loons' },
  { commonName: 'Trumpeter Swan', scientificName: 'Cygnus buccinator', family: 'Swans' },
  { commonName: 'Eastern Bluebird', scientificName: 'Sialia sialis', family: 'Thrushes' },
  { commonName: 'Peregrine Falcon', scientificName: 'Falco peregrinus', family: 'Falcons' },
  { commonName: 'Wood Duck', scientificName: 'Aix sponsa', family: 'Ducks' },
  { commonName: 'Barred Owl', scientificName: 'Strix varia', family: 'Owls' },
];

export function seedIfEmpty(db: Database.Database): void {
  const editingCount = (db.prepare('SELECT COUNT(*) as c FROM editing_notes').get() as { c: number }).c;
  if (editingCount === 0) {
    const now = new Date().toISOString();
    const insert = db.prepare(
      `INSERT INTO editing_notes (title, category, explanation, whyItMatters, whatToLookFor, startingPoint, difficulty, tags, createdAt, updatedAt)
       VALUES (@title, @category, @explanation, @whyItMatters, @whatToLookFor, @startingPoint, @difficulty, @tags, @createdAt, @updatedAt)`,
    );
    const insertAll = db.transaction((notes: SeedEditingNote[]) => {
      for (const note of notes) {
        insert.run({ ...note, tags: JSON.stringify(note.tags), createdAt: now, updatedAt: now });
      }
    });
    insertAll(EDITING_NOTES);
  }

  const speciesCount = (db.prepare('SELECT COUNT(*) as c FROM bird_species').get() as { c: number }).c;
  if (speciesCount === 0) {
    const now = new Date().toISOString();
    const insert = db.prepare(
      'INSERT INTO bird_species (commonName, scientificName, description, family, createdAt) VALUES (?, ?, NULL, ?, ?)',
    );
    const insertAll = db.transaction((species: typeof BIRD_SPECIES) => {
      for (const s of species) {
        insert.run(s.commonName, s.scientificName, s.family, now);
      }
    });
    insertAll(BIRD_SPECIES);
  }
}
