import { Response, NextFunction } from "express";
import { AuthRequest } from "../../middleware/auth";
import * as taskService from "./task.service";

export const list = async (req: AuthRequest, res: Response, next: NextFunction) => {
    try {
        const result = await taskService.list(req.userId!, req.query as any);
        res.json(result);
    } catch (err) {
        next(err);
    }
};

export const getById = async (req: AuthRequest, res: Response, next: NextFunction) => {
    try {
        const task = await taskService.getById(req.params.id, req.userId!);
        res.json(task);
    } catch (err) {
        next(err);
    }
};

export const create = async (req: AuthRequest, res: Response, next: NextFunction) => {
    try {
        const task = await taskService.create(req.userId!, req.body);
        res.status(201).json(task);
    } catch (err) {
        next(err);
    }
};

export const update = async (req: AuthRequest, res: Response, next: NextFunction) => {
    try {
        const task = await taskService.update(req.params.id, req.userId!, req.body);
        res.json(task);
    } catch (err) {
        next(err);
    }
};

export const remove = async (req: AuthRequest, res: Response, next: NextFunction) => {
    try {
        await taskService.remove(req.params.id, req.userId!);
        res.status(204).send();
    } catch (err) {
        next(err);
    }
};

export const toggle = async (req: AuthRequest, res: Response, next: NextFunction) => {
    try {
        const task = await taskService.toggle(req.params.id, req.userId!);
        res.json(task);
    } catch (err) {
        next(err);
    }
};
