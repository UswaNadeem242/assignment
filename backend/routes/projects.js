import express from 'express';
import { body, validationResult } from 'express-validator';
import { authenticate, authorize } from '../middleware/auth.js';
import Project from '../models/Project.js';
import Task from '../models/Task.js';
import mongoose from 'mongoose';

const router = express.Router();

router.get('/', authenticate, async (req, res) => {
  try {
    let query = {};
    
    if (req.user.role === 'user') {
      const userTasks = await Task.find({ assignedTo: req.user._id }).distinct('project');
      query = { _id: { $in: userTasks } };
    } else if (req.user.role === 'moderator') {
      query = { moderator: req.user._id };
    }

    const projects = await Project.find(query)
      .populate('moderator', 'name email')
      .sort({ createdAt: -1 });
    
    res.json(projects);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

router.get('/:id', authenticate, async (req, res) => {
  try {
    const project = await Project.findById(req.params.id)
      .populate('moderator', 'name email');
    
    if (!project) {
      return res.status(404).json({ message: 'Project not found' });
    }

    if (req.user.role === 'user') {
      const hasAccess = await Task.findOne({
        project: project._id,
        assignedTo: req.user._id
      });
      if (!hasAccess) {
        return res.status(403).json({ message: 'Access denied' });
      }
    } else if (req.user.role === 'moderator' && project.moderator._id.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: 'Access denied' });
    }

    res.json(project);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

router.post('/', authenticate, authorize('admin', 'moderator'), [
  body('name').trim().notEmpty().withMessage('Project name is required'),
  body('description').optional().trim()
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const { name, description } = req.body;
    let moderator = req.user._id;
    
    if (req.user.role === 'admin') {
      if (req.body.moderator && req.body.moderator.trim() !== '') {
        if (!mongoose.Types.ObjectId.isValid(req.body.moderator)) {
          return res.status(400).json({ message: 'Invalid moderator ID format' });
        }
        moderator = req.body.moderator;
      } else {
        return res.status(400).json({ message: 'Moderator is required for admin' });
      }
    }

    const project = await Project.create({
      name,
      description,
      moderator
    });

    const populatedProject = await Project.findById(project._id)
      .populate('moderator', 'name email');

    res.status(201).json(populatedProject);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

router.put('/:id', authenticate, authorize('admin', 'moderator'), [
  body('name').optional().trim().notEmpty(),
  body('description').optional().trim(),
  body('status').optional().isIn(['active', 'completed'])
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const project = await Project.findById(req.params.id);
    if (!project) {
      return res.status(404).json({ message: 'Project not found' });
    }

    if (req.user.role === 'moderator' && project.moderator.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: 'Access denied' });
    }

    const { name, description, status } = req.body;
    if (name) project.name = name;
    if (description !== undefined) project.description = description;
    if (status) {
      project.status = status;
      if (status === 'completed') {
        project.completedAt = new Date();
      }
    }

    if (req.user.role === 'admin' && req.body.moderator) {
      if (!mongoose.Types.ObjectId.isValid(req.body.moderator)) {
        return res.status(400).json({ message: 'Invalid moderator ID format' });
      }
      project.moderator = req.body.moderator;
    }

    await project.save();

    const populatedProject = await Project.findById(project._id)
      .populate('moderator', 'name email');

    res.json(populatedProject);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

router.delete('/:id', authenticate, authorize('admin', 'moderator'), async (req, res) => {
  try {
    const project = await Project.findById(req.params.id);
    if (!project) {
      return res.status(404).json({ message: 'Project not found' });
    }

    if (req.user.role === 'moderator' && project.moderator.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: 'Access denied' });
    }

    await Task.deleteMany({ project: project._id });
    await Project.findByIdAndDelete(req.params.id);

    res.json({ message: 'Project deleted successfully' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

export default router;

