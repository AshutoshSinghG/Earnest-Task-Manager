import { Router } from "express";
import * as taskController from "./task.controller";
import { authenticate } from "../../middleware/auth";
import { validate } from "../../middleware/validate";
import { createTaskSchema, updateTaskSchema, taskQuerySchema } from "./task.schema";

const router = Router();

router.use(authenticate);

router.get("/", validate(taskQuerySchema, "query"), taskController.list);
router.post("/", validate(createTaskSchema), taskController.create);
router.get("/:id", taskController.getById);
router.patch("/:id", validate(updateTaskSchema), taskController.update);
router.delete("/:id", taskController.remove);
router.patch("/:id/toggle", taskController.toggle);

export default router;
