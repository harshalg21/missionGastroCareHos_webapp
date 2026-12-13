import 'dotenv/config';
import { PrismaClient, Role } from '@prisma/client';
import bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

async function main() {
  console.log('Seeding Mission Gastrocare database...');

  const existingAdmin = await prisma.user.findUnique({
    where: { email: 'jitlap@gmail.com' }
  });

  let drMistryUser = existingAdmin;
  if (!drMistryUser) {
    const seedPassword = process.env.SEED_ADMIN_PASSWORD;
    if (!seedPassword || seedPassword.length < 12 || Buffer.byteLength(seedPassword, 'utf8') > 72) {
      throw new Error(
        'SEED_ADMIN_PASSWORD environment variable (minimum 12 characters, maximum 72 UTF-8 bytes) is required to provision the initial SUPER_ADMIN account.'
      );
    }
    const adminPasswordHash = await bcrypt.hash(seedPassword, 12);

    // 1. Seed Primary Director & Senior Gastroenterologist: Dr. Jitendra Mistry
    drMistryUser = await prisma.user.create({
      data: {
        email: 'jitlap@gmail.com',
        passwordHash: adminPasswordHash,
        name: 'Dr. Jitendra Mistry',
        role: Role.SUPER_ADMIN,
        isActive: true,
        doctorProfile: {
          create: {
            name: 'Dr. Jitendra Mistry',
            title: 'Senior Gastroenterologist & GI Endoscopist',
            qualification: 'MD, DM (Gastroenterology), Fellow Endoscopy',
            opdFee: 800.0,
            availableSlots: ['15:00', '15:15', '15:30', '15:45', '16:00', '16:15', '16:30', '16:45', '17:00', '17:15', '17:30', '17:45', '18:00'],
            clinicalPortal: 'http://drjitendramistry.com/index.html',
            roomNumber: 'OPD-1'
          }
        }
      }
    });
  }

  // 2. Seed Verified Patient Reviews
  const existingReviews = await prisma.patientReview.count();
  if (existingReviews === 0) {
    await prisma.patientReview.createMany({
      data: [
        {
          patientName: 'Ramesh Patel',
          rating: 5,
          specialty: 'ERCP & Gallstone Care',
          comment:
            'Dr. Jitendra Mistry performed painless ERCP stone extraction for my father. Discharge was smooth and staff were very caring.',
          isVerified: true
        },
        {
          patientName: 'Meena Shah',
          rating: 5,
          specialty: 'Diagnostic Endoscopy',
          comment:
            'Clean endoscopy suite, zero waiting time with online appointment booking, and clear explanation of reports.',
          isVerified: true
        }
      ]
    });
  }

  // 3. Seed Initial Job Openings
  const existingJobs = await prisma.jobOpening.count();
  if (existingJobs === 0) {
    await prisma.jobOpening.createMany({
      data: [
        {
          title: 'Staff Nurse - GI ICU',
          department: 'Nursing',
          experience: '2-4 Years',
          jobType: 'Full Time',
          description: 'Manage post-operative GI & HPB ICU patients with central monitoring.',
          isActive: true
        },
        {
          title: 'Endoscopy Technician',
          department: 'Diagnostics',
          experience: '1-3 Years',
          jobType: 'Full Time',
          description: 'Assist senior gastroenterologists during diagnostic endoscopy, colonoscopy & ERCP.',
          isActive: true
        }
      ]
    });
  }

  console.log('Seed completed cleanly for user:', drMistryUser.email);
}

main()
  .catch((e) => {
    console.error('Seed failed:', e);
    process.exitCode = 1;
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
