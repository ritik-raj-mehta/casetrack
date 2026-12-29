-- CreateTable
CREATE TABLE "Part" (
    "id" UUID NOT NULL,
    "orgId" UUID NOT NULL,
    "sku" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "unitMinor" INTEGER NOT NULL,
    "reorderPoint" INTEGER NOT NULL DEFAULT 2,
    "onHand" INTEGER NOT NULL DEFAULT 0,
    "reserved" INTEGER NOT NULL DEFAULT 0,
    "archivedAt" TIMESTAMP(3),

    CONSTRAINT "Part_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "PartReservation" (
    "id" UUID NOT NULL,
    "orgId" UUID NOT NULL,
    "caseId" UUID NOT NULL,
    "partId" UUID NOT NULL,
    "estimateId" UUID NOT NULL,
    "quantity" INTEGER NOT NULL,
    "status" TEXT NOT NULL DEFAULT 'reserved',
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "PartReservation_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "PartIssue" (
    "id" UUID NOT NULL,
    "orgId" UUID NOT NULL,
    "reservationId" UUID NOT NULL,
    "status" TEXT NOT NULL DEFAULT 'issued',
    "issuedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "resolvedAt" TIMESTAMP(3),

    CONSTRAINT "PartIssue_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "StockMovement" (
    "id" UUID NOT NULL,
    "orgId" UUID NOT NULL,
    "partId" UUID NOT NULL,
    "caseId" UUID,
    "actorId" UUID NOT NULL,
    "kind" TEXT NOT NULL,
    "quantity" INTEGER NOT NULL,
    "onHandDelta" INTEGER NOT NULL,
    "reservedDelta" INTEGER NOT NULL,
    "reason" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "StockMovement_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "Part_orgId_id_key" ON "Part"("orgId", "id");

-- CreateIndex
CREATE UNIQUE INDEX "Part_orgId_sku_key" ON "Part"("orgId", "sku");

-- CreateIndex
CREATE INDEX "PartReservation_orgId_caseId_idx" ON "PartReservation"("orgId", "caseId");

-- CreateIndex
CREATE UNIQUE INDEX "PartReservation_orgId_id_key" ON "PartReservation"("orgId", "id");

-- CreateIndex
CREATE UNIQUE INDEX "PartIssue_reservationId_key" ON "PartIssue"("reservationId");

-- CreateIndex
CREATE UNIQUE INDEX "PartIssue_orgId_reservationId_key" ON "PartIssue"("orgId", "reservationId");

-- CreateIndex
CREATE INDEX "StockMovement_orgId_partId_createdAt_idx" ON "StockMovement"("orgId", "partId", "createdAt");

-- AddForeignKey
ALTER TABLE "EstimateLine" ADD CONSTRAINT "EstimateLine_orgId_partId_fkey" FOREIGN KEY ("orgId", "partId") REFERENCES "Part"("orgId", "id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "PartReservation" ADD CONSTRAINT "PartReservation_orgId_caseId_fkey" FOREIGN KEY ("orgId", "caseId") REFERENCES "RepairCase"("orgId", "id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "PartReservation" ADD CONSTRAINT "PartReservation_orgId_partId_fkey" FOREIGN KEY ("orgId", "partId") REFERENCES "Part"("orgId", "id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "PartReservation" ADD CONSTRAINT "PartReservation_orgId_estimateId_fkey" FOREIGN KEY ("orgId", "estimateId") REFERENCES "EstimateVersion"("orgId", "id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "PartIssue" ADD CONSTRAINT "PartIssue_orgId_reservationId_fkey" FOREIGN KEY ("orgId", "reservationId") REFERENCES "PartReservation"("orgId", "id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "StockMovement" ADD CONSTRAINT "StockMovement_orgId_partId_fkey" FOREIGN KEY ("orgId", "partId") REFERENCES "Part"("orgId", "id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "StockMovement" ADD CONSTRAINT "StockMovement_orgId_caseId_fkey" FOREIGN KEY ("orgId", "caseId") REFERENCES "RepairCase"("orgId", "id") ON DELETE RESTRICT ON UPDATE CASCADE;
ALTER TABLE "Part" ADD CONSTRAINT part_nonnegative CHECK ("onHand">=0 AND "reserved">=0 AND "reserved"<="onHand");
ALTER TABLE "PartReservation" ADD CONSTRAINT reservation_positive CHECK ("quantity">0);
CREATE TRIGGER stock_immutable BEFORE UPDATE OR DELETE ON "StockMovement" FOR EACH ROW EXECUTE FUNCTION deny_history_change();
