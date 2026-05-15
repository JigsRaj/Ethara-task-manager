const router = require('express').Router();
const { createTask, listTasks, getTask, updateTask, deleteTask } = require('../controllers/task.controller');
const { authenticate, requireProjectRole, requireProjectMember } = require('../middleware/auth');
const { validate, taskCreateSchema, taskSchema } = require('../validations/schemas');

router.use(authenticate);

router.post('/:id/tasks', requireProjectRole('ADMIN'), validate(taskCreateSchema), createTask);
router.get('/:id/tasks', requireProjectMember, listTasks);
router.get('/:id/tasks/:taskId', requireProjectMember, getTask);
router.put('/:id/tasks/:taskId', requireProjectMember, validate(taskSchema), updateTask);
router.delete('/:id/tasks/:taskId', requireProjectRole('ADMIN'), deleteTask);

module.exports = router;
