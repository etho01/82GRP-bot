import "dotenv/config";
import { PrismaClient } from "./../../src/generated/prisma/index.js";

let prisma: PrismaClient | null = null;

function getPrisma(): PrismaClient {
  if (!prisma) {
    prisma = new PrismaClient();
  }
  return prisma;
}

export async function connectDatabase() {
  try {
    const prismaClient = getPrisma();
    await prismaClient.$connect();
    console.log('✅ Database initialized');
    console.log('✅ Database connected successfully');
  } catch (error) {
    console.error('❌ Failed to connect to database:', error);
    process.exit(1);
  }
}

export async function disconnectDatabase() {
  try {
    if (prisma) {
      await prisma.$disconnect();
      prisma = null;
      console.log('✅ Database disconnected');
    }
  } catch (error) {
    console.error('Error disconnecting database:', error);
  }
}

export { getPrisma as prisma };
