-- CreateEnum
CREATE TYPE "AssessmentQuestionType" AS ENUM ('SHORT_TEXT', 'LONG_TEXT', 'NUMBER', 'YES_NO', 'SINGLE_CHOICE', 'MULTIPLE_CHOICE');

-- CreateEnum
CREATE TYPE "AssessmentSubmissionStatus" AS ENUM ('NEW', 'REVIEWED', 'CONTACTED', 'COMPLETED');

-- CreateTable
CREATE TABLE "AssessmentSection" (
    "id" SERIAL NOT NULL,
    "seedKey" VARCHAR(100),
    "titleEn" VARCHAR(255) NOT NULL,
    "titleAr" VARCHAR(255) NOT NULL,
    "descriptionEn" TEXT,
    "descriptionAr" TEXT,
    "displayOrder" INTEGER NOT NULL DEFAULT 0,
    "isActive" BOOLEAN NOT NULL DEFAULT true,
    "showClassification" BOOLEAN NOT NULL DEFAULT false,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,
    CONSTRAINT "AssessmentSection_pkey" PRIMARY KEY ("id")
);

CREATE TABLE "AssessmentQuestion" (
    "id" SERIAL NOT NULL,
    "seedKey" VARCHAR(100),
    "sectionId" INTEGER NOT NULL,
    "textEn" TEXT NOT NULL,
    "textAr" TEXT NOT NULL,
    "helpTextEn" TEXT,
    "helpTextAr" TEXT,
    "type" "AssessmentQuestionType" NOT NULL,
    "isRequired" BOOLEAN NOT NULL DEFAULT false,
    "contributesToScore" BOOLEAN NOT NULL DEFAULT false,
    "displayOrder" INTEGER NOT NULL DEFAULT 0,
    "isActive" BOOLEAN NOT NULL DEFAULT true,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,
    CONSTRAINT "AssessmentQuestion_pkey" PRIMARY KEY ("id")
);

CREATE TABLE "AssessmentQuestionOption" (
    "id" SERIAL NOT NULL,
    "seedKey" VARCHAR(120),
    "questionId" INTEGER NOT NULL,
    "textEn" VARCHAR(500) NOT NULL,
    "textAr" VARCHAR(500) NOT NULL,
    "points" INTEGER NOT NULL DEFAULT 0,
    "displayOrder" INTEGER NOT NULL DEFAULT 0,
    "isActive" BOOLEAN NOT NULL DEFAULT true,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,
    CONSTRAINT "AssessmentQuestionOption_pkey" PRIMARY KEY ("id")
);

CREATE TABLE "AssessmentClassification" (
    "id" SERIAL NOT NULL,
    "sectionId" INTEGER NOT NULL,
    "nameEn" VARCHAR(150) NOT NULL,
    "nameAr" VARCHAR(150) NOT NULL,
    "minScore" INTEGER NOT NULL,
    "maxScore" INTEGER NOT NULL,
    "displayOrder" INTEGER NOT NULL DEFAULT 0,
    "isActive" BOOLEAN NOT NULL DEFAULT true,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,
    CONSTRAINT "AssessmentClassification_pkey" PRIMARY KEY ("id")
);

CREATE TABLE "AssessmentSubmission" (
    "id" SERIAL NOT NULL,
    "sectionId" INTEGER,
    "classificationId" INTEGER,
    "companyName" VARCHAR(150) NOT NULL,
    "contactPersonName" VARCHAR(150) NOT NULL,
    "email" VARCHAR(150) NOT NULL,
    "phone" VARCHAR(50),
    "sectionTitleEnSnapshot" VARCHAR(255) NOT NULL,
    "sectionTitleArSnapshot" VARCHAR(255) NOT NULL,
    "classificationNameEnSnapshot" VARCHAR(150),
    "classificationNameArSnapshot" VARCHAR(150),
    "classificationMinSnapshot" INTEGER,
    "classificationMaxSnapshot" INTEGER,
    "totalScore" INTEGER NOT NULL DEFAULT 0,
    "status" "AssessmentSubmissionStatus" NOT NULL DEFAULT 'NEW',
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,
    CONSTRAINT "AssessmentSubmission_pkey" PRIMARY KEY ("id")
);

