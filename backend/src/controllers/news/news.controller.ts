import { Request, Response } from "express";

import {
    getAllNewsItems,
    getNewsById,
    createNews,
    updateNews,
    deleteNews
} from "../../services/news.service";

import { CreateNewsInput, UpdateNewsInput } from "../../validation/news.validation";


export const getAllNews = async (
    req: Request,
    res: Response
) => {

    const news = await getAllNewsItems(!!req.admin);

    res.json(news);

};



export const getNewsItem = async (
    req: Request,
    res: Response
) => {

    const news = await getNewsById(
        Number(req.params.id),
        !!req.admin
    );

    res.json(news);

};



export const addNews = async (
    req: Request,
    res: Response
) => {

    const news = await createNews({
        ...(req.body as CreateNewsInput),
        authorId: req.admin!.id
    });

    res.status(201).json(news);

};



export const editNews = async (
    req: Request,
    res: Response
) => {

    const news = await updateNews(
        Number(req.params.id),
        req.body as UpdateNewsInput,
        req.admin!.id
    );

    res.json(news);

};



export const removeNews = async (
    req: Request,
    res: Response
) => {

    await deleteNews(
        Number(req.params.id),
        req.admin!.id
    );

    res.json({
        message: "News deleted"
    });

};
