-- CreateEnum
CREATE TYPE "CaseState" AS ENUM ('submitted', 'awaiting_intake', 'received', 'under_inspection', 'awaiting_warranty_review', 'awaiting_estimate_approval', 'awaiting_parts', 'in_repair', 'quality_check', 'ready_for_collection', 'closed', 'cancelled', 'unrepairable');

-- CreateTable
CREATE TABLE "Asset" (
    "id" UUID NOT NULL,
    "orgId" UUID NOT NULL,
    "customerId" UUID NOT NULL,
    "brand" TEXT NOT NULL,
    "model" TEXT NOT NULL,
    "category" TEXT NOT NULL,
    "serial" TEXT NOT NULL,
    "purchasedAt" DATE NOT NULL,
    "archivedAt" TIMESTAMP(3),
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "Asset_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "RepairCase" (
    "id" UUID NOT NULL,
    "orgId" UUID NOT NULL,
    "customerId" UUID NOT NULL,
    "assetId" UUID NOT NULL,
    "reference" TEXT NOT NULL,
    "problem" TEXT NOT NULL,
    "consent" BOOLEAN NOT NULL,
    "priority" TEXT NOT NULL DEFAULT 'normal',
    "state" "CaseState" NOT NULL DEFAULT 'submitted',
    "version" INTEGER NOT NULL DEFAULT 0,
    "assigneeId" UUID,
    "condition" TEXT,
    "accessories" TEXT,
    "targetAt" TIMESTAMP(3),
    "archivedAt" TIMESTAMP(3),
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "RepairCase_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "CaseEvent" (
    "id" UUID NOT NULL,
    "orgId" UUID NOT NULL,
    "caseId" UUID NOT NULL,
    "kind" TEXT NOT NULL,
    "publicText" TEXT NOT NULL,
    "internalText" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "CaseEvent_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Assignment" (
    "id" UUID NOT NULL,
    "orgId" UUID NOT NULL,
    "caseId" UUID NOT NULL,
    "technicianId" UUID NOT NULL,
    "actorId" UUID NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "Assignment_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Command" (
    "id" UUID NOT NULL,
    "orgId" UUID NOT NULL,
    "key" UUID NOT NULL,
    "fingerprint" TEXT NOT NULL,
    "result" JSONB NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "Command_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "Asset_orgId_id_key" ON "Asset"("orgId", "id");

-- CreateIndex
CREATE UNIQUE INDEX "Asset_orgId_serial_key" ON "Asset"("orgId", "serial");

-- CreateIndex
CREATE UNIQUE INDEX "RepairCase_reference_key" ON "RepairCase"("reference");

-- CreateIndex
CREATE INDEX "RepairCase_orgId_state_createdAt_idx" ON "RepairCase"("orgId", "state", "createdAt");

-- CreateIndex
CREATE INDEX "RepairCase_orgId_customerId_idx" ON "RepairCase"("orgId", "customerId");

-- CreateIndex
CREATE INDEX "RepairCase_orgId_assigneeId_idx" ON "RepairCase"("orgId", "assigneeId");

-- CreateIndex
CREATE UNIQUE INDEX "RepairCase_orgId_id_key" ON "RepairCase"("orgId", "id");

-- CreateIndex
CREATE INDEX "CaseEvent_orgId_caseId_createdAt_idx" ON "CaseEvent"("orgId", "caseId", "createdAt");

-- CreateIndex
CREATE UNIQUE INDEX "Command_orgId_key_key" ON "Command"("orgId", "key");

-- AddForeignKey
ALTER TABLE "Asset" ADD CONSTRAINT "Asset_orgId_customerId_fkey" FOREIGN KEY ("orgId", "customerId") REFERENCES "Membership"("orgId", "userId") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "RepairCase" ADD CONSTRAINT "RepairCase_orgId_customerId_fkey" FOREIGN KEY ("orgId", "customerId") REFERENCES "Membership"("orgId", "userId") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "RepairCase" ADD CONSTRAINT "RepairCase_orgId_assigneeId_fkey" FOREIGN KEY ("orgId", "assigneeId") REFERENCES "Membership"("orgId", "userId") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "RepairCase" ADD CONSTRAINT "RepairCase_orgId_assetId_fkey" FOREIGN KEY ("orgId", "assetId") REFERENCES "Asset"("orgId", "id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "CaseEvent" ADD CONSTRAINT "CaseEvent_orgId_caseId_fkey" FOREIGN KEY ("orgId", "caseId") REFERENCES "RepairCase"("orgId", "id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Assignment" ADD CONSTRAINT "Assignment_orgId_caseId_fkey" FOREIGN KEY ("orgId", "caseId") REFERENCES "RepairCase"("orgId", "id") ON DELETE RESTRICT ON UPDATE CASCADE;
