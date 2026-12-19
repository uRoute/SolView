require('dotenv').config();
const mongoose = require('mongoose');
const connectDB = require('./config/db');
const User = require('./models/User');
const Product = require('./models/Product');
const Order = require('./models/Order');
const Review = require('./models/Review');
const CommunityPost = require('./models/CommunityPost');

function monthsAgo(months, dayOffset = 5) {
  const d = new Date();
  d.setMonth(d.getMonth() - months);
  d.setDate(Math.max(1, Math.min(28, d.getDate() - dayOffset)));
  return d;
}

async function seedData() {
  console.log('Clearing existing collections...');
  await Promise.all([
    User.deleteMany({}),
    Product.deleteMany({}),
    Order.deleteMany({}),
    Review.deleteMany({}),
    CommunityPost.deleteMany({}),
  ]);

  console.log('Creating users (Admin + Regular Creators/Users)...');
  const users = await User.create([
    {
      name: 'SolView Admin',
      username: 'admin',
      email: 'admin@solview.io',
      password: 'Admin123!',
      role: 'admin',
      plan: 'Agency',
      avatar: 'A',
      avatarColor: '#EF4444',
      bio: 'Platform administrator managing SolView creators, marketplace moderation, and payouts.',
      verified: true,
      status: 'active',
    },
    {
      name: 'KaiClips',
      username: 'kaiclips',
      email: 'kai@solview.io',
      password: 'User123!',
      role: 'user',
      plan: 'Pro',
      avatar: 'K',
      avatarColor: '#7C3AED',
      bio: 'Pro-level Valorant & CS2 clipper delivering viral-ready vertical edits with custom music sync.',
      verified: true,
      status: 'active',
    },
    {
      name: 'StreamSnips',
      username: 'streamsnips',
      email: 'streamsnips@solview.io',
      password: 'User123!',
      role: 'user',
      plan: 'Pro',
      avatar: 'S',
      avatarColor: '#06B6D4',
      bio: '24hr turnaround Twitch and YouTube clip studio.',
      verified: true,
      status: 'active',
    },
    {
      name: 'NovaEdits',
      username: 'novaedits',
      email: 'nova@solview.io',
      password: 'User123!',
      role: 'user',
      plan: 'Free',
      avatar: 'N',
      avatarColor: '#10B981',
      bio: 'Podcast highlight reels and IRL funny moments tailored for TikTok and Reels.',
      verified: false,
      status: 'active',
    },
    {
      name: 'VortexClip',
      username: 'vortexclip',
      email: 'vortex@solview.io',
      password: 'User123!',
      role: 'user',
      plan: 'Agency',
      avatar: 'V',
      avatarColor: '#F59E0B',
      bio: 'Sports stream highlights, hype montages, and sponsor-ready edits.',
      verified: true,
      status: 'active',
    },
    {
      name: 'PodSnap',
      username: 'podsnap',
      email: 'podsnap@solview.io',
      password: 'User123!',
      role: 'user',
      plan: 'Pro',
      avatar: 'P',
      avatarColor: '#EF4444',
      bio: 'Short-form podcast clips that grow audiences across every social platform.',
      verified: true,
      status: 'active',
    },
    {
      name: 'ProClipper',
      username: 'proclipper',
      email: 'proclipper@solview.io',
      password: 'User123!',
      role: 'user',
      plan: 'Pro',
      avatar: 'Pr',
      avatarColor: '#8B5CF6',
      bio: 'Educator teaching modern retention editing and clipping businesses.',
      verified: true,
      status: 'active',
    },
    {
      name: 'HypeHub',
      username: 'hypehub',
      email: 'hypehub@solview.io',
      password: 'User123!',
      role: 'user',
      plan: 'Free',
      avatar: 'H',
      avatarColor: '#EC4899',
      bio: 'Private Discord community for aspiring clippers with weekly critiques.',
      verified: false,
      status: 'active',
    },
    {
      name: 'SportReelz',
      username: 'sportreel',
      email: 'sportreel@solview.io',
      password: 'User123!',
      role: 'user',
      plan: 'Agency',
      avatar: 'Sr',
      avatarColor: '#14B8A6',
      bio: 'Premium sports highlight reels for athletes, streamers, and teams.',
      verified: true,
      status: 'active',
    },
    {
      name: 'Alex Morgan',
      username: 'alexm',
      email: 'alex@solview.io',
      password: 'User123!',
      role: 'user',
      plan: 'Free',
      avatar: 'A',
      avatarColor: '#06B6D4',
      bio: 'Variety Twitch streamer looking for top-tier clippers.',
      verified: false,
      status: 'active',
    },
  ]);

  const byUsername = Object.fromEntries(users.map((u) => [u.username, u]));

  console.log('Creating marketplace products...');
  const products = await Product.create([
    {
      title: 'FPS Clip Package',
      description: 'Pro-level Valorant & CS2 clips with custom music sync, kinetic captions, and viral retention hooks.',
      creator: byUsername.kaiclips._id,
      type: 'Service',
      category: 'Gaming Clips',
      tag: 'Gaming Clips',
      tagColor: 'purple',
      price: 49,
      period: '/mo',
      deliverables: ['15 vertical 9:16 clips / month', 'Custom animated captions', 'Sound design & beat sync', '24-hour priority turnaround'],
      turnaround: '24 hours',
      status: 'active',
      featured: true,
      salesCount: 89,
      rating: 4.9,
      reviewsCount: 2,
    },
    {
      title: 'Clipping Masterclass',
      description: 'Complete 6-hour video course teaching how to hook viewers in 1.5 seconds, edit fast, and land retainer clients.',
      creator: byUsername.kaiclips._id,
      type: 'Course',
      category: 'Courses',
      tag: 'Course',
      tagColor: 'purple',
      price: 99,
      period: '/once',
      deliverables: ['6 hours HD lessons', 'Premiere & CapCut templates', 'Client outreach scripts', 'Lifetime updates'],
      turnaround: 'Instant Access',
      status: 'active',
      featured: false,
      salesCount: 43,
      rating: 4.8,
      reviewsCount: 1,
    },
    {
      title: 'Clipper Community VIP',
      description: 'Private community for editors and clippers featuring weekly VOD critiques, SFX packs, and job board leads.',
      creator: byUsername.kaiclips._id,
      type: 'Community',
      category: 'Communities',
      tag: 'Community',
      tagColor: 'pink',
      price: 15,
      period: '/mo',
      deliverables: ['Private Discord channels', 'Weekly clip breakdown calls', 'Exclusive SFX & LUT vault', 'Direct creator job board'],
      turnaround: 'Instant Invite',
      status: 'active',
      featured: false,
      salesCount: 156,
      rating: 4.7,
      reviewsCount: 1,
    },
    {
      title: 'IRL Highlight Reel Draft',
      description: 'High-energy IRL stream highlight compilations crafted for YouTube Shorts and TikTok.',
      creator: byUsername.kaiclips._id,
      type: 'Service',
      category: 'IRL',
      tag: 'IRL',
      tagColor: 'green',
      price: 19,
      period: '/clip',
      deliverables: ['1 polished 60s highlight clip', 'Subtitles & memes', 'Thumbnail frame'],
      turnaround: '48 hours',
      status: 'draft',
      featured: false,
      salesCount: 0,
      rating: 0,
      reviewsCount: 0,
    },
    {
      title: 'Variety Stream Snips',
      description: '24hr turnaround. Twitch and YouTube optimized clips with dynamic captions and viral opening hooks.',
      creator: byUsername.streamsnips._id,
      type: 'Service',
      category: 'Gaming Clips',
      tag: 'Variety Streams',
      tagColor: 'cyan',
      price: 29,
      period: '/mo',
      deliverables: ['10 clips per month', 'Multi-platform export (TikTok, Reels, Shorts)', 'Custom branded intro/outro'],
      turnaround: '24 hours',
      status: 'active',
      featured: true,
      salesCount: 124,
      rating: 5.0,
      reviewsCount: 1,
    },
    {
      title: 'Podcast & IRL Viral Edits',
      description: 'Podcast highlight reels, IRL funny moments, and reaction clips edited specifically for TikTok growth.',
      creator: byUsername.novaedits._id,
      type: 'Service',
      category: 'IRL',
      tag: 'IRL & Podcast',
      tagColor: 'green',
      price: 19,
      period: '/clip',
      deliverables: ['Speaker tracking crop', 'Hormozi-style dynamic captions', 'B-roll overlays'],
      turnaround: '24–36 hours',
      status: 'active',
      featured: true,
      salesCount: 74,
      rating: 4.8,
      reviewsCount: 1,
    },
    {
      title: 'Sports Hype Montages',
      description: 'Sports stream highlights, hype montages, and sponsor-ready vertical content with crisp speed ramps.',
      creator: byUsername.vortexclip._id,
      type: 'Service',
      category: 'Sports',
      tag: 'Sports Clips',
      tagColor: 'orange',
      price: 35,
      period: '/mo',
      deliverables: ['12 sports clips / month', 'Velocity & speed ramp edits', '4K 60fps export'],
      turnaround: '24 hours',
      status: 'active',
      featured: true,
      salesCount: 61,
      rating: 4.7,
      reviewsCount: 1,
    },
    {
      title: 'PodSnap Growth Retainer',
      description: 'Short-form podcast clips that grow your audience across YouTube Shorts, Instagram Reels, and X.',
      creator: byUsername.podsnap._id,
      type: 'Service',
      category: 'Podcasts',
      tag: 'Podcasts',
      tagColor: 'red',
      price: 39,
      period: '/mo',
      deliverables: ['20 podcast clips / month', 'Audio mastering & noise removal', 'Title & hook optimization'],
      turnaround: '48 hours',
      status: 'active',
      featured: false,
      salesCount: 92,
      rating: 4.9,
      reviewsCount: 1,
    },
    {
      title: 'Zero to Pro Clipper Bootcamp',
      description: 'Learn professional clipping from scratch. 6-hour video course covering pacing, audio mixing, and pricing.',
      creator: byUsername.proclipper._id,
      type: 'Course',
      category: 'Courses',
      tag: 'Course',
      tagColor: 'purple',
      price: 99,
      period: '/once',
      deliverables: ['42 bite-sized modules', 'Downloadable raw VOD practice files', 'Certificate & portfolio review'],
      turnaround: 'Instant Access',
      status: 'active',
      featured: false,
      salesCount: 110,
      rating: 4.8,
      reviewsCount: 1,
    },
    {
      title: 'HypeHub Clipper Collective',
      description: 'Private Discord community for aspiring clippers. Weekly live critiques, presets, and creator collaborations.',
      creator: byUsername.hypehub._id,
      type: 'Community',
      category: 'Communities',
      tag: 'Community',
      tagColor: 'pink',
      price: 15,
      period: '/mo',
      deliverables: ['Weekly live feedback', 'Preset & sound pack drops', 'Networking with 800+ clippers'],
      turnaround: 'Instant Invite',
      status: 'active',
      featured: false,
      salesCount: 185,
      rating: 4.6,
      reviewsCount: 0,
    },
    {
      title: 'Pro Athlete Highlight Reels',
      description: 'Premium sports highlight reels for athletes, esports rosters, and pro teams.',
      creator: byUsername.sportreel._id,
      type: 'Service',
      category: 'Highlights',
      tag: 'Highlights',
      tagColor: 'teal',
      price: 59,
      period: '/mo',
      deliverables: ['Recruiting & sponsor highlight reels', 'Color grading & motion graphics', 'Unlimited revisions'],
      turnaround: '48 hours',
      status: 'active',
      featured: false,
      salesCount: 47,
      rating: 4.9,
      reviewsCount: 0,
    },
  ]);

  console.log('Creating historical orders across last 6 months...');
  const orderSeeds = [
    { buyer: byUsername.alexm, product: products[0], monthsBack: 5, feeRate: 0.03, notes: 'Valorant ranked montage clips' },
    { buyer: byUsername.streamsnips, product: products[1], monthsBack: 5, feeRate: 0.03, notes: 'Enrolling team editors' },
    { buyer: byUsername.novaedits, product: products[0], monthsBack: 4, feeRate: 0.03, notes: 'CS2 highlights' },
    { buyer: byUsername.vortexclip, product: products[1], monthsBack: 4, feeRate: 0.03, notes: 'Masterclass purchase' },
    { buyer: byUsername.podsnap, product: products[2], monthsBack: 4, feeRate: 0.03, notes: 'Joining VIP community' },
    { buyer: byUsername.alexm, product: products[4], monthsBack: 3, feeRate: 0.03, notes: 'Weekly Twitch stream clips' },
    { buyer: byUsername.sportreel, product: products[1], monthsBack: 3, feeRate: 0.03, notes: 'Course access' },
    { buyer: byUsername.hypehub, product: products[0], monthsBack: 2, feeRate: 0.03, notes: 'Monthly FPS clip bundle' },
    { buyer: byUsername.alexm, product: products[5], monthsBack: 2, feeRate: 0.1, notes: 'Podcast episode #14 clips' },
    { buyer: byUsername.proclipper, product: products[6], monthsBack: 2, feeRate: 0.01, notes: 'Sports tournament recap' },
    { buyer: byUsername.alexm, product: products[0], monthsBack: 1, feeRate: 0.03, notes: 'Renewal for FPS clips' },
    { buyer: byUsername.podsnap, product: products[1], monthsBack: 1, feeRate: 0.03, notes: 'Masterclass bundle' },
    { buyer: byUsername.novaedits, product: products[7], monthsBack: 1, feeRate: 0.03, notes: 'Podcast growth retainer' },
    { buyer: byUsername.alexm, product: products[2], monthsBack: 0, feeRate: 0.03, notes: 'Community VIP access' },
    { buyer: byUsername.vortexclip, product: products[0], monthsBack: 0, feeRate: 0.03, notes: 'Esports hype reel' },
    { buyer: byUsername.sportreel, product: products[8], monthsBack: 0, feeRate: 0.03, notes: 'Bootcamp enrollment' },
    { buyer: byUsername.kaiclips, product: products[4], monthsBack: 0, feeRate: 0.03, notes: 'Cross-collab clips' },
  ];

  for (let i = 0; i < orderSeeds.length; i++) {
    const item = orderSeeds[i];
    const amount = item.product.price;
    const platformFee = Number((amount * item.feeRate).toFixed(2));
    const netAmount = Number((amount - platformFee).toFixed(2));
    const createdAt = monthsAgo(item.monthsBack, (i % 10) + 1);

    await Order.create({
      buyer: item.buyer._id,
      seller: item.product.creator,
      product: item.product._id,
      productTitleSnapshot: item.product.title,
      amount,
      platformFeeRate: item.feeRate,
      platformFee,
      netAmount,
      status: 'completed',
      notes: item.notes,
      createdAt,
      updatedAt: createdAt,
    });
  }

  console.log('Creating reviews...');
  await Review.create([
    {
      product: products[0]._id,
      user: byUsername.alexm._id,
      rating: 5,
      comment: 'Insane beat sync and pacing! My Valorant Shorts jumped from 2k to 140k views.',
    },
    {
      product: products[0]._id,
      user: byUsername.novaedits._id,
      rating: 5,
      comment: 'Super fast 24h delivery and super clean captions. Worth every dollar.',
    },
    {
      product: products[1]._id,
      user: byUsername.streamsnips._id,
      rating: 5,
      comment: 'Best clipping course out there. The client outreach scripts alone paid for it 10x.',
    },
    {
      product: products[4]._id,
      user: byUsername.alexm._id,
      rating: 5,
      comment: 'StreamSnips nails every punchline and delivers ahead of schedule.',
    },
    {
      product: products[5]._id,
      user: byUsername.alexm._id,
      rating: 5,
      comment: 'Our podcast clips finally look studio-grade on TikTok.',
    },
  ]);

  console.log('Creating community posts...');
  await CommunityPost.create([
    {
      author: byUsername.admin._id,
      title: 'Welcome to SolView 2.0 — Full Marketplace & Role Controls Live!',
      content: 'Creators can now list clip packages, courses, and communities, track live revenue analytics, and engage with buyers directly. Admins can verify top creators and moderate listings from the Admin Panel.',
      category: 'Announcement',
      likes: [byUsername.kaiclips._id, byUsername.streamsnips._id, byUsername.alexm._id],
      pinned: true,
    },
    {
      author: byUsername.kaiclips._id,
      title: 'How I boosted 3-second retention from 54% to 79% on gaming clips',
      content: 'Start immediately on the audio peak or kill-feed flash, add a subtle zoom punch at 0.4s, and keep captions in the upper-middle safe zone so TikTok UI never covers them.',
      category: 'Tip',
      likes: [byUsername.novaedits._id, byUsername.alexm._id],
      pinned: false,
    },
    {
      author: byUsername.streamsnips._id,
      title: 'New 24-hour Variety Stream clip slots open for this month',
      content: 'Just wrapped a 30-clip sprint for a 100k Twitch creator. Have 3 retainer slots open for anyone needing daily Shorts & Reels!',
      category: 'Showcase',
      likes: [byUsername.kaiclips._id],
      pinned: false,
    },
  ]);

  console.log('Seed completed successfully!');
  console.log('-------------------------------------------');
  console.log('Demo Admin: admin@solview.io / Admin123!');
  console.log('Demo User:  kai@solview.io   / User123!');
  console.log('Demo Buyer: alex@solview.io  / User123!');
  console.log('-------------------------------------------');
}

if (require.main === module) {
  connectDB()
    .then(seedData)
    .then(() => mongoose.connection.close())
    .then(() => process.exit(0))
    .catch((err) => {
      console.error('Seed error:', err);
      process.exit(1);
    });
}

module.exports = seedData;
