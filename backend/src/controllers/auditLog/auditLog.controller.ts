import { Request, Response } from "express";

import {
    getAuditLogs,
    getAuditLogById
} from "../../services/auditLog.service";


export const getAllAuditLogs = async (
    req: Request,
    res: Response
) => {

    const { page, limit, date, timezoneOffset = 0 } = req.pagination!;

    const result = await getAuditLogs(page, limit, date, timezoneOffset);

    res.json(result);

};



export const getAuditLog = async (
    req: Request,
    res: Response
) => {

    const log = await getAuditLogById(
        Number(req.params.id)
    );

    res.json(log);

};
