const router = require('express').Router();
const {
  createProject,
  listProjects,
  getProject,
  updateProject,
  deleteProject,
  addMember,
  removeMember,
} = require('../controllers/project.controller');
const { authenticate, requireProjectRole, requireProjectMember } = require('../middleware/auth');
const { validate, projectSchema, memberSchema } = require('../validations/schemas');

router.use(authenticate);

router.post('/', validate(projectSchema), createProject);
router.get('/', listProjects);
router.get('/:id', requireProjectMember, getProject);
router.put('/:id', requireProjectRole('ADMIN'), validate(projectSchema), updateProject);
router.delete('/:id', requireProjectRole('ADMIN'), deleteProject);
router.post('/:id/members', requireProjectRole('ADMIN'), validate(memberSchema), addMember);
router.delete('/:id/members/:uid', requireProjectRole('ADMIN'), removeMember);

module.exports = router;
