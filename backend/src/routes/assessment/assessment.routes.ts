import { Router } from "express";
import {
    addClassification,
    addOption,
    addQuestion,
    addSection,
    createPublicSubmission,
    editClassification,
    editOption,
    editQuestion,
    editSection,
    editSubmissionStatus,
    getPublicSection,
    getSubmission,
    listAdminSections,
    listPublicSections,
    listSubmissions,
    removeClassification,
    removeOption,
    removeQuestion,
    removeSection,
    removeSubmission
} from "../../controllers/assessment/assessment.controller";
import { authenticate } from "../../middleware/auth.middleware";
import { requireRole } from "../../middleware/role.middleware";
import { validate, validateQuery } from "../../middleware/validate.middleware";
import { publicWriteLimiter } from "../../middleware/rateLimit.middleware";
import { adminWriteLimiter } from "../../middleware/adminRateLimit.middleware";
import {
    assessmentSubmissionQuerySchema,
    createAssessmentClassificationSchema,
    createAssessmentOptionSchema,
    createAssessmentQuestionSchema,
    createAssessmentSectionSchema,
    submitAssessmentSchema,
    updateAssessmentClassificationSchema,
    updateAssessmentOptionSchema,
    updateAssessmentQuestionSchema,
    updateAssessmentSectionSchema,
    updateAssessmentSubmissionStatusSchema
} from "../../validation/assessment.validation";

const router = Router();

router.get("/sections", listPublicSections);
router.get("/sections/:id", getPublicSection);
router.post("/submissions", publicWriteLimiter, validate(submitAssessmentSchema), createPublicSubmission);

router.use("/admin", authenticate, requireRole("SUPER_ADMIN"));

router.get("/admin/sections", listAdminSections);
router.post("/admin/sections", adminWriteLimiter, validate(createAssessmentSectionSchema), addSection);
router.put("/admin/sections/:id", adminWriteLimiter, validate(updateAssessmentSectionSchema), editSection);
router.delete("/admin/sections/:id", adminWriteLimiter, removeSection);

router.post("/admin/sections/:sectionId/questions", adminWriteLimiter, validate(createAssessmentQuestionSchema), addQuestion);
router.put("/admin/questions/:id", adminWriteLimiter, validate(updateAssessmentQuestionSchema), editQuestion);
router.delete("/admin/questions/:id", adminWriteLimiter, removeQuestion);

router.post("/admin/questions/:questionId/options", adminWriteLimiter, validate(createAssessmentOptionSchema), addOption);
router.put("/admin/options/:id", adminWriteLimiter, validate(updateAssessmentOptionSchema), editOption);
router.delete("/admin/options/:id", adminWriteLimiter, removeOption);

router.post("/admin/sections/:sectionId/classifications", adminWriteLimiter, validate(createAssessmentClassificationSchema), addClassification);
router.put("/admin/classifications/:id", adminWriteLimiter, validate(updateAssessmentClassificationSchema), editClassification);
router.delete("/admin/classifications/:id", adminWriteLimiter, removeClassification);

router.get("/admin/submissions", validateQuery(assessmentSubmissionQuerySchema), listSubmissions);
router.get("/admin/submissions/:id", getSubmission);
router.put("/admin/submissions/:id/status", adminWriteLimiter, validate(updateAssessmentSubmissionStatusSchema), editSubmissionStatus);
router.delete("/admin/submissions/:id", adminWriteLimiter, removeSubmission);

export default router;
