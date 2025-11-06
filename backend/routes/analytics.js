import express from 'express';
import { authenticate, authorize } from '../middleware/auth.js';
import Project from '../models/Project.js';
import Task from '../models/Task.js';
import Ticket from '../models/Ticket.js';
import User from '../models/User.js';

const router = express.Router();

router.get('/dashboard', authenticate, async (req, res) => {
  try {
    let projectQuery = {};
    let taskQuery = {};
    let ticketQuery = {};

    if (req.user.role === 'moderator') {
      const projects = await Project.find({ moderator: req.user._id }).distinct('_id');
      projectQuery = { _id: { $in: projects } };
      taskQuery = { project: { $in: projects } };
      const tasks = await Task.find({ project: { $in: projects } }).distinct('_id');
      ticketQuery = { task: { $in: tasks } };
    } else if (req.user.role === 'user') {
      taskQuery = { assignedTo: req.user._id };
      const tasks = await Task.find({ assignedTo: req.user._id }).distinct('_id');
      ticketQuery = { task: { $in: tasks }, resolvedBy: req.user._id };
    }

    const projects = await Project.find(projectQuery);
    const tasks = await Task.find(taskQuery);
    const tickets = await Ticket.find(ticketQuery);

    const projectStatus = {
      active: projects.filter(p => p.status === 'active').length,
      completed: projects.filter(p => p.status === 'completed').length
    };

    const taskDistribution = {
      open: tasks.filter(t => t.status === 'open').length,
      'in-progress': tasks.filter(t => t.status === 'in-progress').length,
      resolved: tasks.filter(t => t.status === 'resolved').length
    };

    const ticketsResolved = tickets.filter(t => t.status === 'verified').length;

    let ticketsPerUser = [];
    if (req.user.role === 'admin' || req.user.role === 'moderator') {
      const userTickets = await Ticket.aggregate([
        { $match: ticketQuery },
        { $group: { _id: '$resolvedBy', count: { $sum: 1 } } },
        { $lookup: { from: 'users', localField: '_id', foreignField: '_id', as: 'user' } },
        { $unwind: '$user' },
        { $project: { userId: '$_id', userName: '$user.name', userEmail: '$user.email', count: 1 } },
        { $sort: { count: -1 } }
      ]);

      ticketsPerUser = userTickets.map(ut => ({
        userId: ut.userId,
        name: ut.userName,
        email: ut.userEmail,
        count: ut.count
      }));
    }

    let moderatorPerformance = [];
    if (req.user.role === 'admin') {
      const moderators = await User.find({ role: 'moderator' });
      
      for (const moderator of moderators) {
        const modProjects = await Project.find({ moderator: moderator._id });
        const modProjectIds = modProjects.map(p => p._id);
        const modTasks = await Task.find({ project: { $in: modProjectIds } });
        const modTaskIds = modTasks.map(t => t._id);
        const modTickets = await Ticket.find({ task: { $in: modTaskIds } });

        const progress = {
          moderatorId: moderator._id,
          moderatorName: moderator.name,
          moderatorEmail: moderator.email,
          totalProjects: modProjects.length,
          activeProjects: modProjects.filter(p => p.status === 'active').length,
          totalTasks: modTasks.length,
          resolvedTasks: modTasks.filter(t => t.status === 'resolved').length,
          totalTickets: modTickets.length,
          verifiedTickets: modTickets.filter(t => t.status === 'verified').length
        };

        moderatorPerformance.push(progress);
      }
    } else if (req.user.role === 'moderator') {
      const modProjects = await Project.find({ moderator: req.user._id });
      const modProjectIds = modProjects.map(p => p._id);
      const modTasks = await Task.find({ project: { $in: modProjectIds } });
      const modTaskIds = modTasks.map(t => t._id);
      const modTickets = await Ticket.find({ task: { $in: modTaskIds } });

      moderatorPerformance = [{
        moderatorId: req.user._id,
        moderatorName: req.user.name,
        moderatorEmail: req.user.email,
        totalProjects: modProjects.length,
        activeProjects: modProjects.filter(p => p.status === 'active').length,
        totalTasks: modTasks.length,
        resolvedTasks: modTasks.filter(t => t.status === 'resolved').length,
        totalTickets: modTickets.length,
        verifiedTickets: modTickets.filter(t => t.status === 'verified').length
      }];
    }

    res.json({
      projectStatus,
      taskDistribution,
      ticketsResolved,
      ticketsPerUser,
      moderatorPerformance
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

export default router;

