import prisma from "../../lib/prisma";
import { AppError } from "../../middleware/errorHandler";
import { CreateTaskInput, UpdateTaskInput, TaskQuery } from "./task.schema";

export const list = async (userId: string, query: TaskQuery) => {
    const { page, limit, status, search, sortBy, sortOrder } = query;
    const skip = (page - 1) * limit;

    const where: any = { userId };
    if (status) where.status = status;
    if (search) where.title = { contains: search };

    const [tasks, total] = await Promise.all([
        prisma.task.findMany({
            where,
            skip,
            take: limit,
            orderBy: { [sortBy]: sortOrder },
        }),
        prisma.task.count({ where }),
    ]);

    return {
        tasks,
        pagination: {
            page,
            limit,
            total,
            totalPages: Math.ceil(total / limit),
        },
    };
};

export const getById = async (taskId: string, userId: string) => {
    const task = await prisma.task.findFirst({
        where: { id: taskId, userId },
    });
    if (!task) throw new AppError(404, "Task not found");
    return task;
};

export const create = async (userId: string, data: CreateTaskInput) => {
    return prisma.task.create({
        data: {
            ...data,
            dueDate: data.dueDate ? new Date(data.dueDate) : null,
            userId,
        },
    });
};

export const update = async (taskId: string, userId: string, data: UpdateTaskInput) => {
    const task = await prisma.task.findFirst({ where: { id: taskId, userId } });
    if (!task) throw new AppError(404, "Task not found");

    return prisma.task.update({
        where: { id: taskId },
        data: {
            ...data,
            dueDate: data.dueDate !== undefined ? (data.dueDate ? new Date(data.dueDate) : null) : undefined,
        },
    });
};

export const remove = async (taskId: string, userId: string) => {
    const task = await prisma.task.findFirst({ where: { id: taskId, userId } });
    if (!task) throw new AppError(404, "Task not found");

    await prisma.task.delete({ where: { id: taskId } });
};

export const toggle = async (taskId: string, userId: string) => {
    const task = await prisma.task.findFirst({ where: { id: taskId, userId } });
    if (!task) throw new AppError(404, "Task not found");

    const statusCycle: Record<string, string> = {
        TODO: "IN_PROGRESS",
        IN_PROGRESS: "DONE",
        DONE: "TODO",
    };

    return prisma.task.update({
        where: { id: taskId },
        data: { status: statusCycle[task.status] || "TODO" },
    });
};
