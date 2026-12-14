// Idempotent seed: safe to run more than once.
require('dotenv').config();
const bcrypt = require('bcrypt');
const { sequelize, User, RoomType, Room, FoodCategory, FoodItem } = require('../models');

// Demo photos are hotlinked from Unsplash. Replace them with your own Cloudinary uploads from the admin dashboard.
const img = (id) => ({ url: `https://images.unsplash.com/${id}?auto=format&fit=crop&w=1200&q=75`, publicId: null });

const TYPES = [
  ['Standard', 'Comfortable, well-appointed rooms for short stays.'],
  ['Deluxe', 'More space, better views and a dedicated work area.'],
  ['Suite', 'Separate living area for longer stays and special occasions.'],
  ['Family', 'Room for the whole family, with extra beds.'],
];

const ROOMS = [
  ['Garden Standard', '101', 'Standard', 85, 2, '1 Queen bed', ['WiFi', 'Air conditioning', 'TV', 'Breakfast included'], 'photo-1631049307264-da0ec9d70304', false],
  ['Courtyard Twin', '102', 'Standard', 80, 2, '2 Single beds', ['WiFi', 'Air conditioning', 'TV'], 'photo-1590490360182-c33d57733427', false],
  ['Deluxe King', '201', 'Deluxe', 130, 2, '1 King bed', ['WiFi', 'Air conditioning', 'Mini bar', 'Work desk', 'Balcony'], 'photo-1618773928121-c32242e63f39', true],
  ['Deluxe Terrace', '202', 'Deluxe', 145, 3, '1 King bed + sofa bed', ['WiFi', 'Air conditioning', 'Mini bar', 'Private terrace'], 'photo-1611892440504-42a792e24d32', true],
  ['Palmgrove Suite', '301', 'Suite', 240, 4, '1 King bed + lounge', ['WiFi', 'Air conditioning', 'Mini bar', 'Bathtub', 'Lounge area', 'Breakfast included'], 'photo-1582719478250-c89cae4dc85b', true],
  ['Family Haven', '302', 'Family', 190, 5, '1 King + 2 Single beds', ['WiFi', 'Air conditioning', 'TV', 'Kitchenette', 'Breakfast included'], 'photo-1566073771259-6a8506099945', false],
];

const MENU = {
  Breakfast: [['Pancake Stack', 'Buttermilk pancakes, maple syrup and fresh berries.', 9, 'photo-1567620905732-2d1ec7ab7445'], ['Full English', 'Eggs, sausage, beans, grilled tomato and toast.', 12, 'photo-1504674900247-0877df9cc836']],
  Lunch: [['Garden Salad Bowl', 'Seasonal greens, avocado, cherry tomatoes and house dressing.', 11, 'photo-1546069901-ba9599a7e63c'], ['Wood-fired Pizza', 'Tomato, mozzarella and basil on a thin crust.', 14, 'photo-1565299624946-b28f40a0ae38']],
  Dinner: [['Grilled Chicken Plate', 'Herb-marinated chicken, roasted vegetables and rice.', 18, 'photo-1504674900247-0877df9cc836']],
  Drinks: [['Fresh Fruit Cooler', 'Blended seasonal fruit over ice.', 5, 'photo-1544145945-f90425340c7e']],
  Snacks: [['Loaded Fries', 'Crisp fries with cheese and spring onion.', 7, 'photo-1565299624946-b28f40a0ae38']],
  Desserts: [['Glazed Doughnuts', 'Three freshly glazed doughnuts.', 6, 'photo-1551024601-bec78aea704b']],
};

async function run() {
  const email = (process.env.ADMIN_EMAIL || 'admin@hotel.com').toLowerCase();
  const [admin, madeAdmin] = await User.findOrCreate({
    where: { email },
    defaults: {
      name: process.env.ADMIN_NAME || 'Hotel Admin',
      passwordHash: await bcrypt.hash(process.env.ADMIN_PASSWORD || 'ChangeMe123!', 12),
      role: 'ADMIN',
    },
  });
  console.log(madeAdmin ? `Created admin: ${admin.email}` : `Admin exists: ${admin.email}`);

  const types = {};
  for (const [name, description] of TYPES) {
    types[name] = (await RoomType.findOrCreate({ where: { name }, defaults: { description } }))[0];
  }
  for (const [name, roomNumber, type, price, max, beds, amenities, photo, featured] of ROOMS) {
    await Room.findOrCreate({
      where: { roomNumber },
      defaults: {
        name, typeId: types[type].id, pricePerNight: price, maxOccupancy: max, bedConfiguration: beds, amenities, featured,
        description: `${name} is a ${type.toLowerCase()} room with ${beds.toLowerCase()}, designed for a calm, comfortable stay.`,
        images: [img(photo)],
      },
    });
  }

  let order = 0;
  for (const [catName, items] of Object.entries(MENU)) {
    const [cat] = await FoodCategory.findOrCreate({ where: { name: catName }, defaults: { sortOrder: order++ } });
    for (const [name, description, price, photo] of items) {
      await FoodItem.findOrCreate({ where: { name, categoryId: cat.id }, defaults: { description, price, imageUrl: img(photo).url } });
    }
  }
  console.log('Seed complete.');
  await sequelize.close();
}

run().catch((e) => {
  console.error('Seed failed:', e);
  process.exit(1);
});