CREATE TABLE "AssessmentAnswer" (
    "id" SERIAL NOT NULL,
    "submissionId" INTEGER NOT NULL,
    "questionId" INTEGER,
    "questionTextEnSnapshot" TEXT NOT NULL,
    "questionTextArSnapshot" TEXT NOT NULL,
    "questionTypeSnapshot" "AssessmentQuestionType" NOT NULL,
    "questionOrderSnapshot" INTEGER NOT NULL,
    "answerValueSnapshot" JSONB NOT NULL,
    "answerDisplayEnSnapshot" TEXT NOT NULL,
    "answerDisplayArSnapshot" TEXT NOT NULL,
    "pointsAwarded" INTEGER NOT NULL DEFAULT 0,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "AssessmentAnswer_pkey" PRIMARY KEY ("id")
);

CREATE UNIQUE INDEX "AssessmentSection_seedKey_key" ON "AssessmentSection"("seedKey");
CREATE INDEX "AssessmentSection_isActive_displayOrder_idx" ON "AssessmentSection"("isActive", "displayOrder");
CREATE UNIQUE INDEX "AssessmentQuestion_seedKey_key" ON "AssessmentQuestion"("seedKey");
CREATE INDEX "AssessmentQuestion_sectionId_isActive_displayOrder_idx" ON "AssessmentQuestion"("sectionId", "isActive", "displayOrder");
CREATE UNIQUE INDEX "AssessmentQuestionOption_seedKey_key" ON "AssessmentQuestionOption"("seedKey");
CREATE INDEX "AssessmentQuestionOption_questionId_isActive_displayOrder_idx" ON "AssessmentQuestionOption"("questionId", "isActive", "displayOrder");
CREATE INDEX "AssessmentClassification_sectionId_isActive_minScore_maxScore_idx" ON "AssessmentClassification"("sectionId", "isActive", "minScore", "maxScore");
CREATE INDEX "AssessmentSubmission_createdAt_idx" ON "AssessmentSubmission"("createdAt");
CREATE INDEX "AssessmentSubmission_sectionId_status_createdAt_idx" ON "AssessmentSubmission"("sectionId", "status", "createdAt");
CREATE INDEX "AssessmentSubmission_classificationId_createdAt_idx" ON "AssessmentSubmission"("classificationId", "createdAt");
CREATE INDEX "AssessmentSubmission_email_idx" ON "AssessmentSubmission"("email");
CREATE INDEX "AssessmentAnswer_submissionId_questionOrderSnapshot_idx" ON "AssessmentAnswer"("submissionId", "questionOrderSnapshot");
CREATE INDEX "AssessmentAnswer_questionId_idx" ON "AssessmentAnswer"("questionId");

ALTER TABLE "AssessmentQuestion" ADD CONSTRAINT "AssessmentQuestion_sectionId_fkey" FOREIGN KEY ("sectionId") REFERENCES "AssessmentSection"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "AssessmentQuestionOption" ADD CONSTRAINT "AssessmentQuestionOption_questionId_fkey" FOREIGN KEY ("questionId") REFERENCES "AssessmentQuestion"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "AssessmentClassification" ADD CONSTRAINT "AssessmentClassification_sectionId_fkey" FOREIGN KEY ("sectionId") REFERENCES "AssessmentSection"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "AssessmentSubmission" ADD CONSTRAINT "AssessmentSubmission_sectionId_fkey" FOREIGN KEY ("sectionId") REFERENCES "AssessmentSection"("id") ON DELETE SET NULL ON UPDATE CASCADE;
ALTER TABLE "AssessmentSubmission" ADD CONSTRAINT "AssessmentSubmission_classificationId_fkey" FOREIGN KEY ("classificationId") REFERENCES "AssessmentClassification"("id") ON DELETE SET NULL ON UPDATE CASCADE;
ALTER TABLE "AssessmentAnswer" ADD CONSTRAINT "AssessmentAnswer_submissionId_fkey" FOREIGN KEY ("submissionId") REFERENCES "AssessmentSubmission"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "AssessmentAnswer" ADD CONSTRAINT "AssessmentAnswer_questionId_fkey" FOREIGN KEY ("questionId") REFERENCES "AssessmentQuestion"("id") ON DELETE SET NULL ON UPDATE CASCADE;
