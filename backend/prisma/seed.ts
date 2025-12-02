import { PrismaClient } from '@prisma/client';
import { hashPassword } from '../src/lib/password';

const prisma = new PrismaClient();

async function main() {
  console.log('🌱 Starting database seed...');

  // Clean existing data (optional - uncomment if needed)
  // await prisma.user.deleteMany();
  // await prisma.template.deleteMany();

  // 1. Create Admin User
  console.log('Creating admin user...');
  const admin = await prisma.user.create({
    data: {
      email: 'admin@fluxai.pro',
      passwordHash: await hashPassword('admin123'),
      username: 'admin',
      firstName: 'Admin',
      lastName: 'User',
      role: 'ADMIN',
      credits: 10000,
      isEmailVerified: true,
    },
  });
  console.log(`✅ Admin created: ${admin.email}`);

  // 2. Create Test Users
  console.log('Creating test users...');
  const testUsers: any[] = [];
  for (let i = 1; i <= 5; i++) {
    const user = await prisma.user.create({
      data: {
        email: `user${i}@test.com`,
        passwordHash: await hashPassword('test123'),
        username: `user${i}`,
        firstName: `Test`,
        lastName: `User ${i}`,
        role: 'USER',
        credits: 100,
        isEmailVerified: false,
      },
    });
    testUsers.push(user);
    console.log(`✅ User created: ${user.email}`);
  }

  // 3. Create Default Template Presets
  console.log('Creating template presets...');

  const templates = [
    {
      name: 'Dune Desert Scene',
      description: 'Epic desert landscape inspired by Dune',
      category: 'LANDSCAPE',
      isPublic: true,
      isPreset: true,
      userId: admin.id,
      provider: 'FLUX',
      tags: ['desert', 'landscape', 'dune', 'cinematic', 'epic'],
      config: {
        scene: {
          type: 'landscape',
          setting: 'desert',
          timeOfDay: 'golden hour',
          weather: 'clear',
        },
        environment: {
          location: 'vast desert dunes',
          atmosphere: 'epic, mysterious',
          details: ['sand dunes', 'spice clouds', 'distant mountains'],
        },
        lighting: {
          type: 'natural',
          intensity: 'dramatic',
          direction: 'low angle',
          colorTemp: 'warm orange',
        },
        camera: {
          angle: 'wide angle',
          distance: 'far',
          lens: '24mm',
          composition: 'rule of thirds',
        },
        subjects: [
          {
            type: 'person',
            description: 'lone figure in stillsuit',
            position: 'foreground right',
            pose: 'standing, looking at horizon',
          },
        ],
        style: {
          artStyle: 'cinematic photography',
          mood: 'epic, atmospheric',
          colorPalette: 'warm desert tones',
          renderEngine: 'photorealistic',
          artists: ['Roger Deakins', 'Greig Fraser'],
        },
        technical: {
          quality: 'ultra high quality',
          resolution: '8k',
          details: 'extremely detailed',
        },
      },
    },
    {
      name: 'Cyberpunk Night City',
      description: 'Neon-lit cyberpunk cityscape',
      category: 'URBAN',
      isPublic: true,
      isPreset: true,
      userId: admin.id,
      provider: 'MIDJOURNEY',
      tags: ['cyberpunk', 'urban', 'neon', 'night', 'futuristic'],
      config: {
        scene: {
          type: 'urban',
          setting: 'cyberpunk city',
          timeOfDay: 'night',
          weather: 'light rain',
        },
        environment: {
          location: 'futuristic city street',
          atmosphere: 'neon-soaked, gritty',
          details: ['holographic ads', 'wet streets', 'flying cars'],
        },
        lighting: {
          type: 'artificial',
          intensity: 'vibrant',
          direction: 'multiple sources',
          colorTemp: 'neon colors (pink, blue, cyan)',
        },
        camera: {
          angle: 'street level',
          distance: 'medium',
          lens: '35mm',
          composition: 'centered',
        },
        subjects: [
          {
            type: 'person',
            description: 'cyberpunk character with neon jacket',
            position: 'center',
            pose: 'walking towards camera',
          },
        ],
        style: {
          artStyle: 'cyberpunk aesthetic',
          mood: 'mysterious, atmospheric',
          colorPalette: 'neon pink, cyan, purple',
          renderEngine: 'octane render',
          artists: ['Blade Runner', 'Ghost in the Shell'],
        },
        technical: {
          quality: 'ultra high quality',
          resolution: '8k',
          details: 'extremely detailed',
        },
      },
    },
    {
      name: 'Fantasy Forest Portal',
      description: 'Magical forest with glowing portal',
      category: 'FANTASY',
      isPublic: true,
      isPreset: true,
      userId: admin.id,
      provider: 'FLUX',
      tags: ['fantasy', 'forest', 'portal', 'magical', 'ethereal'],
      config: {
        scene: {
          type: 'fantasy',
          setting: 'enchanted forest',
          timeOfDay: 'twilight',
          weather: 'misty',
        },
        environment: {
          location: 'ancient forest clearing',
          atmosphere: 'magical, ethereal',
          details: ['glowing mushrooms', 'fireflies', 'mystical portal', 'ancient trees'],
        },
        lighting: {
          type: 'magical',
          intensity: 'soft glow',
          direction: 'portal backlight',
          colorTemp: 'blue and purple magical glow',
        },
        camera: {
          angle: 'low angle',
          distance: 'medium',
          lens: '50mm',
          composition: 'centered on portal',
        },
        subjects: [
          {
            type: 'object',
            description: 'glowing magical portal',
            position: 'center',
            details: 'swirling energy, runes floating',
          },
        ],
        style: {
          artStyle: 'fantasy art',
          mood: 'mystical, dreamlike',
          colorPalette: 'deep blues, purples, bioluminescent greens',
          renderEngine: 'unreal engine',
          artists: ['Alan Lee', 'John Howe'],
        },
        technical: {
          quality: 'masterpiece',
          resolution: '8k',
          details: 'intricate details',
        },
      },
    },
    {
      name: 'Product Photography',
      description: 'Professional product shot template',
      category: 'PRODUCT',
      isPublic: true,
      isPreset: true,
      userId: admin.id,
      provider: 'FLUX',
      tags: ['product', 'photography', 'commercial', 'studio', 'professional'],
      config: {
        scene: {
          type: 'studio',
          setting: 'product photography',
          timeOfDay: 'studio',
          weather: 'controlled',
        },
        environment: {
          location: 'white studio background',
          atmosphere: 'clean, professional',
          details: ['gradient background', 'subtle shadows'],
        },
        lighting: {
          type: 'studio',
          intensity: 'balanced',
          direction: '3-point lighting',
          colorTemp: 'neutral white',
        },
        camera: {
          angle: 'eye level',
          distance: 'close',
          lens: '85mm macro',
          composition: 'centered, rule of thirds',
        },
        subjects: [
          {
            type: 'object',
            description: 'product (customize per use)',
            position: 'center',
            details: 'sharp focus, perfect details',
          },
        ],
        style: {
          artStyle: 'commercial photography',
          mood: 'clean, professional',
          colorPalette: 'brand colors on white',
          renderEngine: 'photorealistic',
          artists: ['commercial photography style'],
        },
        technical: {
          quality: 'ultra high quality',
          resolution: '8k',
          details: 'tack sharp, perfect lighting',
        },
      },
    },
    {
      name: 'Portrait Studio',
      description: 'Professional portrait photography',
      category: 'PORTRAIT',
      isPublic: true,
      isPreset: true,
      userId: admin.id,
      provider: 'MIDJOURNEY',
      tags: ['portrait', 'photography', 'studio', 'professional', 'headshot'],
      config: {
        scene: {
          type: 'portrait',
          setting: 'studio portrait',
          timeOfDay: 'studio',
          weather: 'controlled',
        },
        environment: {
          location: 'photography studio',
          atmosphere: 'professional, flattering',
          details: ['bokeh background', 'soft backdrop'],
        },
        lighting: {
          type: 'studio portrait',
          intensity: 'soft and flattering',
          direction: 'Rembrandt lighting',
          colorTemp: 'warm natural',
        },
        camera: {
          angle: 'eye level',
          distance: 'medium close-up',
          lens: '85mm f/1.4',
          composition: 'rule of thirds',
        },
        subjects: [
          {
            type: 'person',
            description: 'portrait subject',
            position: 'center-right',
            pose: 'natural, confident',
            details: 'sharp eyes, soft skin',
          },
        ],
        style: {
          artStyle: 'portrait photography',
          mood: 'professional, flattering',
          colorPalette: 'natural skin tones',
          renderEngine: 'photorealistic',
          artists: ['Annie Leibovitz', 'Peter Hurley'],
        },
        technical: {
          quality: 'masterpiece',
          resolution: '8k',
          details: 'tack sharp eyes, beautiful bokeh',
        },
      },
    },
  ];

  for (const templateData of templates) {
    const template = await prisma.template.create({
      data: templateData,
    });
    console.log(`✅ Template created: ${template.name}`);
  }

  // 4. Create Sample Prompt History for test users
  console.log('Creating sample prompt history...');
  for (const user of testUsers.slice(0, 2)) {
    await prisma.promptHistory.create({
      data: {
        userId: user.id,
        generatedPrompt: 'A beautiful sunset over mountains, golden hour, cinematic lighting, 8k, photorealistic',
        provider: 'FLUX',
        config: {
          scene: { type: 'landscape', setting: 'mountains', timeOfDay: 'sunset' },
          lighting: { type: 'natural', intensity: 'golden hour' },
          technical: { quality: 'ultra high quality', resolution: '8k' },
        },
      },
    });
  }
  console.log(`✅ Sample prompt history created`);

  console.log('');
  console.log('🎉 Seed completed successfully!');
  console.log('');
  console.log('📊 Summary:');
  console.log(`- Admin users: 1 (admin@fluxai.pro / admin123)`);
  console.log(`- Test users: 5 (user1@test.com - user5@test.com / test123)`);
  console.log(`- Templates: ${templates.length}`);
  console.log('');
  console.log('🚀 You can now login with:');
  console.log('   Email: admin@fluxai.pro');
  console.log('   Password: admin123');
  console.log('   OR');
  console.log('   Email: user1@test.com');
  console.log('   Password: test123');
}

main()
  .catch((e) => {
    console.error('❌ Error seeding database:');
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
