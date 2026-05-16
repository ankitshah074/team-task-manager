const express = require('express');
const prisma = require('../db');
const verifyToken = require('../middleware/auth');

const router = express.Router();

router.use(verifyToken);

// Create project
router.post('/', async (req, res) => {
  try {
    const { name, description } = req.body;
    if (!name) return res.status(400).json({ error: 'Project name is required' });

    const project = await prisma.project.create({
      data: {
        name,
        description,
        creatorId: req.user.id,
        members: {
          create: {
            userId: req.user.id,
            role: 'ADMIN'
          }
        }
      }
    });
    res.status(201).json(project);
  } catch (err) {
    res.status(500).json({ error: 'Server error' });
  }
});

// Get all projects for current user
router.get('/', async (req, res) => {
  try {
    const projects = await prisma.project.findMany({
      where: {
        members: {
          some: { userId: req.user.id }
        }
      },
      include: {
        members: { include: { user: { select: { id: true, name: true, email: true } } } }
      }
    });
    res.json(projects);
  } catch (err) {
    res.status(500).json({ error: 'Server error' });
  }
});

// Get project by ID
router.get('/:id', async (req, res) => {
  try {
    const projectId = parseInt(req.params.id);
    const member = await prisma.projectMember.findUnique({
      where: { projectId_userId: { projectId, userId: req.user.id } }
    });
    if (!member) return res.status(403).json({ error: 'Access denied' });

    const tasksQuery = member.role === 'ADMIN' ? {} : { where: { assignedTo: req.user.id } };

    const project = await prisma.project.findUnique({
      where: { id: projectId },
      include: {
        members: { include: { user: { select: { id: true, name: true, email: true } } } },
        tasks: {
          ...tasksQuery,
          include: { assignee: { select: { id: true, name: true, email: true } } }
        }
      }
    });
    res.json(project);
  } catch (err) {
    res.status(500).json({ error: 'Server error' });
  }
});

// Add member (ADMIN only)
router.post('/:id/members', async (req, res) => {
  try {
    const projectId = parseInt(req.params.id);
    const { email } = req.body;
    if (!email) return res.status(400).json({ error: 'Email is required' });

    const requester = await prisma.projectMember.findUnique({
      where: { projectId_userId: { projectId, userId: req.user.id } }
    });

    if (!requester || requester.role !== 'ADMIN') {
      return res.status(403).json({ error: 'Only admins can add members' });
    }

    const userToAdd = await prisma.user.findUnique({ where: { email } });
    if (!userToAdd) return res.status(404).json({ error: 'User not found' });

    const newMember = await prisma.projectMember.create({
      data: {
        projectId,
        userId: userToAdd.id,
        role: 'MEMBER'
      },
      include: { user: { select: { id: true, name: true, email: true } } }
    });

    res.status(201).json(newMember);
  } catch (err) {
    if (err.code === 'P2002') return res.status(400).json({ error: 'User is already a member' });
    res.status(500).json({ error: 'Server error' });
  }
});

// Change member role (ADMIN only)
router.patch('/:id/members/:userId', async (req, res) => {
  try {
    const projectId = parseInt(req.params.id);
    const targetUserId = parseInt(req.params.userId);
    const { role } = req.body;

    if (!role || !['ADMIN', 'MEMBER'].includes(role)) {
      return res.status(400).json({ error: 'Role must be ADMIN or MEMBER' });
    }

    const requester = await prisma.projectMember.findUnique({
      where: { projectId_userId: { projectId, userId: req.user.id } }
    });

    if (!requester || requester.role !== 'ADMIN') {
      return res.status(403).json({ error: 'Only admins can change member roles' });
    }

    if (targetUserId === req.user.id) {
      return res.status(400).json({ error: 'Cannot change your own role' });
    }

    const updated = await prisma.projectMember.update({
      where: { projectId_userId: { projectId, userId: targetUserId } },
      data: { role },
      include: { user: { select: { id: true, name: true, email: true } } }
    });

    res.json(updated);
  } catch (err) {
    res.status(500).json({ error: 'Server error' });
  }
});

// Remove member (ADMIN only)
router.delete('/:id/members/:userId', async (req, res) => {
  try {
    const projectId = parseInt(req.params.id);
    const userIdToRemove = parseInt(req.params.userId);

    const requester = await prisma.projectMember.findUnique({
      where: { projectId_userId: { projectId, userId: req.user.id } }
    });

    if (!requester || requester.role !== 'ADMIN') {
      return res.status(403).json({ error: 'Only admins can remove members' });
    }

    if (userIdToRemove === req.user.id) {
      return res.status(400).json({ error: 'Cannot remove yourself as admin' });
    }

    await prisma.projectMember.delete({
      where: { projectId_userId: { projectId, userId: userIdToRemove } }
    });

    res.json({ message: 'Member removed' });
  } catch (err) {
    res.status(500).json({ error: 'Server error' });
  }
});

module.exports = router;
