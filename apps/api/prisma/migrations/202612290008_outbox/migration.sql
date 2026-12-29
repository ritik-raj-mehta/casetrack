-- CreateTable
CREATE TABLE "OutboxJob" (
    "id" UUID NOT NULL,
    "orgId" UUID NOT NULL,
    "caseId" UUID NOT NULL,
    "customerId" UUID NOT NULL,
    "sourceKey" UUID NOT NULL,
    "message" TEXT NOT NULL,
    "status" TEXT NOT NULL DEFAULT 'pending',
    "attempts" INTEGER NOT NULL DEFAULT 0,
    "availableAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "leaseExpiresAt" TIMESTAMP(3),
    "leaseToken" UUID,
    "lastError" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "OutboxJob_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Notification" (
    "id" UUID NOT NULL,
    "orgId" UUID NOT NULL,
    "caseId" UUID NOT NULL,
    "userId" UUID NOT NULL,
    "sourceKey" UUID NOT NULL,
    "message" TEXT NOT NULL,
    "readAt" TIMESTAMP(3),
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "Notification_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "OutboxJob_sourceKey_key" ON "OutboxJob"("sourceKey");

-- CreateIndex
CREATE INDEX "OutboxJob_status_availableAt_leaseExpiresAt_idx" ON "OutboxJob"("status", "availableAt", "leaseExpiresAt");

-- CreateIndex
CREATE UNIQUE INDEX "OutboxJob_orgId_sourceKey_key" ON "OutboxJob"("orgId", "sourceKey");

-- CreateIndex
CREATE INDEX "Notification_orgId_userId_createdAt_idx" ON "Notification"("orgId", "userId", "createdAt");

-- CreateIndex
CREATE UNIQUE INDEX "Notification_orgId_sourceKey_key" ON "Notification"("orgId", "sourceKey");

-- CreateIndex
CREATE UNIQUE INDEX "CaseEvent_orgId_id_key" ON "CaseEvent"("orgId", "id");

-- AddForeignKey
ALTER TABLE "OutboxJob" ADD CONSTRAINT "OutboxJob_orgId_sourceKey_fkey" FOREIGN KEY ("orgId", "sourceKey") REFERENCES "CaseEvent"("orgId", "id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "OutboxJob" ADD CONSTRAINT "OutboxJob_orgId_caseId_fkey" FOREIGN KEY ("orgId", "caseId") REFERENCES "RepairCase"("orgId", "id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Notification" ADD CONSTRAINT "Notification_orgId_userId_fkey" FOREIGN KEY ("orgId", "userId") REFERENCES "Membership"("orgId", "userId") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Notification" ADD CONSTRAINT "Notification_orgId_caseId_fkey" FOREIGN KEY ("orgId", "caseId") REFERENCES "RepairCase"("orgId", "id") ON DELETE RESTRICT ON UPDATE CASCADE;
