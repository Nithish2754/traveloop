const { query, pool } = require('./index');
const bcrypt = require('bcryptjs');
const { v4: uuidv4 } = require('uuid');
const fs = require('fs');
const path = require('path');

const cities = [
  { name: 'Paris', country: 'France', region: 'Europe', cost_index: 4, popularity_score: 4.9, description: 'The City of Light — romance, cuisine, and iconic landmarks await.', cover_image: 'https://images.unsplash.com/photo-1499856871958-5b9627545d1a?w=800' },
  { name: 'Bali', country: 'Indonesia', region: 'Asia', cost_index: 2, popularity_score: 4.8, description: 'Tropical paradise of lush rice terraces, temples, and surf-washed shores.', cover_image: 'https://images.unsplash.com/photo-1537996194471-e657df975ab4?w=800' },
  { name: 'Santorini', country: 'Greece', region: 'Europe', cost_index: 4, popularity_score: 4.8, description: 'Whitewashed villages perched above volcanic caldera with breathtaking sunsets.', cover_image: 'https://images.unsplash.com/photo-1570077188670-e3a8d69ac5ff?w=800' },
  { name: 'Tokyo', country: 'Japan', region: 'Asia', cost_index: 3, popularity_score: 4.9, description: 'Neon-lit megacity blending ancient tradition with hyper-modern innovation.', cover_image: 'https://images.unsplash.com/photo-1540959733332-eab4deabeeaf?w=800' },
  { name: 'Machu Picchu', country: 'Peru', region: 'South America', cost_index: 3, popularity_score: 4.9, description: 'Ancient Incan citadel set high in the Andes Mountains, shrouded in mystery.', cover_image: 'https://images.unsplash.com/photo-1587595431973-160d0d94add1?w=800' },
  { name: 'New York City', country: 'USA', region: 'North America', cost_index: 5, popularity_score: 4.8, description: 'The city that never sleeps — skylines, culture, and endless energy.', cover_image: 'https://images.unsplash.com/photo-1496442226666-8d4d0e62e6e9?w=800' },
  { name: 'Cape Town', country: 'South Africa', region: 'Africa', cost_index: 2, popularity_score: 4.7, description: 'Where Table Mountain meets the Atlantic — wildlife, wine, and wonder.', cover_image: 'https://images.unsplash.com/photo-1580060839134-75a5edca2e99?w=800' },
  { name: 'Kyoto', country: 'Japan', region: 'Asia', cost_index: 3, popularity_score: 4.8, description: 'Japan\'s imperial heart — geisha districts, zen gardens, and golden temples.', cover_image: 'https://images.unsplash.com/photo-1493976040374-85c8e12f0c0e?w=800' },
  { name: 'Dubrovnik', country: 'Croatia', region: 'Europe', cost_index: 3, popularity_score: 4.7, description: 'Pearl of the Adriatic with medieval walls and crystal-clear waters.', cover_image: 'https://images.unsplash.com/photo-1555990538-1ebff7aa83d6?w=800' },
  { name: 'Marrakech', country: 'Morocco', region: 'Africa', cost_index: 2, popularity_score: 4.6, description: 'Sensory overload in the best way — spice souks, riads, and the Djemaa el-Fna.', cover_image: 'https://images.unsplash.com/photo-1539650116574-8efeb43e2750?w=800' },
  { name: 'Amsterdam', country: 'Netherlands', region: 'Europe', cost_index: 4, popularity_score: 4.6, description: 'Canals, tulips, world-class museums, and vibrant café culture.', cover_image: 'https://images.unsplash.com/photo-1512470876302-972faa2aa9a4?w=800' },
  { name: 'Maldives', country: 'Maldives', region: 'Asia', cost_index: 5, popularity_score: 4.9, description: 'Overwater bungalows above turquoise lagoons — the ultimate luxury escape.', cover_image: 'https://images.unsplash.com/photo-1514282401047-d79a71a590e8?w=800' },
  { name: 'Barcelona', country: 'Spain', region: 'Europe', cost_index: 3, popularity_score: 4.7, description: 'Gaudí\'s masterpieces, tapas culture, and Mediterranean beach vibes.', cover_image: 'https://images.unsplash.com/photo-1583422409516-2895a77efded?w=800' },
  { name: 'Queenstown', country: 'New Zealand', region: 'Oceania', cost_index: 4, popularity_score: 4.7, description: 'Adventure capital of the world, set amid fjords and mountains.', cover_image: 'https://images.unsplash.com/photo-1507699622108-4be3abd695ad?w=800' },
  { name: 'Rome', country: 'Italy', region: 'Europe', cost_index: 3, popularity_score: 4.8, description: 'Eternal City of ancient ruins, renaissance art, and unbeatable pasta.', cover_image: 'https://images.unsplash.com/photo-1552832230-c0197dd311b5?w=800' },
  { name: 'Petra', country: 'Jordan', region: 'Middle East', cost_index: 2, popularity_score: 4.8, description: 'The rose-red city half as old as time — carved into desert cliffs.', cover_image: 'https://images.unsplash.com/photo-1542948961-e9d3f1dfc543?w=800' },
  { name: 'Iceland', country: 'Iceland', region: 'Europe', cost_index: 5, popularity_score: 4.7, description: 'Land of fire and ice — northern lights, geysers, and volcanic landscapes.', cover_image: 'https://images.unsplash.com/photo-1531168077539-a2f01eecc33c?w=800' },
  { name: 'Rio de Janeiro', country: 'Brazil', region: 'South America', cost_index: 2, popularity_score: 4.6, description: 'Carnival spirit, Christ the Redeemer, and the world\'s most famous beaches.', cover_image: 'https://images.unsplash.com/photo-1483729558449-99ef09a8c325?w=800' },
  { name: 'Dubai', country: 'UAE', region: 'Middle East', cost_index: 5, popularity_score: 4.5, description: 'Futuristic skyline, desert safaris, and luxury shopping in the desert.', cover_image: 'https://images.unsplash.com/photo-1512453979798-5ea266f8880c?w=800' },
  { name: 'Amalfi Coast', country: 'Italy', region: 'Europe', cost_index: 4, popularity_score: 4.8, description: 'Clifftop villages, lemon groves, and impossibly blue Mediterranean waters.', cover_image: 'https://images.unsplash.com/photo-1533606688076-b6ba9c9f9b1f?w=800' },
];

