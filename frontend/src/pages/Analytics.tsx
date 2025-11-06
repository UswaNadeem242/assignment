import { useEffect, useState } from 'react';
import axios from 'axios';
import { useAuth } from '../context/AuthContext';
import {
  BarChart,
  Bar,
  PieChart,
  Pie,
  Cell,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer
} from 'recharts';

interface AnalyticsData {
  projectStatus: {
    active: number;
    completed: number;
  };
  taskDistribution: {
    open: number;
    'in-progress': number;
    resolved: number;
  };
  ticketsResolved: number;
  ticketsPerUser: Array<{
    userId: string;
    name: string;
    email: string;
    count: number;
  }>;
  moderatorPerformance: Array<{
    moderatorId: string;
    moderatorName: string;
    moderatorEmail: string;
    totalProjects: number;
    activeProjects: number;
    totalTasks: number;
    resolvedTasks: number;
    totalTickets: number;
    verifiedTickets: number;
  }>;
}

const COLORS = ['#0ea5e9', '#10b981', '#f59e0b', '#ef4444', '#8b5cf6', '#ec4899'];

export default function Analytics() {
  const { user } = useAuth();
  const [data, setData] = useState<AnalyticsData | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchAnalytics();
  }, []);

  const fetchAnalytics = async () => {
    try {
      const response = await axios.get('/api/analytics/dashboard');
      setData(response.data);
    } catch (error) {
      console.error('Failed to fetch analytics:', error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return <div className="flex justify-center items-center h-64">
      <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-primary-600"></div>
    </div>;
  }

  if (!data) {
    return <div className="card text-center py-12">
      <p className="text-gray-500">No analytics data available</p>
    </div>;
  }

  const projectStatusData = [
    { name: 'Active', value: data.projectStatus.active },
    { name: 'Completed', value: data.projectStatus.completed }
  ];

  const taskDistributionData = [
    { name: 'Open', value: data.taskDistribution.open },
    { name: 'In Progress', value: data.taskDistribution['in-progress'] },
    { name: 'Resolved', value: data.taskDistribution.resolved }
  ];

  const ticketsPerUserData = data.ticketsPerUser.map(u => ({
    name: u.name,
    tickets: u.count
  }));

  const moderatorData = data.moderatorPerformance.map(m => ({
    name: m.moderatorName,
    projects: m.totalProjects,
    tasks: m.totalTasks,
    resolvedTasks: m.resolvedTasks,
    tickets: m.verifiedTickets
  }));

  return (
    <div>
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900 mb-2">Analytics Dashboard</h1>
        <p className="text-gray-600">Insights into your projects and team performance</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
        <div className="card">
          <h2 className="text-xl font-semibold text-gray-900 mb-4">Project Status</h2>
          <ResponsiveContainer width="100%" height={300}>
            <PieChart>
              <Pie
                data={projectStatusData}
                cx="50%"
                cy="50%"
                labelLine={false}
                label={({ name, percent }) => `${name}: ${(percent * 100).toFixed(0)}%`}
                outerRadius={80}
                fill="#8884d8"
                dataKey="value"
              >
                {projectStatusData.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                ))}
              </Pie>
              <Tooltip />
            </PieChart>
          </ResponsiveContainer>
        </div>

        <div className="card">
          <h2 className="text-xl font-semibold text-gray-900 mb-4">Task Distribution</h2>
          <ResponsiveContainer width="100%" height={300}>
            <PieChart>
              <Pie
                data={taskDistributionData}
                cx="50%"
                cy="50%"
                labelLine={false}
                label={({ name, percent }) => `${name}: ${(percent * 100).toFixed(0)}%`}
                outerRadius={80}
                fill="#8884d8"
                dataKey="value"
              >
                {taskDistributionData.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                ))}
              </Pie>
              <Tooltip />
            </PieChart>
          </ResponsiveContainer>
        </div>
      </div>

      {data.ticketsPerUser.length > 0 && (
        <div className="card mb-8">
          <h2 className="text-xl font-semibold text-gray-900 mb-4">Tickets Resolved per User</h2>
          <ResponsiveContainer width="100%" height={300}>
            <BarChart data={ticketsPerUserData}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="name" />
              <YAxis />
              <Tooltip />
              <Legend />
              <Bar dataKey="tickets" fill="#0ea5e9" />
            </BarChart>
          </ResponsiveContainer>
        </div>
      )}

      {data.moderatorPerformance.length > 0 && (
        <div className="card mb-8">
          <h2 className="text-xl font-semibold text-gray-900 mb-4">Moderator Performance</h2>
          <ResponsiveContainer width="100%" height={400}>
            <BarChart data={moderatorData}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="name" />
              <YAxis />
              <Tooltip />
              <Legend />
              <Bar dataKey="projects" fill="#0ea5e9" name="Total Projects" />
              <Bar dataKey="tasks" fill="#10b981" name="Total Tasks" />
              <Bar dataKey="resolvedTasks" fill="#f59e0b" name="Resolved Tasks" />
              <Bar dataKey="tickets" fill="#8b5cf6" name="Verified Tickets" />
            </BarChart>
          </ResponsiveContainer>
        </div>
      )}

      {data.moderatorPerformance.length > 0 && (
        <div className="card">
          <h2 className="text-xl font-semibold text-gray-900 mb-4">Moderator Details</h2>
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b">
                  <th className="text-left py-3 px-4 font-semibold text-gray-700">Moderator</th>
                  <th className="text-left py-3 px-4 font-semibold text-gray-700">Total Projects</th>
                  <th className="text-left py-3 px-4 font-semibold text-gray-700">Active Projects</th>
                  <th className="text-left py-3 px-4 font-semibold text-gray-700">Total Tasks</th>
                  <th className="text-left py-3 px-4 font-semibold text-gray-700">Resolved Tasks</th>
                  <th className="text-left py-3 px-4 font-semibold text-gray-700">Verified Tickets</th>
                </tr>
              </thead>
              <tbody>
                {data.moderatorPerformance.map((mod) => (
                  <tr key={mod.moderatorId} className="border-b hover:bg-gray-50">
                    <td className="py-3 px-4">
                      <div>
                        <p className="font-medium">{mod.moderatorName}</p>
                        <p className="text-sm text-gray-500">{mod.moderatorEmail}</p>
                      </div>
                    </td>
                    <td className="py-3 px-4">{mod.totalProjects}</td>
                    <td className="py-3 px-4">{mod.activeProjects}</td>
                    <td className="py-3 px-4">{mod.totalTasks}</td>
                    <td className="py-3 px-4">{mod.resolvedTasks}</td>
                    <td className="py-3 px-4">{mod.verifiedTickets}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mt-8">
        <div className="card">
          <h3 className="text-lg font-semibold text-gray-900 mb-2">Active Projects</h3>
          <p className="text-3xl font-bold text-primary-600">{data.projectStatus.active}</p>
        </div>
        <div className="card">
          <h3 className="text-lg font-semibold text-gray-900 mb-2">Completed Projects</h3>
          <p className="text-3xl font-bold text-green-600">{data.projectStatus.completed}</p>
        </div>
        <div className="card">
          <h3 className="text-lg font-semibold text-gray-900 mb-2">Tickets Resolved</h3>
          <p className="text-3xl font-bold text-purple-600">{data.ticketsResolved}</p>
        </div>
      </div>
    </div>
  );
}

