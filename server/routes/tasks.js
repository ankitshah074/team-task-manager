const express = require('express');
const prisma = require('../db');
const verifyToken = require('../middleware/auth');

const router = express.Router();
router.use(verifyToken);

// Create task (ADMIN only)
router.post('/', async (req, res) => {
  try {
    const { title, description, dueDate, priority, status, projectId, assignedTo } = req.body;
    
    if (!title || !projectId) return res.status(400).json({ error: 'Title and projectId are required' });

    const requester = await prisma.projectMember.findUnique({
      where: { projectId_userId: { projectId, userId: req.user.id } }
    });

    if (!requester) {
      return res.status(403).json({ error: 'Only project members can create tasks' });
    }

    if (assignedTo) {
      const isMember = await prisma.projectMember.findUnique({
        where: { projectId_userId: { projectId, userId: assignedTo } }
      });
      if (!isMember) return res.status(400).json({ error: 'Assignee is not a project member' });
    }

    const task = await prisma.task.create({
      data: { title, description, dueDate: dueDate ? new Date(dueDate) : null, priority, status, projectId, assignedTo },
      include: { assignee: { select: { id: true, name: true, email: true } } }
    });
    res.status(201).json(task);
  } catch (err) {
    res.status(500).json({ error: 'Server error' });
  }
});

// Get tasks for project
router.get('/project/:projectId', async (req, res) => {
  try {
    const projectId = parseInt(req.params.projectId);
    
    const isMember = await prisma.projectMember.findUnique({
      where: { projectId_userId: { projectId, userId: req.user.id } }
    });
    if (!isMember) return res.status(403).json({ error: 'Access denied' });

    const tasksQuery = isMember.role === 'ADMIN' ? {} : { assignedTo: req.user.id };

    const tasks = await prisma.task.findMany({
      where: { projectId, ...tasksQuery },
      include: { assignee: { select: { id: true, name: true, email: true } } }
    });
    res.json(tasks);
  } catch (err) {
    res.status(500).json({ error: 'Server error' });
  }
});

// Get task by ID
router.get('/:id', async (req, res) => {
  try {
    const taskId = parseInt(req.params.id);
    const task = await prisma.task.findUnique({ where: { id: taskId } });
    if (!task) return res.status(404).json({ error: 'Task not found' });

    const isMember = await prisma.projectMember.findUnique({
      where: { projectId_userId: { projectId: task.projectId, userId: req.user.id } }
    });
    if (!isMember) return res.status(403).json({ error: 'Access denied' });

    res.json(task);
  } catch (err) {
    res.status(500).json({ error: 'Server error' });
  }
});

// Update task
router.patch('/:id', async (req, res) => {
  try {
    const taskId = parseInt(req.params.id);
    const { title, description, dueDate, priority, status, assignedTo } = req.body;

    const task = await prisma.task.findUnique({ where: { id: taskId } });
    if (!task) return res.status(404).json({ error: 'Task not found' });

    const requester = await prisma.projectMember.findUnique({
      where: { projectId_userId: { projectId: task.projectId, userId: req.user.id } }
    });

    if (!requester) return res.status(403).json({ error: 'Access denied' });

    // Members can only update status of their assigned tasks
    if (requester.role === 'MEMBER') {
      if (task.assignedTo !== req.user.id) {
        return res.status(403).json({ error: 'Members can only update their assigned tasks' });
      }
      
      const allowedUpdates = Object.keys(req.body);
      if (allowedUpdates.length > 1 || allowedUpdates[0] !== 'status') {
         return res.status(403).json({ error: 'Members can only update task status' });
      }

      const updatedTask = await prisma.task.update({
        where: { id: taskId },
        data: { status },
        include: { assignee: { select: { id: true, name: true, email: true } } }
      });
      return res.json(updatedTask);
    }

    // Admins can update anything
    if (assignedTo && assignedTo !== task.assignedTo) {
      const isMember = await prisma.projectMember.findUnique({
        where: { projectId_userId: { projectId: task.projectId, userId: assignedTo } }
      });
      if (!isMember) return res.status(400).json({ error: 'Assignee is not a project member' });
    }

    const updatedTask = await prisma.task.update({
      where: { id: taskId },
      data: { title, description, dueDate: dueDate ? new Date(dueDate) : undefined, priority, status, assignedTo },
      include: { assignee: { select: { id: true, name: true, email: true } } }
    });
    res.json(updatedTask);
  } catch (err) {
    res.status(500).json({ error: 'Server error' });
  }
});

// Delete task (ADMIN only)
router.delete('/:id', async (req, res) => {
  try {
    const taskId = parseInt(req.params.id);
    const task = await prisma.task.findUnique({ where: { id: taskId } });
    if (!task) return res.status(404).json({ error: 'Task not found' });

    const requester = await prisma.projectMember.findUnique({
      where: { projectId_userId: { projectId: task.projectId, userId: req.user.id } }
    });

    if (!requester || requester.role !== 'ADMIN') {
      return res.status(403).json({ error: 'Only admins can delete tasks' });
    }

    await prisma.task.delete({ where: { id: taskId } });
    res.json({ message: 'Task deleted' });
  } catch (err) {
    res.status(500).json({ error: 'Server error' });
  }
});

module.exports = router;