const activitiesByCity = {
  'Paris': [
    { name: 'Eiffel Tower Visit', type: 'sightseeing', description: 'Climb the iconic iron lattice tower for panoramic city views.', cost: 26, duration_minutes: 120, cover_image: 'https://images.unsplash.com/photo-1431274172761-fcdab704a367?w=600' },
    { name: 'Louvre Museum', type: 'culture', description: 'World\'s largest art museum housing the Mona Lisa and Venus de Milo.', cost: 17, duration_minutes: 240, cover_image: 'https://images.unsplash.com/photo-1499856871958-5b9627545d1a?w=600' },
    { name: 'Seine River Cruise', type: 'sightseeing', description: 'Glide along the Seine past Notre-Dame and Île de la Cité.', cost: 15, duration_minutes: 60, cover_image: 'https://images.unsplash.com/photo-1502602898657-3e91760cbb34?w=600' },
    { name: 'Le Marais Food Tour', type: 'food', description: 'Explore Paris\'s trendiest neighbourhood via falafel, pastries, and wine.', cost: 65, duration_minutes: 180, cover_image: 'https://images.unsplash.com/photo-1414235077428-338989a2e8c0?w=600' },
    { name: 'Versailles Day Trip', type: 'culture', description: 'Explore the Sun King\'s opulent palace and manicured gardens.', cost: 20, duration_minutes: 360, cover_image: 'https://images.unsplash.com/photo-1561732571-8e3a58fc77cf?w=600' },
    { name: 'Montmartre Walk', type: 'sightseeing', description: 'Stroll the bohemian hilltop neighbourhood, home to Sacré-Cœur.', cost: 0, duration_minutes: 120, cover_image: 'https://images.unsplash.com/photo-1541807084-5c52b6b3adef?w=600' },
  ],
  // ... other cities would go here if needed
};

async function seed() {
  try {
    console.log('🌱 Starting database seed (SQLite)...');

    const schema = fs.readFileSync(path.join(__dirname, 'schema.sql'), 'utf8');
    // Split by semicolon and run each part
    const statements = schema.split(';').filter(s => s.trim());
    for (const s of statements) {
      await query(s);
    }
    console.log('✅ Schema created');

    const cityIds = {};
    for (const city of cities) {
      const id = uuidv4();
      await query(
        `INSERT OR IGNORE INTO cities (id, name, country, region, cost_index, popularity_score, description, cover_image)
         VALUES ($1,$2,$3,$4,$5,$6,$7,$8)`,
        [id, city.name, city.country, city.region, city.cost_index, city.popularity_score, city.description, city.cover_image]
      );
      cityIds[city.name] = id;
    }
    console.log('✅ Cities seeded');

    // Fetch existing city IDs because INSERT OR IGNORE might skip
    const allCities = await query('SELECT id, name FROM cities');
    allCities.rows.forEach(c => { cityIds[c.name] = c.id; });

    for (const [cityName, acts] of Object.entries(activitiesByCity)) {
      const cityId = cityIds[cityName];
      if (!cityId) continue;
      for (const act of acts) {
        await query(
          `INSERT OR IGNORE INTO activities (id, city_id, name, type, description, cost, duration_minutes, cover_image)
           VALUES ($1,$2,$3,$4,$5,$6,$7,$8)`,
          [uuidv4(), cityId, act.name, act.type, act.description, act.cost, act.duration_minutes, act.cover_image]
        );
      }
    }
    console.log('✅ Activities seeded');

    const passwordHash = await bcrypt.hash('demo1234', 10);
    await query(
      `INSERT OR IGNORE INTO users (id, name, email, password_hash) VALUES ($1,$2,$3,$4)`,
      [uuidv4(), 'Alex Wanderer', 'demo@traveloop.com', passwordHash]
    );
    console.log('✅ Demo user created: demo@traveloop.com / demo1234');

    console.log('🎉 SQLite database seeded successfully!');
    process.exit(0);
  } catch (err) {
    console.error('❌ Seed error:', err);
    process.exit(1);
  }
}

seed();
