import { PrismaClient } from '@prisma/client';
import * as bcrypt from 'bcrypt';

const prisma = new PrismaClient();

async function main() {
  console.log('🌱 Starting database seed...');

  // Create subscription plans
  const freePlan = await prisma.subscriptionPlan.upsert({
    where: { name: 'Free' },
    update: {},
    create: {
      name: 'Free',
      price: 0,
      durationDays: 0,
      features: ['SD sifatli kinolar', 'Reklama bilan'],
      isActive: true,
    },
  });

  const premiumPlan = await prisma.subscriptionPlan.upsert({
    where: { name: 'Premium' },
    update: {},
    create: {
      name: 'Premium',
      price: 49.99,
      durationDays: 30,
      features: ['HD sifatli kinolar', 'Reklamasiz', 'Yangi kinolar'],
      isActive: true,
    },
  });

  console.log('✅ Subscription plans created');

  // Create admin user
  const hashedPassword = await bcrypt.hash('admin123456', 10);
  const adminUser = await prisma.user.upsert({
    where: { email: 'admin@example.com' },
    update: {},
    create: {
      username: 'admin',
      email: 'admin@example.com',
      passwordHash: hashedPassword,
      role: 'ADMIN',
      profile: {
        create: {
          fullName: 'Admin Foydalanuvchi',
          country: 'Uzbekistan',
        },
      },
    },
  });

  console.log('✅ Admin user created');

  // Create test user
  const hashedUserPassword = await bcrypt.hash('user123456', 10);
  const testUser = await prisma.user.upsert({
    where: { email: 'user@example.com' },
    update: {},
    create: {
      username: 'alijon',
      email: 'user@example.com',
      passwordHash: hashedUserPassword,
      role: 'USER',
      profile: {
        create: {
          fullName: 'Aliyev Aliyjon',
          phone: '+998901234567',
          country: 'Uzbekistan',
        },
      },
    },
  });

  console.log('✅ Test user created');

  // Create categories
  const actionCategory = await prisma.category.upsert({
    where: { slug: 'action' },
    update: {},
    create: {
      name: 'Action',
      slug: 'action',
      description: 'Aksion kinolari',
    },
  });

  const adventureCategory = await prisma.category.upsert({
    where: { slug: 'adventure' },
    update: {},
    create: {
      name: 'Adventure',
      slug: 'adventure',
      description: 'Sarguzasht kinolari',
    },
  });

  const sciFiCategory = await prisma.category.upsert({
    where: { slug: 'sci-fi' },
    update: {},
    create: {
      name: 'Sci-Fi',
      slug: 'sci-fi',
      description: 'Fantastika kinolari',
    },
  });

  console.log('✅ Categories created');

  // Create sample movies
  const movie1 = await prisma.movie.upsert({
    where: { slug: 'qasoskorlar-abadiyat-jangi' },
    update: {},
    create: {
      title: "Qasoskorlar: Abadiyat Jangi",
      slug: 'qasoskorlar-abadiyat-jangi',
      description: "Qasoskorlar va ularning ittifoqchilari barcha avvalgi g'alabalaridan keyin ham Yerning eng katta xavfi bilan to'qnashishadi.",
      releaseYear: 2018,
      durationMinutes: 149,
      posterUrl: 'https://example.com/posters/infinity-war.jpg',
      rating: 8.5,
      subscriptionType: 'FREE',
      createdById: adminUser.id,
      categories: {
        create: [
          { categoryId: actionCategory.id },
          { categoryId: adventureCategory.id },
          { categoryId: sciFiCategory.id },
        ],
      },
      files: {
        create: [
          {
            fileUrl: 'https://example.com/movies/infinity-war-480p.mp4',
            quality: 'QUALITY_480P',
            language: 'uz',
          },
          {
            fileUrl: 'https://example.com/movies/infinity-war-720p.mp4',
            quality: 'QUALITY_720P',
            language: 'uz',
          },
        ],
      },
    },
  });

  const movie2 = await prisma.movie.upsert({
    where: { slug: 'qasoskorlar-yakuniy-oyin' },
    update: {},
    create: {
      title: "Qasoskorlar: Yakuniy o'yin",
      slug: 'qasoskorlar-yakuniy-oyin',
      description: "Qasoskorlar yakuniy janggaiga tayyorlashadi.",
      releaseYear: 2019,
      durationMinutes: 181,
      posterUrl: 'https://example.com/posters/endgame.jpg',
      rating: 8.7,
      subscriptionType: 'PREMIUM',
      createdById: adminUser.id,
      categories: {
        create: [
          { categoryId: actionCategory.id },
          { categoryId: adventureCategory.id },
        ],
      },
    },
  });

  console.log('✅ Sample movies created');

  // Create sample review
  await prisma.review.create({
    data: {
      userId: testUser.id,
      movieId: movie1.id,
      rating: 5,
      comment: 'Juda ajoyib film, ko\'rishni tavsiya etaman!',
    },
  });

  console.log('✅ Sample review created');

  // Add to favorites (check if already exists)
  const existingFavorite = await prisma.favorite.findUnique({
    where: {
      userId_movieId: {
        userId: testUser.id,
        movieId: movie1.id,
      },
    },
  });

  if (!existingFavorite) {
    await prisma.favorite.create({
      data: {
        userId: testUser.id,
        movieId: movie1.id,
      },
    });
    console.log('✅ Favorite added');
  } else {
    console.log('⚠️  Favorite already exists');
  }

  console.log('🎉 Database seeding completed!');
}

main()
  .catch((e) => {
    console.error('❌ Seeding failed:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
