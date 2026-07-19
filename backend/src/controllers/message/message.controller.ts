import { Request, Response } from "express";

import {
    submitMessage,
    getMessages,
    getMessageById,
    updateMessageStatus,
    deleteMessage
} from "../../services/message.service";

import {
    CreateMessageInput,
    UpdateMessageStatusInput
} from "../../validation/message.validation";


export const submitContactMessage = async (
    req: Request,
    res: Response
) => {

    await submitMessage(
        req.body as CreateMessageInput
    );

    res.status(201).json({
        message: "Message submitted successfully"
    });

};



export const getAllMessages = async (
    req: Request,
    res: Response
) => {

    const messages = await getMessages();

    res.json(messages);

};



export const getMessage = async (
    req: Request,
    res: Response
) => {

    const message = await getMessageById(
        Number(req.params.id)
    );

    res.json(message);

};



export const editMessageStatus = async (
    req: Request,
    res: Response
) => {

    const { status } = req.body as UpdateMessageStatusInput;

    const message = await updateMessageStatus(
        Number(req.params.id),
        status,
        req.admin!.id
    );

    res.json(message);

};



export const removeMessage = async (
    req: Request,
    res: Response
) => {

    await deleteMessage(
        Number(req.params.id),
        req.admin!.id
    );

    res.json({
        message: "Message deleted"
    });

};
