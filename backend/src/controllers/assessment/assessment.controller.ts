import { Request, Response } from "express";
import {
    createAssessmentClassification,
    createAssessmentOption,
    createAssessmentQuestion,
    createAssessmentSection,
    deleteAssessmentClassification,
    deleteAssessmentOption,
    deleteAssessmentQuestion,
    deleteAssessmentSection,
    deleteAssessmentSubmission,
    getAdminAssessmentSections,
    getAssessmentSubmissionById,
    getAssessmentSubmissions,
    getPublicAssessmentSectionById,
    getPublicAssessmentSections,
    submitAssessment,
    updateAssessmentClassification,
    updateAssessmentOption,
    updateAssessmentQuestion,
    updateAssessmentSection,
    updateAssessmentSubmissionStatus
} from "../../services/assessment.service";
import type {
    AssessmentSubmissionQuery,
    CreateAssessmentClassificationInput,
    CreateAssessmentOptionInput,
    CreateAssessmentQuestionInput,
    CreateAssessmentSectionInput,
    SubmitAssessmentInput,
    UpdateAssessmentClassificationInput,
    UpdateAssessmentOptionInput,
    UpdateAssessmentQuestionInput,
    UpdateAssessmentSectionInput,
    UpdateAssessmentSubmissionStatusInput
} from "../../validation/assessment.validation";

export const listPublicSections = async (_req: Request, res: Response) => {
    res.json(await getPublicAssessmentSections());
};

export const getPublicSection = async (req: Request, res: Response) => {
    res.json(await getPublicAssessmentSectionById(Number(req.params.id)));
};

export const createPublicSubmission = async (req: Request, res: Response) => {
    res.status(201).json(await submitAssessment(req.body as SubmitAssessmentInput));
};

export const listAdminSections = async (_req: Request, res: Response) => {
    res.json(await getAdminAssessmentSections());
};

export const addSection = async (req: Request, res: Response) => {
    res.status(201).json(await createAssessmentSection(req.body as CreateAssessmentSectionInput, req.admin!.id));
};

export const editSection = async (req: Request, res: Response) => {
    res.json(await updateAssessmentSection(Number(req.params.id), req.body as UpdateAssessmentSectionInput, req.admin!.id));
};

export const removeSection = async (req: Request, res: Response) => {
    await deleteAssessmentSection(Number(req.params.id), req.admin!.id);
    res.json({ message: "Assessment section deleted" });
};

export const addQuestion = async (req: Request, res: Response) => {
    res.status(201).json(await createAssessmentQuestion(
        Number(req.params.sectionId), req.body as CreateAssessmentQuestionInput, req.admin!.id
    ));
};

export const editQuestion = async (req: Request, res: Response) => {
    res.json(await updateAssessmentQuestion(
        Number(req.params.id), req.body as UpdateAssessmentQuestionInput, req.admin!.id
    ));
};

export const removeQuestion = async (req: Request, res: Response) => {
    await deleteAssessmentQuestion(Number(req.params.id), req.admin!.id);
    res.json({ message: "Assessment question deleted" });
};

export const addOption = async (req: Request, res: Response) => {
    res.status(201).json(await createAssessmentOption(
        Number(req.params.questionId), req.body as CreateAssessmentOptionInput, req.admin!.id
    ));
};

export const editOption = async (req: Request, res: Response) => {
    res.json(await updateAssessmentOption(
        Number(req.params.id), req.body as UpdateAssessmentOptionInput, req.admin!.id
    ));
};

export const removeOption = async (req: Request, res: Response) => {
    await deleteAssessmentOption(Number(req.params.id), req.admin!.id);
    res.json({ message: "Assessment option deleted" });
};

export const addClassification = async (req: Request, res: Response) => {
    res.status(201).json(await createAssessmentClassification(
        Number(req.params.sectionId), req.body as CreateAssessmentClassificationInput, req.admin!.id
    ));
};

export const editClassification = async (req: Request, res: Response) => {
    res.json(await updateAssessmentClassification(
        Number(req.params.id), req.body as UpdateAssessmentClassificationInput, req.admin!.id
    ));
};

export const removeClassification = async (req: Request, res: Response) => {
    await deleteAssessmentClassification(Number(req.params.id), req.admin!.id);
    res.json({ message: "Assessment classification deleted" });
};

export const listSubmissions = async (req: Request, res: Response) => {
    res.json(await getAssessmentSubmissions(req.pagination as unknown as AssessmentSubmissionQuery));
};

export const getSubmission = async (req: Request, res: Response) => {
    res.json(await getAssessmentSubmissionById(Number(req.params.id)));
};

export const editSubmissionStatus = async (req: Request, res: Response) => {
    const { status } = req.body as UpdateAssessmentSubmissionStatusInput;
    res.json(await updateAssessmentSubmissionStatus(Number(req.params.id), status, req.admin!.id));
};

export const removeSubmission = async (req: Request, res: Response) => {
    await deleteAssessmentSubmission(Number(req.params.id), req.admin!.id);
    res.json({ message: "Assessment submission deleted" });
};
