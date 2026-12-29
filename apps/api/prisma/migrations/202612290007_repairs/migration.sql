-- AlterTable
ALTER TABLE "RepairCase" ADD COLUMN     "repairCycle" INTEGER NOT NULL DEFAULT 1;

-- CreateTable
CREATE TABLE "RepairWorkLog" (
    "id" UUID NOT NULL,
    "orgId" UUID NOT NULL,
    "caseId" UUID NOT NULL,
    "lineId" UUID NOT NULL,
    "authorId" UUID NOT NULL,
    "cycle" INTEGER NOT NULL,
    "minutes" INTEGER NOT NULL,
    "kind" TEXT NOT NULL,
    "note" TEXT NOT NULL,
    "summary" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "RepairWorkLog_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "QualityCheck" (
    "id" UUID NOT NULL,
    "orgId" UUID NOT NULL,
    "caseId" UUID NOT NULL,
    "checkerId" UUID NOT NULL,
    "cycle" INTEGER NOT NULL,
    "passed" BOOLEAN NOT NULL,
    "results" JSONB NOT NULL,
    "note" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "QualityCheck_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Handover" (
    "id" UUID NOT NULL,
    "orgId" UUID NOT NULL,
    "caseId" UUID NOT NULL,
    "actorId" UUID NOT NULL,
    "collectedBy" TEXT NOT NULL,
    "accessoriesReturned" BOOLEAN NOT NULL,
    "summary" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "Handover_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "RepairWorkLog_orgId_caseId_cycle_idx" ON "RepairWorkLog"("orgId", "caseId", "cycle");

-- CreateIndex
CREATE UNIQUE INDEX "Handover_caseId_key" ON "Handover"("caseId");

-- CreateIndex
CREATE UNIQUE INDEX "Handover_orgId_caseId_key" ON "Handover"("orgId", "caseId");

-- CreateIndex
CREATE UNIQUE INDEX "EstimateLine_orgId_id_key" ON "EstimateLine"("orgId", "id");

-- AddForeignKey
ALTER TABLE "RepairWorkLog" ADD CONSTRAINT "RepairWorkLog_orgId_caseId_fkey" FOREIGN KEY ("orgId", "caseId") REFERENCES "RepairCase"("orgId", "id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "RepairWorkLog" ADD CONSTRAINT "RepairWorkLog_orgId_lineId_fkey" FOREIGN KEY ("orgId", "lineId") REFERENCES "EstimateLine"("orgId", "id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "QualityCheck" ADD CONSTRAINT "QualityCheck_orgId_caseId_fkey" FOREIGN KEY ("orgId", "caseId") REFERENCES "RepairCase"("orgId", "id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Handover" ADD CONSTRAINT "Handover_orgId_caseId_fkey" FOREIGN KEY ("orgId", "caseId") REFERENCES "RepairCase"("orgId", "id") ON DELETE RESTRICT ON UPDATE CASCADE;
CREATE TRIGGER work_immutable BEFORE UPDATE OR DELETE ON "RepairWorkLog" FOR EACH ROW EXECUTE FUNCTION deny_history_change();
CREATE TRIGGER qc_immutable BEFORE UPDATE OR DELETE ON "QualityCheck" FOR EACH ROW EXECUTE FUNCTION deny_history_change();
CREATE TRIGGER handover_immutable BEFORE UPDATE OR DELETE ON "Handover" FOR EACH ROW EXECUTE FUNCTION deny_history_change();
