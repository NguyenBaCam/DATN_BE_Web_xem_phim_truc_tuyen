/**
 * Sync Countries Script
 * Script to fetch and sync countries from TMDB API into database
 * Run: node scripts/sync-countries.js
 */

const axios = require('axios');
const Country = require('../src/models/Country');
const sequelize = require('../src/config/database');

const TMDB_API_KEY = process.env.TMDB_API_KEY;
const TMDB_BASE_URL = 'https://api.themoviedb.org/3';

/**
 * Fetch countries from TMDB
 */
async function fetchTMDBCountries() {
  try {
    console.log('📡 Fetching countries from TMDB API...');
    
    const response = await axios.get(`${TMDB_BASE_URL}/configuration/countries`, {
      params: {
        api_key: TMDB_API_KEY
      }
    });

    console.log(`✅ Fetched ${response.data.length} countries from TMDB`);
    return response.data;
  } catch (error) {
    console.error('❌ Error fetching countries from TMDB:', error.message);
    throw error;
  }
}

/**
 * Sync countries to database
 */
async function syncCountriesToDB(countries) {
  try {
    console.log('\n💾 Syncing countries to database...');
    
    let insertedCount = 0;
    let updatedCount = 0;
    let errorCount = 0;

    for (const country of countries) {
      try {
        const [dbCountry, created] = await Country.upsert({
          country_code: country.iso_3166_1,
          country_name: country.native_name || country.english_name,
          country_name_english: country.english_name,
          tmdb_code: country.iso_3166_1
        });

        if (created) {
          insertedCount++;
          console.log(`  ✅ Inserted: ${country.english_name} (${country.iso_3166_1})`);
        } else {
          updatedCount++;
          console.log(`  🔄 Updated: ${country.english_name} (${country.iso_3166_1})`);
        }
      } catch (err) {
        errorCount++;
        console.error(`  ❌ Error with ${country.english_name}:`, err.message);
      }
    }

    console.log('\n📊 Sync Summary:');
    console.log(`  ✅ Inserted: ${insertedCount}`);
    console.log(`  🔄 Updated: ${updatedCount}`);
    console.log(`  ❌ Errors: ${errorCount}`);
    console.log(`  📦 Total: ${countries.length}`);

    return { insertedCount, updatedCount, errorCount };
  } catch (error) {
    console.error('❌ Error syncing to database:', error.message);
    throw error;
  }
}

/**
 * Main sync function
 */
async function syncCountries() {
  try {
    console.log('🚀 Starting Countries Sync...\n');

    // Check if TMDB API key exists
    if (!TMDB_API_KEY) {
      throw new Error('TMDB_API_KEY not found in environment variables');
    }

    // Connect to database
    console.log('🔌 Connecting to database...');
    await sequelize.authenticate();
    console.log('✅ Database connected\n');

    // Fetch countries from TMDB
    const countries = await fetchTMDBCountries();

    // Sync to database
    await syncCountriesToDB(countries);

    // Get final count
    const totalCountries = await Country.count();
    console.log(`\n📊 Total countries in database: ${totalCountries}`);

    console.log('\n✅ Countries sync completed successfully!');
    process.exit(0);
  } catch (error) {
    console.error('\n❌ Sync failed:', error.message);
    process.exit(1);
  }
}

/**
 * Get popular countries for movies
 */
async function getPopularCountries() {
  const popularCountryCodes = [
    'US', 'GB', 'KR', 'JP', 'CN', 'TW', 'HK',
    'FR', 'DE', 'IT', 'ES', 'IN', 'TH', 'VN',
    'CA', 'AU', 'BR', 'MX', 'RU', 'TR'
  ];

  try {
    const countries = await fetchTMDBCountries();
    const popularCountries = countries.filter(c => 
      popularCountryCodes.includes(c.iso_3166_1)
    );

    console.log('\n🌟 Popular Movie Countries:');
    popularCountries.forEach(country => {
      console.log(`  ${country.iso_3166_1}: ${country.english_name}`);
    });

    return popularCountries;
  } catch (error) {
    console.error('Error getting popular countries:', error.message);
  }
}

/**
 * Verify sync
 */
async function verifySync() {
  try {
    await sequelize.authenticate();
    
    const totalCountries = await Country.count();
    const sampleCountries = await Country.findAll({
      limit: 10,
      order: [['country_name_english', 'ASC']]
    });

    console.log('\n🔍 Verification:');
    console.log(`Total countries: ${totalCountries}`);
    console.log('\nSample countries:');
    sampleCountries.forEach(country => {
      console.log(`  ${country.country_code}: ${country.country_name_english}`);
    });
  } catch (error) {
    console.error('Verification failed:', error.message);
  }
}

// Run sync if called directly
if (require.main === module) {
  const args = process.argv.slice(2);
  
  if (args.includes('--verify')) {
    verifySync();
  } else if (args.includes('--popular')) {
    getPopularCountries();
  } else {
    syncCountries();
  }
}

module.exports = {
  syncCountries,
  fetchTMDBCountries,
  syncCountriesToDB,
  getPopularCountries
};
