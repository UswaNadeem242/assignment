import { useEffect, useState } from 'react';
import axios from 'axios';
import { useAuth } from '../context/AuthContext';
import { Plus, CheckCircle, XCircle, Search, Filter } from 'lucide-react';

interface Ticket {
  _id: string;
  task: {
    _id: string;
    title: string;
    description: string;
  };
  resolvedBy: {
    _id: string;
    name: string;
    email: string;
  };
  resolutionNotes: string;
  verifiedBy?: {
    _id: string;
    name: string;
  };
  status: 'pending' | 'verified' | 'rejected';
  resolvedAt: string;
  verifiedAt?: string;
}

interface Task {
  _id: string;
  title: string;
}

export default function Tickets() {
  const { user } = useAuth();
  const [tickets, setTickets] = useState<Ticket[]>([]);
  const [tasks, setTasks] = useState<Task[]>([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [formData, setFormData] = useState({
    task: '',
    resolutionNotes: ''
  });

  useEffect(() => {
    fetchTickets();
    if (user?.role === 'user') {
      fetchUserTasks();
    }
  }, []);

  const fetchTickets = async () => {
    try {
      const response = await axios.get('/api/tickets');
      setTickets(response.data);
    } catch (error) {
      console.error('Failed to fetch tickets:', error);
    } finally {
      setLoading(false);
    }
  };

  const fetchUserTasks = async () => {
    try {
      const response = await axios.get('/api/tasks');
      const userTasks = response.data.filter((t: any) => 
        t.assignedTo?._id === user?.id && t.status !== 'resolved'
      );
      setTasks(userTasks);
    } catch (error) {
      console.error('Failed to fetch tasks:', error);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await axios.post('/api/tickets', formData);
      fetchTickets();
      if (user?.role === 'user') {
        fetchUserTasks();
      }
      setShowModal(false);
      setFormData({ task: '', resolutionNotes: '' });
    } catch (error: any) {
      alert(error.response?.data?.message || 'Failed to create ticket');
    }
  };

  const handleVerify = async (ticketId: string, status: 'verified' | 'rejected') => {
    try {
      await axios.put(`/api/tickets/${ticketId}/verify`, { status });
      fetchTickets();
    } catch (error: any) {
      alert(error.response?.data?.message || 'Failed to verify ticket');
    }
  };

  const filteredTickets = tickets.filter(ticket => {
    const matchesSearch = ticket.task.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
      ticket.resolutionNotes.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesStatus = statusFilter === 'all' || ticket.status === statusFilter;
    return matchesSearch && matchesStatus;
  });

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'verified': return 'bg-green-100 text-green-800';
      case 'rejected': return 'bg-red-100 text-red-800';
      case 'pending': return 'bg-yellow-100 text-yellow-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  if (loading) {
    return <div className="flex justify-center items-center h-64">
      <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-primary-600"></div>
    </div>;
  }

  return (
    <div>
      <div className="flex flex-col md:flex-row md:items-center md:justify-between mb-6">
        <div>
          <h1 className="text-3xl font-bold text-gray-900 mb-2">Tickets</h1>
          <p className="text-gray-600">Manage ticket resolutions and verifications</p>
        </div>
        {user?.role === 'user' && (
          <button
            onClick={() => {
              setFormData({ task: '', resolutionNotes: '' });
              setShowModal(true);
            }}
            className="btn-primary mt-4 md:mt-0"
          >
            <Plus size={20} className="inline mr-2" />
            Resolve Task
          </button>
        )}
      </div>

      <div className="card mb-6">
        <div className="flex flex-col md:flex-row gap-4">
          <div className="flex-1 relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" size={20} />
            <input
              type="text"
              placeholder="Search tickets..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="input-field pl-10"
            />
          </div>
          <div className="relative">
            <Filter className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" size={20} />
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="input-field pl-10 pr-8"
            >
              <option value="all">All Status</option>
              <option value="pending">Pending</option>
              <option value="verified">Verified</option>
              <option value="rejected">Rejected</option>
            </select>
          </div>
        </div>
      </div>

      <div className="space-y-4">
        {filteredTickets.map((ticket) => (
          <div key={ticket._id} className="card hover:shadow-lg transition-shadow">
            <div className="flex items-start justify-between">
              <div className="flex-1">
                <div className="flex items-center gap-3 mb-2">
                  <h3 className="text-lg font-semibold text-gray-900">{ticket.task.title}</h3>
                  <span className={`px-2 py-1 text-xs font-semibold rounded-full ${getStatusColor(ticket.status)}`}>
                    {ticket.status}
                  </span>
                </div>
                <p className="text-sm text-gray-600 mb-3">{ticket.task.description || 'No description'}</p>
                <div className="bg-gray-50 p-4 rounded-lg mb-3">
                  <p className="text-sm font-medium text-gray-700 mb-1">Resolution Notes:</p>
                  <p className="text-sm text-gray-600">{ticket.resolutionNotes}</p>
                </div>
                <div className="flex flex-wrap gap-4 text-sm text-gray-500">
                  <span>Resolved by: <span className="font-medium">{ticket.resolvedBy.name}</span></span>
                  {ticket.verifiedBy && (
                    <span>Verified by: <span className="font-medium">{ticket.verifiedBy.name}</span></span>
                  )}
                  <span>Resolved: <span className="font-medium">{new Date(ticket.resolvedAt).toLocaleDateString()}</span></span>
                  {ticket.verifiedAt && (
                    <span>Verified: <span className="font-medium">{new Date(ticket.verifiedAt).toLocaleDateString()}</span></span>
                  )}
                </div>
              </div>
              {(user?.role === 'admin' || user?.role === 'moderator') && ticket.status === 'pending' && (
                <div className="flex gap-2 ml-4">
                  <button
                    onClick={() => handleVerify(ticket._id, 'verified')}
                    className="p-2 text-green-600 hover:bg-green-50 rounded-lg transition-colors"
                    title="Verify"
                  >
                    <CheckCircle size={20} />
                  </button>
                  <button
                    onClick={() => handleVerify(ticket._id, 'rejected')}
                    className="p-2 text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                    title="Reject"
                  >
                    <XCircle size={20} />
                  </button>
                </div>
              )}
            </div>
          </div>
        ))}
      </div>

      {filteredTickets.length === 0 && (
        <div className="card text-center py-12">
          <p className="text-gray-500">No tickets found</p>
        </div>
      )}

      {showModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-lg max-w-md w-full p-6">
            <h2 className="text-2xl font-bold text-gray-900 mb-4">Resolve Task</h2>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Task</label>
                <select
                  value={formData.task}
                  onChange={(e) => setFormData({ ...formData, task: e.target.value })}
                  className="input-field"
                  required
                >
                  <option value="">Select task</option>
                  {tasks.map((t) => (
                    <option key={t._id} value={t._id}>{t.title}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Resolution Notes</label>
                <textarea
                  value={formData.resolutionNotes}
                  onChange={(e) => setFormData({ ...formData, resolutionNotes: e.target.value })}
                  className="input-field"
                  rows={4}
                  placeholder="Describe how you resolved this task..."
                  required
                />
              </div>
              <div className="flex gap-3 pt-4">
                <button type="submit" className="flex-1 btn-primary">Submit Resolution</button>
                <button
                  type="button"
                  onClick={() => setShowModal(false)}
                  className="flex-1 btn-secondary"
                >
                  Cancel
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

