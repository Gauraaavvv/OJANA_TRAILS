import dotenv from 'dotenv';
import mongoose from 'mongoose';
import { connectDatabase } from './config/db';
import { Settings } from './models/Settings';
import { Tour } from './models/Tour';

dotenv.config();

const SEED_TOURS = [
  {
    title: 'Mist Over Ziro Valley',
    slug: 'mist-over-ziro-valley',
    destination: 'Arunachal Pradesh, India',
    price: 1850,
    durationDays: 6,
    shortDescription:
      'Pine-rimmed rice terraces, Apatani bamboo settlements, and unhurried mornings in the Eastern Himalayas.',
    fullDescription:
      'Tucked high in the Lower Subansiri hills, Ziro Valley moves to an older cadence. Spend six days walking timber boardwalks above flooded paddy fields, sharing smoked millet tea with Apatani weavers, and retreating each dusk to a cedar-clad sanctuary overlooking the mist.',
    highlights: [
      'Private guided walk through Hong Village and Apatani wet-rice terraces',
      'Dawn birding along the Talley Valley Wildlife Sanctuary ridge',
      'Farm-to-hearth dinners featuring wild mountain herbs and bamboo-steamed trout',
      'Handloom and bamboo-craft immersion with local artisans',
    ],
    itinerary: [
      {
        day: 1,
        title: 'Arrival in the Pine Hills',
        description:
          'Scenic overland ascent from Naharlagun into Ziro Plateau. Settle into your timber pavilion with an evening hearthside briefing.',
      },
      {
        day: 2,
        title: 'Terraces of Hong & Hari',
        description:
          'Walk the bunds of Ziro’s centuries-old aquaculture rice fields and learn the sustainable water-sharing traditions of the Apatani.',
      },
      {
        day: 3,
        title: 'Talley Valley Cloud Forest',
        description:
          'A full-day botanical and birding traverse through silver firs, giant ferns, and misty ridgelines.',
      },
      {
        day: 4,
        title: 'Weavers & Quiet Afternoons',
        description:
          'Morning visit to a family-run textile loom studio, followed by an unscheduled afternoon overlooking the valley.',
      },
      {
        day: 5,
        title: 'Kile Pakho Ridge Walk',
        description:
          'Sunrise hike to Kile Pakho for sweeping views of the Himalayan foothills and a farewell open-fire supper.',
      },
      {
        day: 6,
        title: 'Descent Through the Mist',
        description:
          'Early coffee on the veranda before descending toward the Brahmaputra plains for your onward journey.',
      },
    ],
    images: [
      'https://images.unsplash.com/photo-1506744038136-46273834b3fb?auto=format&fit=crop&w=1600&q=80',
      'https://images.unsplash.com/photo-1464822759023-fed622ff2c3b?auto=format&fit=crop&w=1600&q=80',
    ],
    isFeatured: true,
    status: 'active' as const,
  },
  {
    title: 'Stone & Silence in Spiti',
    slug: 'stone-and-silence-in-spiti',
    destination: 'Himachal Pradesh, India',
    price: 2400,
    durationDays: 8,
    shortDescription:
      'High-altitude monasteries, wind-carved canyons, and starlit mud-brick homestays above 12,000 feet.',
    fullDescription:
      'A stark, luminous traverse across the trans-Himalayan cold desert. From the cliffside prayer halls of Key Monastery to fossil-rich plateaus in Langza, this itinerary is paced gently for acclimatization, quiet photography, and unhurried conversations over butter tea.',
    highlights: [
      'Sunrise chanting ceremony at Key Monastery with a resident monk',
      'Stargazing sessions under Bortle Class 1 skies in Langza and Komic',
      'Curated stays in restored rammed-earth heritage homes',
      'Private 4x4 expedition with an experienced high-altitude naturalist',
    ],
    itinerary: [
      {
        day: 1,
        title: 'Gateway at Kalpa',
        description:
          'Begin the ascent along the Sutlej gorge, resting in Kinnaur’s apple orchards to ease into altitude.',
      },
      {
        day: 2,
        title: 'Nako & the Confluence',
        description:
          'Cross into the barren grandeur of Spiti via Khab, pausing beside the jade-green waters of Nako Lake.',
      },
      {
        day: 3,
        title: 'Murals of Tabo',
        description:
          'Explore the thousand-year-old earthen stupas and mineral-pigment frescoes of Tabo Monastery.',
      },
      {
        day: 4,
        title: 'Dhankar Cliffside & Pin Valley',
        description:
          'Climb to the ancient fort-monastery of Dhankar before entering the wildflower meadows of Pin Valley.',
      },
      {
        day: 5,
        title: 'Key Monastery & Kibber',
        description:
          'Dawn prayers overlooking the braided Spiti River, followed by snow-leopard habitat tracking near Chicham.',
      },
      {
        day: 6,
        title: 'Fossil Plateaus of Langza',
        description:
          'Walk the high pastures at 14,500 feet and dine by a traditional bukhari stove.',
      },
      {
        day: 7,
        title: 'Chandratal Moon Lake',
        description:
          'Cross Kunzum Pass to spend a quiet afternoon beside the glacial turquoise crescent of Chandratal.',
      },
      {
        day: 8,
        title: 'Over Rohtang to Manali',
        description:
          'Descend through alpine valleys back to cedar forests and your onward transfer.',
      },
    ],
    images: [
      'https://images.unsplash.com/photo-1519681393784-d120267933ba?auto=format&fit=crop&w=1600&q=80',
      'https://images.unsplash.com/photo-1454496522488-7a8e488e8606?auto=format&fit=crop&w=1600&q=80',
    ],
    isFeatured: true,
    status: 'active' as const,
  },
  {
    title: 'Backwaters & Spice Estates',
    slug: 'backwaters-and-spice-estates',
    destination: 'Kerala, India',
    price: 1980,
    durationDays: 5,
    shortDescription:
      'Private wooden kettuvallam voyages through quiet lagoons paired with misty cardamom hills in Idukki.',
    fullDescription:
      'Step away from the crowded houseboat corridors and drift through narrow, palm-shaded canals where kingfishers skim the water at dawn. Then climb into the Western Ghats for two nights on a working heritage spice estate surrounded by shola forest.',
    highlights: [
      'Single-cabin heritage wooden barge along lesser-known Kumarakom tributaries',
      'Guided botanical walk through heirloom cardamom, pepper, and vanilla groves',
      'Evening Kathakali and culinary storytelling with a local Syrian Christian family',
      'Ayurvedic restorative abhyanga session at a riverside pavilion',
    ],
    itinerary: [
      {
        day: 1,
        title: 'Fort Kochi & Harbour Dusk',
        description:
          'Arrive in Fort Kochi for a curated architecture walk past Dutch gables, spice warehouses, and Chinese fishing nets.',
      },
      {
        day: 2,
        title: 'Into the Quiet Canals',
        description:
          'Board your private kettuvallam and glide past village toddy tappers and emerald rice paddies.',
      },
      {
        day: 3,
        title: 'Ascent to Cardamom Hills',
        description:
          'Disembark after sunrise tea and wind up into the mist-draped Western Ghats to a century-old planter bungalow.',
      },
      {
        day: 4,
        title: 'Shola Forest & Spice Harvest',
        description:
          'Morning trek with a resident naturalist followed by a slow-cooked Malabar tasting dinner.',
      },
      {
        day: 5,
        title: 'Return to the Coast',
        description:
          'Unhurried breakfast overlooking the valley before your private transfer to Kochi.',
      },
    ],
    images: [
      'https://images.unsplash.com/photo-1602216056096-3b40cc0c9944?auto=format&fit=crop&w=1600&q=80',
      'https://images.unsplash.com/photo-1593693397690-362cb9666fc2?auto=format&fit=crop&w=1600&q=80',
    ],
    isFeatured: true,
    status: 'active' as const,
  },
  {
    title: 'Dunes & Indigo Courtyards',
    slug: 'dunes-and-indigo-courtyards',
    destination: 'Rajasthan, India',
    price: 2650,
    durationDays: 7,
    shortDescription:
      'Sandstone stepwells, private Thar desert camps, and natural-dye ateliers in Jodhpur and Jaisalmer.',
    fullDescription:
      'Experience the Thar Desert beyond the palace circuit. Stay in intimate sandstone havelis, dine beneath lantern-lit desert dunes far from jeep tracks, and spend mornings with master block-printers and desert conservationists.',
    highlights: [
      'Private sundowner and acoustic folk performance in the Sam dunes',
      'After-hours architectural walk through Jodhpur’s ancient stepwells',
      'Natural indigo and madder-root dyeing workshop in a rural artisan village',
      'Dawn wildlife drive across the grasslands of Desert National Park',
    ],
    itinerary: [
      {
        day: 1,
        title: 'The Blue Lanes of Jodhpur',
        description:
          'Check into a restored 18th-century haveli and watch dusk settle over Mehrangarh Fort from a quiet rooftop.',
      },
      {
        day: 2,
        title: 'Stepwells & Indigo Artisans',
        description:
          'Explore Toorji Ka Jhalra at dawn before spending the afternoon with natural-dye craftsmen.',
      },
      {
        day: 3,
        title: 'Westward to the Thar',
        description:
          'Drive across the scrubland to an intimate tented sanctuary tucked into undisturbed dunes.',
      },
      {
        day: 4,
        title: 'Desert National Park',
        description:
          'Early morning safari in search of the Great Indian Bustard, chinkara, and desert foxes.',
      },
      {
        day: 5,
        title: 'Golden Fort of Jaisalmer',
        description:
          'Private historian-led walk through Jaisalmer’s living citadel and carved merchant mansions.',
      },
      {
        day: 6,
        title: 'Gadisar Lake & Ruins of Kuldhara',
        description:
          'Sunrise boat ride on Gadisar Lake and a quiet sunset among abandoned sandstone villages.',
      },
      {
        day: 7,
        title: 'Departure',
        description:
          'Morning tea in the courtyard before your private transfer to Jaisalmer airport.',
      },
    ],
    images: [
      'https://images.unsplash.com/photo-1477587458883-47145ed94245?auto=format&fit=crop&w=1600&q=80',
      'https://images.unsplash.com/photo-1524492412937-b28074a5d7da?auto=format&fit=crop&w=1600&q=80',
    ],
    isFeatured: false,
    status: 'active' as const,
  },
  {
    title: 'Cloud Forests of Meghalaya',
    slug: 'cloud-forests-of-meghalaya',
    destination: 'Meghalaya, India',
    price: 1790,
    durationDays: 5,
    shortDescription:
      'Living root bridges, limestone caverns, and emerald river gorges in the abode of clouds.',
    fullDescription:
      'Journey through the Khasi and Jaintia Hills during the season of clear mountain streams. Descend into ancient sacred groves protected for centuries by village elders, kayak across glassy turquoise canyons, and stay in minimalist hillside retreats.',
    highlights: [
      'Guided trek to the double-decker living root bridges of Nongriat',
      'Clear-water kayaking on the Umngot River in Shnongpdeng',
      'Walk through the Mawphlang Sacred Forest with a Khasi storyteller',
      'Private tasting of wild-foraged Khasi cuisine and smoked meats',
    ],
    itinerary: [
      {
        day: 1,
        title: 'Shillong & the Sacred Grove',
        description:
          'Arrive via Guwahati and walk beneath the mossy canopy of Mawphlang Sacred Forest.',
      },
      {
        day: 2,
        title: 'Living Root Bridges',
        description:
          'Descend stone steps into the rainforest valley of Nongriat to witness centuries-old Ficus elastica bridges.',
      },
      {
        day: 3,
        title: 'Canyons of Cherrapunji',
        description:
          'Explore limestone caves and windswept plateau waterfalls shrouded in drifting mist.',
      },
      {
        day: 4,
        title: 'Emerald Waters of Shnongpdeng',
        description:
          'Paddle along crystal-clear river bends and camp beside a quiet pebble beach.',
      },
      {
        day: 5,
        title: 'Highland Return',
        description:
          'Scenic drive back through pine-covered ridges to Guwahati for departure.',
      },
    ],
    images: [
      'https://images.unsplash.com/photo-1501785888041-af3ef285b470?auto=format&fit=crop&w=1600&q=80',
      'https://images.unsplash.com/photo-1470071459604-3b5ec3a7fe05?auto=format&fit=crop&w=1600&q=80',
    ],
    isFeatured: false,
    status: 'active' as const,
  },
  {
    title: 'Tea Estates & Himalayan Ridges',
    slug: 'tea-estates-and-himalayan-ridges',
    destination: 'Darjeeling & Sikkim, India',
    price: 2150,
    durationDays: 6,
    shortDescription:
      'Colonial-era tea bungalows, first-flush tastings, and panoramic views of Kangchenjunga at dawn.',
    fullDescription:
      'Wake to crisp mountain air and the silhouette of the world’s third-highest peak glowing pink at sunrise. This journey pairs two nights at a working organic tea estate in Darjeeling with three nights in a serene Sikkimese monastery valley.',
    highlights: [
      'Private tea-plucking and single-estate tasting with a master planter',
      'Sunrise over the Kangchenjunga massif from a secluded ridge',
      'Monastic walk and butter-lamp lighting in Pemayangtse',
      'Fireside evenings with heirloom Darjeeling cuisine',
    ],
    itinerary: [
      {
        day: 1,
        title: 'Arrival in the Tea Gardens',
        description:
          'Climb through terraced tea bushes to a restored heritage bungalow above the Teesta Valley.',
      },
      {
        day: 2,
        title: 'The Art of First Flush',
        description:
          'Walk the estate slopes at dawn and learn the delicate craft of withering, rolling, and cupping.',
      },
      {
        day: 3,
        title: 'Crossing into West Sikkim',
        description:
          'Journey along winding mountain roads past prayer flags into the forested hills of Pelling.',
      },
      {
        day: 4,
        title: 'Pemayangtse & Rabdentse Ruins',
        description:
          'Visit Sikkim’s oldest monastery and wander the moss-covered stone ruins of the former royal capital.',
      },
      {
        day: 5,
        title: 'Khecheopalri Sacred Lake',
        description:
          'Spend a contemplative morning beside the wishing lake framed by rhododendron forests.',
      },
      {
        day: 6,
        title: 'Descent to Bagdogra',
        description:
          'Morning tea facing the snow peaks before descending to the plains.',
      },
    ],
    images: [
      'https://images.unsplash.com/photo-1500530855697-b586d89ba3ee?auto=format&fit=crop&w=1600&q=80',
      'https://images.unsplash.com/photo-1469474968028-56623f02e42e?auto=format&fit=crop&w=1600&q=80',
    ],
    isFeatured: false,
    status: 'active' as const,
  },
];

async function seedDatabase(): Promise<void> {
  try {
    await connectDatabase();

    await Tour.deleteMany({});
    const insertedTours = await Tour.insertMany(SEED_TOURS);
    console.log(`Seeded ${insertedTours.length} tours.`);

    await Settings.deleteMany({});
    await Settings.create({
      defaultWhatsappNumber: '+919800000000',
      siteTitle: 'Ojana Trails',
      agencyEmail: 'concierge@ojanatrails.com',
    });
    console.log('Seeded default agency settings.');
  } catch (error) {
    console.error('Database seeding failed:', error);
    process.exitCode = 1;
  } finally {
    await mongoose.disconnect();
    console.log('Disconnected from MongoDB.');
  }
}

seedDatabase();
