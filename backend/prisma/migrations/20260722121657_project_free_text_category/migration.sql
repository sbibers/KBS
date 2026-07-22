/*
  Warnings:

  - You are about to drop the column `categoryId` on the `Project` table. All the data in the column will be lost.
  - You are about to drop the `ProjectCategory` table. If the table is not empty, all the data it contains will be lost.
  - Added the required column `categoryAr` to the `Project` table without a default value. This is not possible if the table is not empty.
  - Added the required column `categoryEn` to the `Project` table without a default value. This is not possible if the table is not empty.

*/
-- DropForeignKey
ALTER TABLE "Project" DROP CONSTRAINT "Project_categoryId_fkey";

-- AlterTable
ALTER TABLE "Project" DROP COLUMN "categoryId",
ADD COLUMN     "categoryAr" VARCHAR(100) NOT NULL,
ADD COLUMN     "categoryEn" VARCHAR(100) NOT NULL;

-- DropTable
DROP TABLE "ProjectCategory";
