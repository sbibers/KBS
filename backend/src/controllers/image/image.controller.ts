import { Request, Response } from "express";

import {
    createImage,
    getImages,
    getImageById,
    deleteImage
} from "../../services/image.service";

import { AppError } from "../../utils/AppError";


export const uploadImageHandler = async (
    req: Request,
    res: Response
) => {

    if (!req.file) {
        throw new AppError("No image file provided", 400);
    }

    const image = await createImage(
        req.file,
        req.admin!.id
    );

    res.status(201).json(image);

};



export const getAllImages = async (
    req: Request,
    res: Response
) => {

    const images = await getImages();

    res.json(images);

};



export const getImage = async (
    req: Request,
    res: Response
) => {

    const image = await getImageById(
        Number(req.params.id)
    );

    res.json(image);

};



export const removeImage = async (
    req: Request,
    res: Response
) => {

    await deleteImage(
        Number(req.params.id),
        req.admin!.id
    );

    res.json({
        message: "Image deleted"
    });

};
