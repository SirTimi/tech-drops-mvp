// src/lib/prisma.ts
import { PrismaClient } from '@/generated/prisma/client'
import { PrismaPg } from '@prisma/adapter-pg'
import pg from 'pg'

type GlobalPrisma = {
  prisma?: PrismaClient
}

const { Pool } = pg as typeof import('pg')

const connectionString = process.env.DATABASE_URL

if (!connectionString) {
  throw new Error('DATABASE_URL is not set in environment variables')
}

const pool = new Pool({
  connectionString,
})

const adapter = new PrismaPg(pool)

const globalForPrisma = globalThis as unknown as GlobalPrisma

export const prisma =
  globalForPrisma.prisma ??
  new PrismaClient({
    adapter,
  })

if (process.env.NODE_ENV !== 'production') {
  globalForPrisma.prisma = prisma
}
