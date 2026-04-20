const db = require('../config/db');
const bcrypt = require('bcryptjs');

async function seed() {
  console.log('🌱 Starting seed...');

  // ─── 1. USERS ───────────────────────────────────────────────
  const password = await bcrypt.hash('password123', 10);

  const users = [
    // Owners
    ['Ramesh Sharma',   'ramesh@owner.com',  '9876500001', password, 'owner'],
    ['Sunita Verma',    'sunita@owner.com',  '9876500002', password, 'owner'],
    ['Ajay Gupta',      'ajay@owner.com',    '9876500003', password, 'owner'],
    ['Priya Malhotra',  'priya@owner.com',   '9876500004', password, 'owner'],
    // Students
    ['Arjun Singh',     'arjun@student.com', '9876500005', password, 'student'],
    ['Neha Patel',      'neha@student.com',  '9876500006', password, 'student'],
    ['Ravi Kumar',      'ravi@student.com',  '9876500007', password, 'student'],
    ['Simran Kaur',     'simran@student.com','9876500008', password, 'student'],
  ];

  for (const u of users) {
    await db.query(
      `INSERT IGNORE INTO users (name, email, phone, password, role)
       VALUES (?, ?, ?, ?, ?)`, u
    );
  }
  console.log('✅ Users seeded');

  // ─── 2. LISTINGS ────────────────────────────────────────────
  const listings = [
    // owner_id, title, description, price, deposit, address, city, lat, lng, gender
    [1, 'Cozy PG Near Panjab University', 'Well-furnished rooms with attached washroom. Walking distance from PU campus. 24/7 water and power backup.', 8500, 17000, 'Sector 14, Near PU Gate 1', 'Chandigarh', 30.7599, 76.7733, 'any'],
    [1, 'Girls PG Sector 15 Chandigarh',  'Safe and secure girls-only PG. CCTV cameras, strict timing. Homely food included.', 7500, 15000, 'Sector 15, Near DAV College', 'Chandigarh', 30.7558, 76.7812, 'F'],
    [2, 'Boys Hostel Sector 34',           'Spacious rooms, AC available. Separate study room. Near Elante Mall and IT Park.', 9000, 18000, 'Sector 34A, Industrial Area', 'Chandigarh', 30.7215, 76.7780, 'M'],
    [2, 'Affordable PG Mohali Phase 6',    'Budget-friendly option near Chandigarh University. Tiffin service available. Good connectivity.', 6000, 12000, 'Phase 6, Mohali', 'Mohali', 30.7046, 76.7179, 'any'],
    [3, 'Premium PG IT Park Chandigarh',   'Fully furnished, AC rooms. High-speed WiFi. Ideal for working professionals and students. Near ISBT.', 12000, 24000, 'IT Park Road, Sector 22', 'Chandigarh', 30.7333, 76.7794, 'any'],
    [3, 'Student PG Near GGDSD College',   'Decent rooms with meals. Washing machine available. Monthly rent negotiable for long stay.', 7000, 14000, 'Sector 32B', 'Chandigarh', 30.7127, 76.7688, 'any'],
    [4, 'Luxury PG Zirakpur',              'Premium furnished rooms, gym access, rooftop. 5 min from Chandigarh border. AC + geyser included.', 13000, 26000, 'VIP Road, Zirakpur', 'Zirakpur', 30.6488, 76.8185, 'any'],
    [4, 'Girls Paying Guest Panchkula',    'Girls only. Gated society, CCTV, warden available. Near Sector 11 market.', 8000, 16000, 'Sector 11, Panchkula', 'Panchkula', 30.6942, 76.8606, 'F'],
    [1, 'Sharing Rooms Sector 37',         'Double and triple sharing rooms. Very affordable. 10 min from railway station by auto.', 5500, 11000, 'Sector 37B, Chandigarh', 'Chandigarh', 30.7060, 76.7873, 'M'],
    [2, 'PG with Meals Kharar',            'All meals included. Home-like atmosphere. Shared kitchen access. Near Rayat Bahra University.', 6500, 13000, 'Main Road, Kharar', 'Kharar', 30.7453, 76.6452, 'any'],
  ];

  const listingIds = [];
  for (const l of listings) {
    const [result] = await db.query(
      `INSERT IGNORE INTO listings
        (owner_id, title, description, price, deposit, address, city, lat, lng, gender, status, fraud_status)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'active', 'approved')`, l
    );
    listingIds.push(result.insertId);
  }
  console.log('✅ Listings seeded');

  // ─── 3. PHOTOS ──────────────────────────────────────────────
  // Using real Unsplash images (free, no login needed)
  const photoSets = [
    // listing index 0
    ['https://images.unsplash.com/photo-1555854877-bab0e564b8d5?w=800', 'https://images.unsplash.com/photo-1484154218962-a197022b5858?w=800'],
    // listing index 1
    ['https://images.unsplash.com/photo-1598928506311-c55ded91a20c?w=800', 'https://images.unsplash.com/photo-1560448204-e02f11c3d0e2?w=800'],
    // listing index 2
    ['https://images.unsplash.com/photo-1522708323590-d24dbb6b0267?w=800', 'https://images.unsplash.com/photo-1493809842364-78817add7ffb?w=800'],
    // listing index 3
    ['https://images.unsplash.com/photo-1540518614846-7eded433c457?w=800', 'https://images.unsplash.com/photo-1505693314120-0d443867891c?w=800'],
    // listing index 4
    ['https://images.unsplash.com/photo-1502672260266-1c1ef2d93688?w=800', 'https://images.unsplash.com/photo-1536376072261-38c75010e6c9?w=800'],
    // listing index 5
    ['https://images.unsplash.com/photo-1512918728675-ed5a9ecdebfd?w=800', 'https://images.unsplash.com/photo-1595526114035-0d45ed16cfbf?w=800'],
    // listing index 6
    ['https://images.unsplash.com/photo-1578683010236-d716f9a3f461?w=800', 'https://images.unsplash.com/photo-1631049307264-da0ec9d70304?w=800'],
    // listing index 7
    ['https://images.unsplash.com/photo-1556909114-f6e7ad7d3136?w=800', 'https://images.unsplash.com/photo-1507089947368-19c1da9775ae?w=800'],
    // listing index 8
    ['https://images.unsplash.com/photo-1464082354059-27db6ce50048?w=800', 'https://images.unsplash.com/photo-1549488344-1f9b8d2bd1f3?w=800'],
    // listing index 9
    ['https://images.unsplash.com/photo-1532323544230-7191fd51bc1b?w=800', 'https://images.unsplash.com/photo-1558618666-fcd25c85cd64?w=800'],
    //listing index 10
    
  ];

  for (let i = 0; i < listingIds.length; i++) {
    const lid = listingIds[i];
    if (!lid) continue;
    const photos = photoSets[i] || [];
    for (let j = 0; j < photos.length; j++) {
      await db.query(
        `INSERT IGNORE INTO listing_photos (listing_id, photo_url, is_primary)
         VALUES (?, ?, ?)`,
        [lid, photos[j], j === 0 ? 1 : 0]
      );
    }
  }
  console.log('✅ Photos seeded');

  // ─── 4. AMENITIES ───────────────────────────────────────────
  const amenities = [
    // wifi, ac, meals, laundry, parking, attached_washroom, geyser
    [1, 1, 0, 1, 0, 1, 1],  // listing 0 - Cozy PG PU
    [1, 0, 1, 1, 0, 0, 1],  // listing 1 - Girls PG
    [1, 1, 0, 1, 1, 1, 1],  // listing 2 - Boys Hostel
    [1, 0, 1, 0, 0, 0, 0],  // listing 3 - Mohali
    [1, 1, 1, 1, 1, 1, 1],  // listing 4 - Premium IT Park
    [1, 0, 1, 1, 0, 0, 1],  // listing 5 - GGDSD
    [1, 1, 1, 1, 1, 1, 1],  // listing 6 - Luxury Zirakpur
    [1, 0, 1, 1, 0, 0, 1],  // listing 7 - Girls Panchkula
    [0, 0, 0, 1, 0, 0, 0],  // listing 8 - Sharing Sector 37
    [1, 0, 1, 1, 0, 0, 1],  // listing 9 - PG with Meals
  ];

  for (let i = 0; i < listingIds.length; i++) {
    const lid = listingIds[i];
    if (!lid) continue;
    const [wifi, ac, meals, laundry, parking, attached_washroom, geyser] = amenities[i];
    await db.query(
      `INSERT IGNORE INTO amenities
        (listing_id, wifi, ac, meals, laundry, parking, attached_washroom, geyser)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
      [lid, wifi, ac, meals, laundry, parking, attached_washroom, geyser]
    );
  }
  console.log('✅ Amenities seeded');

  // ─── 5. REVIEWS ─────────────────────────────────────────────
  const reviews = [
    // listing_index, student_id, rating, body
    [0, 5, 5, 'Best PG near PU! Owner is very cooperative. Rooms are clean and spacious. Highly recommend!'],
    [0, 6, 4, 'Good location, WiFi is fast. Food not included but many dhabas nearby. Overall satisfied.'],
    [1, 7, 5, 'Very safe for girls. Warden aunty is strict but caring. Food is home-like.'],
    [2, 5, 4, 'AC rooms are worth the price. Study room is a great feature. Minor issue with water timing.'],
    [3, 6, 3, 'Budget option, value for money. Rooms are small but clean. Location is good for CU students.'],
    [4, 7, 5, 'Premium experience! High-speed internet, clean rooms, helpful staff. Worth every rupee.'],
    [5, 8, 4, 'Decent PG. Tiffin quality is good. Could improve the common bathroom maintenance.'],
    [6, 5, 5, 'Luxury at its best! Gym and rooftop are amazing. Slightly far from city but worth it.'],
    [7, 6, 4, 'Safe and secure. Good for girls. Market nearby is convenient for daily needs.'],
    [8, 7, 3, 'Very affordable. Rooms are basic but livable. Good for tight budget students.'],
    [9, 8, 4, 'Homely feel! Meals are excellent. Owner treats residents like family members.'],
  ];

  for (const [li, student_id, rating, body] of reviews) {
    const lid = listingIds[li];
    if (!lid) continue;
    await db.query(
      `INSERT IGNORE INTO reviews (listing_id, student_id, rating, body, verified_stay)
       VALUES (?, ?, ?, ?, 1)`,
      [lid, student_id, rating, body]
    );
  }
  console.log('✅ Reviews seeded');

  // ─── 6. MESSAGES ────────────────────────────────────────────
  const msgs = [
    // sender_id, receiver_id, listing_index, body
    [5, 1, 0, 'Hello! Is the room near PU still available? What is included in rent?'],
    [1, 5, 0, 'Yes it is available! Rent includes WiFi and maintenance. When would you like to visit?'],
    [5, 1, 0, 'This Sunday works for me. Can I come around 11 AM?'],
    [1, 5, 0, 'Sunday 11 AM is perfect. I will be there. Please bring your ID proof.'],

    [6, 2, 2, 'Hi! Is the Boys Hostel Sector 34 room still vacant?'],
    [2, 6, 2, 'Yes one room is available. AC double sharing at 9000 per person. Interested?'],
    [6, 2, 2, 'Yes interested. Can you share more photos?'],

    [7, 4, 6, 'Namaste! Luxury PG Zirakpur looks amazing. Is gym membership extra?'],
    [4, 7, 6, 'Gym is fully included in rent. No extra charges at all!'],

    [8, 3, 4, 'Hello, is the IT Park PG good for girls too? Is it co-ed?'],
    [3, 8, 4, 'Yes it is co-ed but separate floors for boys and girls. Very safe environment.'],
  ];

  for (const [sender, receiver, li, body] of msgs) {
    const lid = listingIds[li];
    await db.query(
      `INSERT IGNORE INTO messages (sender_id, receiver_id, listing_id, body)
       VALUES (?, ?, ?, ?)`,
      [sender, receiver, lid || null, body]
    );
  }
  console.log('✅ Messages seeded');

  console.log('\n🎉 All seed data inserted successfully!');
  console.log('─────────────────────────────────────');
  console.log('👤 Login as owner:   ramesh@owner.com  / password123');
  console.log('👤 Login as student: arjun@student.com / password123');
  console.log('─────────────────────────────────────');
  process.exit(0);
}

seed().catch((err) => {
  console.error('❌ Seed failed:', err.message);
  process.exit(1);
});