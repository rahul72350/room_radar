const db = require('../config/db');

// ─── GET ALL LISTINGS (with filters) ────────────────────────
const getListings = async (req, res) => {
  try {
    const {
      city, gender, min_price, max_price,
      wifi, ac, meals, laundry, parking,
      search, sort = 'newest'
    } = req.query;

    let conditions = [`l.status = 'active'`, `l.fraud_status = 'approved'`];
    let params = [];

    if (city)      { conditions.push(`l.city LIKE ?`);  params.push(`%${city}%`); }
    if (gender)    { conditions.push(`l.gender = ?`);   params.push(gender); }
    if (min_price) { conditions.push(`l.price >= ?`);   params.push(Number(min_price)); }
    if (max_price) { conditions.push(`l.price <= ?`);   params.push(Number(max_price)); }
    if (search) {
      conditions.push(`(l.title LIKE ? OR l.address LIKE ? OR l.city LIKE ?)`);
      params.push(`%${search}%`, `%${search}%`, `%${search}%`);
    }

    // Amenity filters — only JOIN amenities table when needed
    const amenityFilters = { wifi, ac, meals, laundry, parking };
    const needsAmenityJoin = Object.values(amenityFilters).some(v => v === '1');
    if (needsAmenityJoin) {
      for (const [key, val] of Object.entries(amenityFilters)) {
        if (val === '1') conditions.push(`a.${key} = 1`);
      }
    }

    const sortMap = {
      newest:     'l.created_at DESC',
      price_asc:  'l.price ASC',
      price_desc: 'l.price DESC',
      rating:     'l.avg_rating DESC',
    };
    const orderBy = sortMap[sort] || 'l.created_at DESC';

    const query = `
      SELECT
        l.*,
        u.name  AS owner_name,
        u.phone AS owner_phone,
        p.photo_url,
        a.wifi, a.ac, a.meals, a.laundry, a.parking,
        a.attached_washroom, a.geyser
      FROM listings l
      JOIN users u ON l.owner_id = u.id
      LEFT JOIN listing_photos p ON p.listing_id = l.id AND p.is_primary = 1
      LEFT JOIN amenities a ON a.listing_id = l.id
      WHERE ${conditions.join(' AND ')}
      ORDER BY ${orderBy}
    `;

    const [listings] = await db.query(query, params);
    res.json({ listings });

  } catch (err) {
    console.error('getListings error:', err.message);
    res.status(500).json({ message: 'Server error' });
  }
};

// ─── GET SINGLE LISTING ──────────────────────────────────────
const getListing = async (req, res) => {
  try {
    const { id } = req.params;

    const [[listing]] = await db.query(`
      SELECT
        l.*,
        u.name  AS owner_name,
        u.phone AS owner_phone,
        a.wifi, a.ac, a.meals, a.laundry, a.parking,
        a.attached_washroom, a.geyser
      FROM listings l
      JOIN users u ON l.owner_id = u.id
      LEFT JOIN amenities a ON a.listing_id = l.id
      WHERE l.id = ?
    `, [id]);

    if (!listing) return res.status(404).json({ message: 'Listing not found' });

    // Increment view count
    await db.query('UPDATE listings SET views = views + 1 WHERE id = ?', [id]);

    // Get all photos
    const [photos] = await db.query(
      'SELECT photo_url, is_primary FROM listing_photos WHERE listing_id = ? ORDER BY is_primary DESC',
      [id]
    );

    listing.photos   = photos.map(p => p.photo_url);
    listing.amenities = {
      wifi: !!listing.wifi, ac: !!listing.ac, meals: !!listing.meals,
      laundry: !!listing.laundry, parking: !!listing.parking,
      attached_washroom: !!listing.attached_washroom, geyser: !!listing.geyser,
    };

    res.json({ listing });

  } catch (err) {
    console.error('getListing error:', err.message);
    res.status(500).json({ message: 'Server error' });
  }
};

// ─── GET MY LISTINGS (owner) ─────────────────────────────────
const getMyListings = async (req, res) => {
  try {
    const [listings] = await db.query(`
      SELECT l.*, p.photo_url
      FROM listings l
      LEFT JOIN listing_photos p ON p.listing_id = l.id AND p.is_primary = 1
      WHERE l.owner_id = ?
      ORDER BY l.created_at DESC
    `, [req.user.id]);

    res.json({ listings });

  } catch (err) {
    console.error('getMyListings error:', err.message);
    res.status(500).json({ message: 'Server error' });
  }
};

// ─── CREATE LISTING ──────────────────────────────────────────
const createListing = async (req, res) => {
  try {
    if (req.user.role !== 'owner') {
      return res.status(403).json({ message: 'Owners only' });
    }

    const {
      title, description, price, deposit,
      address, city, gender,
      wifi, ac, meals, laundry, parking,
      attached_washroom, geyser,
      lat, lng
    } = req.body;

    if (!title || !price || !address) {
      return res.status(400).json({ message: 'Title, price and address are required' });
    }

    // Insert listing
    const [result] = await db.query(`
      INSERT INTO listings
        (owner_id, title, description, price, deposit, address, city,
         lat, lng, gender, status, fraud_status)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'active', 'pending')
    `, [
      req.user.id, title, description || null,
      Number(price), Number(deposit) || 0,
      address, city || 'Chandigarh',
      lat || null, lng || null,
      gender || 'any'
    ]);

    const listingId = result.insertId;

    // Insert amenities
    await db.query(`
      INSERT INTO amenities
        (listing_id, wifi, ac, meals, laundry, parking, attached_washroom, geyser)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?)
    `, [
      listingId,
      wifi === 'true' || wifi === true ? 1 : 0,
      ac   === 'true' || ac   === true ? 1 : 0,
      meals=== 'true' || meals=== true ? 1 : 0,
      laundry        === 'true' || laundry        === true ? 1 : 0,
      parking        === 'true' || parking        === true ? 1 : 0,
      attached_washroom === 'true' || attached_washroom === true ? 1 : 0,
      geyser         === 'true' || geyser         === true ? 1 : 0,
    ]);

    // Insert photos from Cloudinary
    if (req.files && req.files.length > 0) {
      for (let i = 0; i < req.files.length; i++) {
        await db.query(
          'INSERT INTO listing_photos (listing_id, photo_url, is_primary) VALUES (?, ?, ?)',
          [listingId, req.files[i].path, i === 0 ? 1 : 0]
        );
      }
    }

    res.status(201).json({ message: 'Listing created successfully', listingId });

  } catch (err) {
    console.error('createListing error:', err.message);
    res.status(500).json({ message: 'Server error' });
  }
};

// ─── DELETE LISTING ──────────────────────────────────────────
const deleteListing = async (req, res) => {
  try {
    const { id } = req.params;

    const [[listing]] = await db.query(
      'SELECT owner_id FROM listings WHERE id = ?', [id]
    );

    if (!listing) return res.status(404).json({ message: 'Listing not found' });

    if (listing.owner_id !== req.user.id) {
      return res.status(403).json({ message: 'Not authorized' });
    }

    await db.query('DELETE FROM listings WHERE id = ?', [id]);
    res.json({ message: 'Listing deleted' });

  } catch (err) {
    console.error('deleteListing error:', err.message);
    res.status(500).json({ message: 'Server error' });
  }
};

module.exports = {
  getListings,
  getListing,
  createListing,
  getMyListings,
  deleteListing,
};