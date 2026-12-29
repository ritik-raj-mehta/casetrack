-- CreateTable
CREATE TABLE "EstimateVersion" (
    "id" UUID NOT NULL,
    "orgId" UUID NOT NULL,
    "caseId" UUID NOT NULL,
    "version" INTEGER NOT NULL,
    "currency" TEXT NOT NULL,
    "subtotalMinor" INTEGER NOT NULL,
    "discountMinor" INTEGER NOT NULL,
    "coverageMinor" INTEGER NOT NULL,
    "totalMinor" INTEGER NOT NULL,
    "expiresAt" TIMESTAMP(3) NOT NULL,
    "publishedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "publisherId" UUID NOT NULL,

    CONSTRAINT "EstimateVersion_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "EstimateLine" (
    "id" UUID NOT NULL,
    "orgId" UUID NOT NULL,
    "estimateId" UUID NOT NULL,
    "description" TEXT NOT NULL,
    "quantity" INTEGER NOT NULL,
    "unitMinor" INTEGER NOT NULL,
    "partId" UUID,

    CONSTRAINT "EstimateLine_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "EstimateDecision" (
    "id" UUID NOT NULL,
    "orgId" UUID NOT NULL,
    "estimateId" UUID NOT NULL,
    "customerId" UUID NOT NULL,
    "accepted" BOOLEAN NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "EstimateDecision_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "EstimateVersion_orgId_id_key" ON "EstimateVersion"("orgId", "id");

-- CreateIndex
CREATE UNIQUE INDEX "EstimateVersion_orgId_caseId_version_key" ON "EstimateVersion"("orgId", "caseId", "version");

-- CreateIndex
CREATE UNIQUE INDEX "EstimateDecision_estimateId_key" ON "EstimateDecision"("estimateId");

-- CreateIndex
CREATE UNIQUE INDEX "EstimateDecision_orgId_estimateId_key" ON "EstimateDecision"("orgId", "estimateId");

-- AddForeignKey
ALTER TABLE "EstimateVersion" ADD CONSTRAINT "EstimateVersion_orgId_caseId_fkey" FOREIGN KEY ("orgId", "caseId") REFERENCES "RepairCase"("orgId", "id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "EstimateLine" ADD CONSTRAINT "EstimateLine_orgId_estimateId_fkey" FOREIGN KEY ("orgId", "estimateId") REFERENCES "EstimateVersion"("orgId", "id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "EstimateDecision" ADD CONSTRAINT "EstimateDecision_orgId_estimateId_fkey" FOREIGN KEY ("orgId", "estimateId") REFERENCES "EstimateVersion"("orgId", "id") ON DELETE RESTRICT ON UPDATE CASCADE;
CREATE TRIGGER estimate_immutable BEFORE UPDATE OR DELETE ON "EstimateVersion" FOR EACH ROW EXECUTE FUNCTION deny_history_change();
CREATE TRIGGER estimate_line_immutable BEFORE UPDATE OR DELETE ON "EstimateLine" FOR EACH ROW EXECUTE FUNCTION deny_history_change();
CREATE TRIGGER decision_immutable BEFORE UPDATE OR DELETE ON "EstimateDecision" FOR EACH ROW EXECUTE FUNCTION deny_history_change();
CREATE TRIGGER inspection_immutable BEFORE UPDATE OR DELETE ON "Inspection" FOR EACH ROW EXECUTE FUNCTION deny_history_change();
CREATE TRIGGER template_immutable BEFORE UPDATE OR DELETE ON "InspectionTemplateVersion" FOR EACH ROW EXECUTE FUNCTION deny_history_change();
CREATE TRIGGER policy_immutable BEFORE UPDATE OR DELETE ON "WarrantyPolicyVersion" FOR EACH ROW EXECUTE FUNCTION deny_history_change();
CREATE TRIGGER assessment_immutable BEFORE UPDATE OR DELETE ON "WarrantyAssessment" FOR EACH ROW EXECUTE FUNCTION deny_history_change();
CREATE TRIGGER event_immutable BEFORE UPDATE OR DELETE ON "CaseEvent" FOR EACH ROW EXECUTE FUNCTION deny_history_change();
CREATE TRIGGER annotation_immutable BEFORE UPDATE OR DELETE ON "Annotation" FOR EACH ROW EXECUTE FUNCTION deny_history_change();
