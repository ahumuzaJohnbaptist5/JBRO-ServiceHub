-- Initial PostgreSQL schema for JBRO ServiceHub v2
CREATE TYPE "Role" AS ENUM ('CUSTOMER', 'TECHNICIAN', 'ADMIN');
CREATE TYPE "RepairStatus" AS ENUM ('pending', 'in_progress', 'completed');

CREATE TABLE "User" (
    "id" SERIAL NOT NULL,
    "name" VARCHAR(120) NOT NULL,
    "email" VARCHAR(255) NOT NULL,
    "passwordHash" TEXT NOT NULL,
    "role" "Role" NOT NULL DEFAULT 'CUSTOMER',
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "User_pkey" PRIMARY KEY ("id")
);

CREATE TABLE "Repair" (
    "id" SERIAL NOT NULL,
    "customerName" VARCHAR(120) NOT NULL,
    "device" VARCHAR(150) NOT NULL,
    "issue" VARCHAR(500) NOT NULL,
    "status" "RepairStatus" NOT NULL DEFAULT 'pending',
    "ownerId" INTEGER NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,
    CONSTRAINT "Repair_pkey" PRIMARY KEY ("id")
);

CREATE UNIQUE INDEX "User_email_key" ON "User"("email");
CREATE INDEX "User_role_idx" ON "User"("role");
CREATE INDEX "Repair_ownerId_status_idx" ON "Repair"("ownerId", "status");
CREATE INDEX "Repair_status_createdAt_idx" ON "Repair"("status", "createdAt");

ALTER TABLE "Repair" ADD CONSTRAINT "Repair_ownerId_fkey"
    FOREIGN KEY ("ownerId") REFERENCES "User"("id")
    ON DELETE RESTRICT ON UPDATE CASCADE;
