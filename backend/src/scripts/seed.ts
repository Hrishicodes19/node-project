import mongoose from 'mongoose';
import bcrypt from 'bcryptjs';
import dotenv from 'dotenv';
import User, { UserRole } from '../models/User';
import Screen from '../models/Screen';
import Playlist from '../models/Playlist';

dotenv.config();

const MONGODB_URI = process.env.MONGODB_URI || 'mongodb://localhost:27017/screens-playlists';

async function seed() {
  try {
    console.log('🌱 Starting seed script...');

    // Connect to MongoDB
    await mongoose.connect(MONGODB_URI);
    console.log('✅ Connected to MongoDB');

    // Clear existing data (optional - comment out if you want to keep existing data)
    await User.deleteMany({});
    await Screen.deleteMany({});
    await Playlist.deleteMany({});
    console.log('🗑️  Cleared existing data');

    // Create users
    const hashedPassword = await bcrypt.hash('password123', 10);
    
    const adminUser = new User({
      email: 'admin@example.com',
      password: hashedPassword,
      role: UserRole.ADMIN
    });
    await adminUser.save();
    console.log('✅ Created ADMIN user: admin@example.com / password123');

    const editorUser = new User({
      email: 'editor@example.com',
      password: hashedPassword,
      role: UserRole.EDITOR
    });
    await editorUser.save();
    console.log('✅ Created EDITOR user: editor@example.com / password123');

    // Create screens
    const screens = [
      { name: 'Main Lobby Screen', isActive: true },
      { name: 'Conference Room A', isActive: true },
      { name: 'Conference Room B', isActive: false },
      { name: 'Reception Area', isActive: true },
      { name: 'Cafeteria Display', isActive: true },
      { name: 'Warehouse Screen', isActive: false }
    ];

    for (const screenData of screens) {
      const screen = new Screen(screenData);
      await screen.save();
    }
    console.log(`✅ Created ${screens.length} screens`);

    // Create playlists
    const playlists = [
      {
        name: 'Welcome Playlist',
        itemUrls: [
          'https://example.com/video1.mp4',
          'https://example.com/image1.jpg',
          'https://example.com/video2.mp4'
        ]
      },
      {
        name: 'Product Showcase',
        itemUrls: [
          'https://example.com/product1.mp4',
          'https://example.com/product2.jpg'
        ]
      },
      {
        name: 'Company News',
        itemUrls: [
          'https://example.com/news1.mp4',
          'https://example.com/news2.mp4',
          'https://example.com/news3.jpg',
          'https://example.com/news4.mp4',
          'https://example.com/news5.jpg'
        ]
      },
      {
        name: 'Empty Playlist',
        itemUrls: []
      }
    ];

    for (const playlistData of playlists) {
      const playlist = new Playlist(playlistData);
      await playlist.save();
    }
    console.log(`✅ Created ${playlists.length} playlists`);

    console.log('\n🎉 Seed script completed successfully!');
    console.log('\n📝 Login credentials:');
    console.log('   ADMIN: admin@example.com / password123');
    console.log('   EDITOR: editor@example.com / password123');
    
    await mongoose.disconnect();
    process.exit(0);
  } catch (error) {
    console.error('❌ Seed script error:', error);
    await mongoose.disconnect();
    process.exit(1);
  }
}

seed();

