import { useEffect, useState } from 'react';
import axios from 'axios';
import { useAuth } from '../context/AuthContext';
import {
  FolderKanban,
  CheckSquare,
  Ticket,
  TrendingUp,
  Users,
  Clock
} from 'lucide-react';

interface Stats {
  totalProjects: number;
  totalTasks: number;
  totalTickets: number;
  activeProjects: number;
}

export default function Dashboard() {
  const { user } = useAuth();
  const [stats, setStats] = useState<Stats>({
    totalProjects: 0,
    totalTasks: 0,
    totalTickets: 0,
    activeProjects: 0
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchStats();
  }, []);

  const fetchStats = async () => {
    try {
      const [projectsRes, tasksRes, ticketsRes] = await Promise.all([
        axios.get('/api/projects'),
        axios.get('/api/tasks'),
        axios.get('/api/tickets')
      ]);

      const projects = projectsRes.data;
      const tasks = tasksRes.data;
      const tickets = ticketsRes.data;

      setStats({
        totalProjects: projects.length,
        activeProjects: projects.filter((p: any) => p.status === 'active').length,
        totalTasks: tasks.length,
        totalTickets: tickets.length
      });
    } catch (error) {
      console.error('Failed to fetch stats:', error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-primary-600"></div>
      </div>
    );
  }

  const statCards = [
    {
      title: 'Total Projects',
      value: stats.totalProjects,
      icon: FolderKanban,
      color: 'bg-blue-500',
      bgColor: 'bg-blue-50'
    },
    {
      title: 'Active Projects',
      value: stats.activeProjects,
      icon: TrendingUp,
      color: 'bg-green-500',
      bgColor: 'bg-green-50'
    },
    {
      title: 'Total Tasks',
      value: stats.totalTasks,
      icon: CheckSquare,
      color: 'bg-purple-500',
      bgColor: 'bg-purple-50'
    },
    {
      title: 'Tickets',
      value: stats.totalTickets,
      icon: Ticket,
      color: 'bg-orange-500',
      bgColor: 'bg-orange-50'
    }
  ];

  return (
    <div>
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900 mb-2">Dashboard</h1>
        <p className="text-gray-600">Welcome back, {user?.name}!</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
        {statCards.map((stat, index) => {
          const Icon = stat.icon;
          return (
            <div key={index} className="card">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-gray-600 mb-1">{stat.title}</p>
                  <p className="text-3xl font-bold text-gray-900">{stat.value}</p>
                </div>
                <div className={`${stat.bgColor} p-3 rounded-lg`}>
                  <Icon className={stat.color} size={24} />
                </div>
              </div>
            </div>
          );
        })}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="card">
          <h2 className="text-xl font-semibold text-gray-900 mb-4">Quick Actions</h2>
          <div className="space-y-3">
            {user?.role !== 'user' && (
              <a
                href="/projects"
                className="flex items-center p-4 bg-gray-50 rounded-lg hover:bg-gray-100 transition-colors"
              >
                <FolderKanban className="text-primary-600 mr-3" size={20} />
                <span className="font-medium">Manage Projects</span>
              </a>
            )}
            <a
              href="/tasks"
              className="flex items-center p-4 bg-gray-50 rounded-lg hover:bg-gray-100 transition-colors"
            >
              <CheckSquare className="text-primary-600 mr-3" size={20} />
              <span className="font-medium">View Tasks</span>
            </a>
            <a
              href="/tickets"
              className="flex items-center p-4 bg-gray-50 rounded-lg hover:bg-gray-100 transition-colors"
            >
              <Ticket className="text-primary-600 mr-3" size={20} />
              <span className="font-medium">Manage Tickets</span>
            </a>
            {(user?.role === 'admin' || user?.role === 'moderator') && (
              <a
                href="/analytics"
                className="flex items-center p-4 bg-gray-50 rounded-lg hover:bg-gray-100 transition-colors"
              >
                <TrendingUp className="text-primary-600 mr-3" size={20} />
                <span className="font-medium">View Analytics</span>
              </a>
            )}
          </div>
        </div>

        <div className="card">
          <h2 className="text-xl font-semibold text-gray-900 mb-4">Your Role</h2>
          <div className="space-y-4">
            <div className="p-4 bg-primary-50 rounded-lg">
              <p className="text-sm text-gray-600 mb-1">Current Role</p>
              <p className="text-lg font-semibold text-primary-700 capitalize">{user?.role}</p>
            </div>
            <div className="text-sm text-gray-600">
              {user?.role === 'admin' && (
                <p>You have full system access. Manage users, projects, and view system-wide analytics.</p>
              )}
              {user?.role === 'moderator' && (
                <p>You can create and manage projects, assign tasks, and track team progress.</p>
              )}
              {user?.role === 'user' && (
                <p>You can view assigned tasks, update their status, and resolve tickets.</p>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

