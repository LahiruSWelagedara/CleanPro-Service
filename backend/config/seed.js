require('dotenv').config();
const mongoose = require('mongoose');
const User = require('../models/User');
const Service = require('../models/Service');
const Review = require('../models/Review');

const services = [
  { name: 'Deep Clean', description: 'A thorough top-to-bottom clean covering every corner, surface, and hidden space.', price: 149, duration: '4-6 hours', category: 'residential', icon: '🧹', image: 'https://images.unsplash.com/photo-1558618666-fcd25c85cd64?w=600&q=80', features: ['All rooms', 'Inside appliances', 'Windows', 'Baseboards', 'Cabinets inside'], popular: true },
  { name: 'Standard Clean', description: 'Regular maintenance cleaning to keep your home fresh and tidy.', price: 89, duration: '2-3 hours', category: 'residential', icon: '✨', image: 'https://images.unsplash.com/photo-1527515637462-cff94eecc1ac?w=600&q=80', features: ['Dusting', 'Vacuuming', 'Mopping', 'Bathroom sanitize', 'Kitchen wipe-down'], popular: false },
  { name: 'Office Cleaning', description: 'Professional commercial cleaning for offices and business premises.', price: 199, duration: '3-5 hours', category: 'commercial', icon: '🏢', image: 'https://images.unsplash.com/photo-1497366216548-37526070297c?w=600&q=80', features: ['Workstations', 'Meeting rooms', 'Restrooms', 'Kitchen area', 'Reception'], popular: true },
  { name: 'Sofa Express', description: 'Specialized upholstery cleaning using steam and eco-friendly solutions.', price: 79, duration: '1-2 hours', category: 'specialty', icon: '🛋️', image: 'https://images.unsplash.com/photo-1555041469-a586c61ea9bc?w=600&q=80', features: ['Stain removal', 'Odor elimination', 'Steam treatment', 'Fabric protection', 'Cushion cleaning'], popular: false },
  { name: 'Post-Construction', description: 'Heavy-duty cleaning after renovation or construction work.', price: 279, duration: '6-8 hours', category: 'specialty', icon: '🔨', image: 'https://images.unsplash.com/photo-1504307651254-35680f356dfd?w=600&q=80', features: ['Debris removal', 'Dust elimination', 'Window cleaning', 'Floor polishing', 'Paint splatters'], popular: false },
  { name: 'Carpet Cleaning', description: 'Hot water extraction for carpets and rugs.', price: 99, duration: '2-3 hours', category: 'specialty', icon: '🪣', image: 'https://images.unsplash.com/photo-1558618047-3c8c76ca7d13?w=600&q=80', features: ['Hot water extraction', 'Stain treatment', 'Deodorizing', 'Fast drying', 'All carpet types'], popular: true },
  { name: 'Move-In / Move-Out', description: 'Comprehensive cleaning when transitioning between homes.', price: 189, duration: '5-7 hours', category: 'residential', icon: '📦', image: 'https://images.unsplash.com/photo-1560185127-6ed189bf02f4?w=600&q=80', features: ['Empty property', 'All appliances', 'All cabinets', 'Deep bathroom', 'Wall spot-cleaning'], popular: false },
  { name: 'Window Cleaning', description: 'Streak-free interior and exterior window cleaning.', price: 69, duration: '1-3 hours', category: 'specialty', icon: '🪟', image: 'https://images.unsplash.com/photo-1609599006353-e629aaabfeae?w=600&q=80', features: ['Interior & exterior', 'Streak-free', 'Frames & sills', 'Screens cleaning', 'High-rise safe'], popular: false },
];

async function seed() {
  try {
    await mongoose.connect(process.env.MONGODB_URI);
    console.log('Connected to MongoDB');

    await Service.deleteMany({});
    await Service.insertMany(services);
    console.log(`✅ Seeded ${services.length} services`);

    await User.deleteMany({});

    // Admin account
    await User.create({
      name: 'CleanPro Admin',
      email: process.env.ADMIN_EMAIL || 'admin@cleanpro.com',
      password: process.env.ADMIN_PASSWORD || 'Admin@123',
      role: 'admin',
      phone: '+94771234567',
    });
    console.log('✅ Admin created → admin@cleanpro.com / Admin@123');

    // Demo customer
    await User.create({
      name: 'Demo Customer',
      email: 'customer@cleanpro.com',
      password: 'Customer@123',
      role: 'customer',
      phone: '+94779876543',
    });
    console.log('✅ Demo customer created → customer@cleanpro.com / Customer@123');

    // Create a demo review
    const demoService = await Service.findOne({ name: 'Deep Clean' });
    const demoUser = await User.findOne({ email: 'customer@cleanpro.com' });

    if (demoService && demoUser) {
        await Review.deleteMany({});
        await Review.create([
            {
                booking: new mongoose.Types.ObjectId(), // dummy booking id
                user: demoUser._id,
                service: demoService._id,
                serviceName: demoService.name,
                rating: 5,
                comment: "Absolutely phenomenal service! My living room has never looked this clean. The team was punctual and very professional.",
                customerName: demoUser.name,
                photos: ['https://images.unsplash.com/photo-1581578731548-c64695cc6954?w=400&q=80'],
                approved: true
            },
            {
                booking: new mongoose.Types.ObjectId(),
                user: demoUser._id,
                service: demoService._id,
                serviceName: "Office Cleaning",
                rating: 4,
                comment: "Great work on our office. They handled the sensitive equipment with care. Highly recommended for commercial spaces.",
                customerName: "Sarath Perera",
                photos: ['https://images.unsplash.com/photo-1497366216548-37526070297c?w=400&q=80'],
                approved: true
            }
        ]);
        console.log('✅ Sample reviews created');
    }

    await mongoose.disconnect();
    console.log('✅ Seeding complete!');
  } catch (err) {
    console.error('Seed error:', err);
    process.exit(1);
  }
}

seed();