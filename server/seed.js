import mongoose from 'mongoose';
import dotenv from 'dotenv';
import User from './models/User.js';
import Product from './models/Product.js';

dotenv.config();

const seedData = async () => {
  try {
    await mongoose.connect(process.env.MONGO_URI);
    console.log('✅ Connected to MongoDB');

    // Clear existing data
    await User.deleteMany({});
    await Product.deleteMany({});
    console.log('🗑️  Cleared existing data');

    // Create admin user
    const adminUser = await User.create({
      username: 'Admin',
      email: 'admin@shopez.com',
      password: 'admin123',
      usertype: 'ADMIN',
    });

    // Create regular user
    const regularUser = await User.create({
      username: 'John Doe',
      email: 'john@example.com',
      password: 'user123',
      usertype: 'USER',
    });

    console.log('👤 Users created');

    // Sample products
    const products = [
      {
        title: 'Classic White Sneakers',
        description: 'Premium leather white sneakers with cushioned sole. Perfect for everyday wear with any outfit. Features breathable lining and durable rubber outsole.',
        mainImg: 'https://images.unsplash.com/photo-1549298916-b41d501d3772?w=600',
        carousel: [
          'https://images.unsplash.com/photo-1549298916-b41d501d3772?w=600',
          'https://images.unsplash.com/photo-1525966222134-fcfa99b8ae77?w=600',
          'https://images.unsplash.com/photo-1460353581641-37baddab0fa2?w=600',
        ],
        sizes: ['6', '7', '8', '9', '10', '11'],
        category: 'Footwear',
        gender: 'Unisex',
        price: 4999,
        discount: 20,
        stock: 50,
      },
      {
        title: 'Slim Fit Denim Jacket',
        description: 'Stylish slim-fit denim jacket in classic blue wash. Features button closure, two chest pockets, and side pockets. Made from premium stretch denim for comfort.',
        mainImg: 'https://images.unsplash.com/photo-1576995853123-5a10305d93c0?w=600',
        carousel: [
          'https://images.unsplash.com/photo-1576995853123-5a10305d93c0?w=600',
          'https://images.unsplash.com/photo-1551537482-f2075a1d41f2?w=600',
        ],
        sizes: ['S', 'M', 'L', 'XL', 'XXL'],
        category: 'Jackets',
        gender: 'Men',
        price: 3499,
        discount: 15,
        stock: 30,
      },
      {
        title: 'Floral Summer Dress',
        description: 'Beautiful floral print summer dress with a flattering A-line silhouette. Lightweight and breathable fabric perfect for warm weather. Features adjustable straps and side pockets.',
        mainImg: 'https://images.unsplash.com/photo-1572804013309-59a88b7e92f1?w=600',
        carousel: [
          'https://images.unsplash.com/photo-1572804013309-59a88b7e92f1?w=600',
          'https://images.unsplash.com/photo-1595777457583-95e059d581b8?w=600',
        ],
        sizes: ['XS', 'S', 'M', 'L', 'XL'],
        category: 'Dresses',
        gender: 'Women',
        price: 2799,
        discount: 25,
        stock: 40,
      },
      {
        title: 'Premium Cotton T-Shirt',
        description: 'Ultra-soft 100% organic cotton crew neck t-shirt. Pre-shrunk fabric with reinforced shoulder seams. Available in a range of vibrant colors.',
        mainImg: 'https://images.unsplash.com/photo-1521572163474-6864f9cf17ab?w=600',
        carousel: [
          'https://images.unsplash.com/photo-1521572163474-6864f9cf17ab?w=600',
          'https://images.unsplash.com/photo-1583743814966-8936f5b7be1a?w=600',
        ],
        sizes: ['S', 'M', 'L', 'XL', 'XXL'],
        category: 'T-Shirts',
        gender: 'Men',
        price: 999,
        discount: 10,
        stock: 100,
      },
      {
        title: 'Running Performance Shoes',
        description: 'High-performance running shoes with responsive cushioning and breathable mesh upper. Features lightweight design with excellent arch support for long-distance comfort.',
        mainImg: 'https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=600',
        carousel: [
          'https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=600',
          'https://images.unsplash.com/photo-1606107557195-0e29a4b5b4aa?w=600',
        ],
        sizes: ['7', '8', '9', '10', '11', '12'],
        category: 'Footwear',
        gender: 'Men',
        price: 6999,
        discount: 30,
        stock: 25,
      },
      {
        title: 'Elegant Silk Blouse',
        description: 'Luxurious silk blouse with a relaxed fit and elegant drape. Features pearl button closure and French cuffs. Perfect for office wear or evening occasions.',
        mainImg: 'https://images.unsplash.com/photo-1564257631407-4deb1f99d992?w=600',
        carousel: [
          'https://images.unsplash.com/photo-1564257631407-4deb1f99d992?w=600',
        ],
        sizes: ['XS', 'S', 'M', 'L'],
        category: 'Tops',
        gender: 'Women',
        price: 3299,
        discount: 0,
        stock: 20,
      },
      {
        title: 'Casual Chino Pants',
        description: 'Comfortable slim-fit chino pants in khaki. Made from stretch cotton twill for all-day comfort. Features zip fly, button closure, and deep pockets.',
        mainImg: 'https://images.unsplash.com/photo-1473966968600-fa801b869a1a?w=600',
        carousel: [
          'https://images.unsplash.com/photo-1473966968600-fa801b869a1a?w=600',
        ],
        sizes: ['28', '30', '32', '34', '36'],
        category: 'Pants',
        gender: 'Men',
        price: 2499,
        discount: 20,
        stock: 45,
      },
      {
        title: 'Kids Rainbow Hoodie',
        description: 'Fun and colorful rainbow hoodie for kids. Made from soft fleece-lined cotton blend. Features kangaroo pocket, adjustable drawstring hood, and ribbed cuffs.',
        mainImg: 'https://images.unsplash.com/photo-1519238263530-99bdd11df2ea?w=600',
        carousel: [
          'https://images.unsplash.com/photo-1519238263530-99bdd11df2ea?w=600',
        ],
        sizes: ['4-5Y', '6-7Y', '8-9Y', '10-11Y', '12-13Y'],
        category: 'Hoodies',
        gender: 'Kids',
        price: 1499,
        discount: 10,
        stock: 60,
      },
      {
        title: 'Leather Crossbody Bag',
        description: 'Genuine leather crossbody bag with adjustable strap. Features multiple compartments, zip closure, and antique brass hardware. Compact yet spacious enough for daily essentials.',
        mainImg: 'https://images.unsplash.com/photo-1548036328-c9fa89d128fa?w=600',
        carousel: [
          'https://images.unsplash.com/photo-1548036328-c9fa89d128fa?w=600',
        ],
        sizes: ['One Size'],
        category: 'Bags',
        gender: 'Women',
        price: 4499,
        discount: 15,
        stock: 15,
      },
      {
        title: 'Aviator Sunglasses',
        description: 'Classic aviator sunglasses with UV400 protection lenses and lightweight metal frame. Features adjustable nose pads and spring hinges for comfortable fit.',
        mainImg: 'https://images.unsplash.com/photo-1572635196237-14b3f281503f?w=600',
        carousel: [
          'https://images.unsplash.com/photo-1572635196237-14b3f281503f?w=600',
        ],
        sizes: ['One Size'],
        category: 'Accessories',
        gender: 'Unisex',
        price: 1999,
        discount: 5,
        stock: 70,
      },
      {
        title: 'Yoga Leggings',
        description: 'High-waisted yoga leggings with four-way stretch fabric. Features moisture-wicking technology, hidden waistband pocket, and flatlock seams to prevent chafing.',
        mainImg: 'https://images.unsplash.com/photo-1506629082955-511b1aa562c8?w=600',
        carousel: [
          'https://images.unsplash.com/photo-1506629082955-511b1aa562c8?w=600',
        ],
        sizes: ['XS', 'S', 'M', 'L', 'XL'],
        category: 'Activewear',
        gender: 'Women',
        price: 1899,
        discount: 20,
        stock: 55,
      },
      {
        title: 'Wool Blend Overcoat',
        description: 'Sophisticated wool blend overcoat in charcoal grey. Features notch lapels, double-breasted button closure, and satin-lined interior. Perfect for formal and smart-casual occasions.',
        mainImg: 'https://images.unsplash.com/photo-1539533018447-63fcce2678e3?w=600',
        carousel: [
          'https://images.unsplash.com/photo-1539533018447-63fcce2678e3?w=600',
        ],
        sizes: ['S', 'M', 'L', 'XL', 'XXL'],
        category: 'Jackets',
        gender: 'Men',
        price: 8999,
        discount: 10,
        stock: 12,
      },
    ];

    await Product.insertMany(products);
    console.log(`📦 ${products.length} products created`);

    console.log('\n🎉 Seed completed successfully!');
    console.log('\n📋 Login Credentials:');
    console.log('   Admin: admin@shopez.com / admin123');
    console.log('   User:  john@example.com / user123');

    process.exit(0);
  } catch (error) {
    console.error('❌ Seed Error:', error.message);
    process.exit(1);
  }
};

seedData();
