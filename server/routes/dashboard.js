const express = require('express');
const prisma = require('../db');
const verifyToken = require('../middleware/auth');

const router = express.Router();
router.use(verifyToken);

router.get('/project/:projectId', async (req, res) => {
  try {
    const projectId = parseInt(req.params.projectId);
    
    const isMember = await prisma.projectMember.findUnique({
      where: { projectId_userId: { projectId, userId: req.user.id } }
    });
    if (!isMember) return res.status(403).json({ error: 'Access denied' });

    const tasks = await prisma.task.findMany({ where: { projectId } });
    const members = await prisma.projectMember.findMany({ 
      where: { projectId },
      include: { user: { select: { id: true, name: true } } }
    });

    const totalTasks = tasks.length;
    
    const tasksByStatus = {
      TODO: tasks.filter(t => t.status === 'TODO').length,
      IN_PROGRESS: tasks.filter(t => t.status === 'IN_PROGRESS').length,
      DONE: tasks.filter(t => t.status === 'DONE').length
    };

    const tasksPerUser = members.map(m => {
      return {
        userId: m.userId,
        name: m.user.name,
        count: tasks.filter(t => t.assignedTo === m.userId).length
      };
    });

    // Unassigned count
    tasksPerUser.push({
      userId: null,
      name: 'Unassigned',
      count: tasks.filter(t => t.assignedTo === null).length
    });

    const now = new Date();
    const overdueTasks = tasks.filter(t => t.dueDate && new Date(t.dueDate) < now && t.status !== 'DONE').length;

    res.json({
      totalTasks,
      tasksByStatus,
      tasksPerUser,
      overdueTasks
    });
  } catch (err) {
    res.status(500).json({ error: 'Server error' });
  }
});

module.exports = router;
