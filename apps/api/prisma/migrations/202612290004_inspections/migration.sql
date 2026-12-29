-- CreateTable
CREATE TABLE "InspectionTemplateVersion" (
    "id" UUID NOT NULL,
    "orgId" UUID NOT NULL,
    "name" TEXT NOT NULL,
    "version" INTEGER NOT NULL,
    "checklist" JSONB NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "InspectionTemplateVersion_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Inspection" (
    "id" UUID NOT NULL,
    "orgId" UUID NOT NULL,
    "caseId" UUID NOT NULL,
    "templateId" UUID NOT NULL,
    "authorId" UUID NOT NULL,
    "version" INTEGER NOT NULL,
    "results" JSONB NOT NULL,
    "internalNotes" TEXT NOT NULL,
    "summary" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "Inspection_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "WarrantyPolicyVersion" (
    "id" UUID NOT NULL,
    "orgId" UUID NOT NULL,
    "name" TEXT NOT NULL,
    "version" INTEGER NOT NULL,
    "coverageDays" INTEGER NOT NULL,
    "terms" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "WarrantyPolicyVersion_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "WarrantyAssessment" (
    "id" UUID NOT NULL,
    "orgId" UUID NOT NULL,
    "caseId" UUID NOT NULL,
    "policyId" UUID NOT NULL,
    "reviewerId" UUID NOT NULL,
    "decision" TEXT NOT NULL,
    "reason" TEXT NOT NULL,
    "exceptionReason" TEXT,
    "startsAt" TIMESTAMP(3) NOT NULL,
    "endsAt" TIMESTAMP(3) NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "WarrantyAssessment_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Attachment" (
    "id" UUID NOT NULL,
    "orgId" UUID NOT NULL,
    "caseId" UUID NOT NULL,
    "authorId" UUID NOT NULL,
    "purpose" TEXT NOT NULL,
    "filename" TEXT NOT NULL,
    "width" INTEGER NOT NULL,
    "height" INTEGER NOT NULL,
    "size" INTEGER NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "Attachment_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Annotation" (
    "id" UUID NOT NULL,
    "orgId" UUID NOT NULL,
    "attachmentId" UUID NOT NULL,
    "authorId" UUID NOT NULL,
    "layer" JSONB NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "Annotation_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "InspectionTemplateVersion_orgId_id_key" ON "InspectionTemplateVersion"("orgId", "id");

-- CreateIndex
CREATE UNIQUE INDEX "InspectionTemplateVersion_orgId_name_version_key" ON "InspectionTemplateVersion"("orgId", "name", "version");

-- CreateIndex
CREATE UNIQUE INDEX "Inspection_orgId_caseId_version_key" ON "Inspection"("orgId", "caseId", "version");

-- CreateIndex
CREATE UNIQUE INDEX "WarrantyPolicyVersion_orgId_id_key" ON "WarrantyPolicyVersion"("orgId", "id");

-- CreateIndex
CREATE UNIQUE INDEX "WarrantyPolicyVersion_orgId_name_version_key" ON "WarrantyPolicyVersion"("orgId", "name", "version");

-- CreateIndex
CREATE INDEX "WarrantyAssessment_orgId_caseId_createdAt_idx" ON "WarrantyAssessment"("orgId", "caseId", "createdAt");

-- CreateIndex
CREATE UNIQUE INDEX "Attachment_orgId_id_key" ON "Attachment"("orgId", "id");

-- AddForeignKey
ALTER TABLE "Inspection" ADD CONSTRAINT "Inspection_orgId_caseId_fkey" FOREIGN KEY ("orgId", "caseId") REFERENCES "RepairCase"("orgId", "id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Inspection" ADD CONSTRAINT "Inspection_orgId_templateId_fkey" FOREIGN KEY ("orgId", "templateId") REFERENCES "InspectionTemplateVersion"("orgId", "id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "WarrantyAssessment" ADD CONSTRAINT "WarrantyAssessment_orgId_caseId_fkey" FOREIGN KEY ("orgId", "caseId") REFERENCES "RepairCase"("orgId", "id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "WarrantyAssessment" ADD CONSTRAINT "WarrantyAssessment_orgId_policyId_fkey" FOREIGN KEY ("orgId", "policyId") REFERENCES "WarrantyPolicyVersion"("orgId", "id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Attachment" ADD CONSTRAINT "Attachment_orgId_caseId_fkey" FOREIGN KEY ("orgId", "caseId") REFERENCES "RepairCase"("orgId", "id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Annotation" ADD CONSTRAINT "Annotation_orgId_attachmentId_fkey" FOREIGN KEY ("orgId", "attachmentId") REFERENCES "Attachment"("orgId", "id") ON DELETE RESTRICT ON UPDATE CASCADE;
