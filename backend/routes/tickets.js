import express from 'express';
import { body, validationResult } from 'express-validator';
import { authenticate, authorize } from '../middleware/auth.js';
import Ticket from '../models/Ticket.js';
import Task from '../models/Task.js';
import Project from '../models/Project.js';

const router = express.Router();

router.post('/', authenticate, [
  body('task').notEmpty().withMessage('Task is required'),
  body('resolutionNotes').trim().notEmpty().withMessage('Resolution notes are required')
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const { task, resolutionNotes } = req.body;

    const taskDoc = await Task.findById(task);
    if (!taskDoc) {
      return res.status(404).json({ message: 'Task not found' });
    }

    if (req.user.role === 'user' && taskDoc.assignedTo?.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: 'Access denied' });
    }

    const existingTicket = await Ticket.findOne({ task, resolvedBy: req.user._id, status: 'pending' });
    if (existingTicket) {
      return res.status(400).json({ message: 'Pending ticket already exists for this task' });
    }

    const ticket = await Ticket.create({
      task,
      resolvedBy: req.user._id,
      resolutionNotes
    });

    await Task.findByIdAndUpdate(task, { status: 'resolved' });

    const populatedTicket = await Ticket.findById(ticket._id)
      .populate('task', 'title description')
      .populate('resolvedBy', 'name email')
      .populate('verifiedBy', 'name email');

    res.status(201).json(populatedTicket);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

router.get('/', authenticate, async (req, res) => {
  try {
    let query = {};

    if (req.user.role === 'user') {
      query = { resolvedBy: req.user._id };
    } else if (req.user.role === 'moderator') {
      const projects = await Project.find({ moderator: req.user._id }).distinct('_id');
      const tasks = await Task.find({ project: { $in: projects } }).distinct('_id');
      query = { task: { $in: tasks } };
    }

    if (req.query.status) {
      query.status = req.query.status;
    }

    const tickets = await Ticket.find(query)
      .populate('task', 'title description project')
      .populate('resolvedBy', 'name email')
      .populate('verifiedBy', 'name email')
      .sort({ resolvedAt: -1 });

    res.json(tickets);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

router.get('/:id', authenticate, async (req, res) => {
  try {
    const ticket = await Ticket.findById(req.params.id)
      .populate('task', 'title description project')
      .populate('resolvedBy', 'name email')
      .populate('verifiedBy', 'name email');

    if (!ticket) {
      return res.status(404).json({ message: 'Ticket not found' });
    }

    if (req.user.role === 'user' && ticket.resolvedBy._id.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: 'Access denied' });
    }

    if (req.user.role === 'moderator') {
      const task = await Task.findById(ticket.task._id || ticket.task);
      const project = await Project.findById(task.project);
      if (project.moderator.toString() !== req.user._id.toString()) {
        return res.status(403).json({ message: 'Access denied' });
      }
    }

    res.json(ticket);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

router.put('/:id/verify', authenticate, authorize('admin', 'moderator'), [
  body('status').isIn(['verified', 'rejected']).withMessage('Status must be verified or rejected')
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const ticket = await Ticket.findById(req.params.id);
    if (!ticket) {
      return res.status(404).json({ message: 'Ticket not found' });
    }

    const task = await Task.findById(ticket.task);
    const project = await Project.findById(task.project);

    if (req.user.role === 'moderator' && project.moderator.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: 'Access denied' });
    }

    ticket.status = req.body.status;
    ticket.verifiedBy = req.user._id;
    ticket.verifiedAt = new Date();

    await ticket.save();

    if (req.body.status === 'rejected') {
      await Task.findByIdAndUpdate(ticket.task, { status: 'in-progress' });
    }

    const populatedTicket = await Ticket.findById(ticket._id)
      .populate('task', 'title description')
      .populate('resolvedBy', 'name email')
      .populate('verifiedBy', 'name email');

    res.json(populatedTicket);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

export default router;

