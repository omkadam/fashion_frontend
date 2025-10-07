import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import Analytics from './Analytics';
import CalendarView from './CalendarView';

const AdminDashboard = () => {
  const [appointments, setAppointments] = useState([]);
  const [filteredAppointments, setFilteredAppointments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [statusFilter, setStatusFilter] = useState('all');
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedAppointment, setSelectedAppointment] = useState(null);
  const [notes, setNotes] = useState('');
  const [activeTab, setActiveTab] = useState('list'); // 'list' or 'calendar'
  const navigate = useNavigate();

  useEffect(() => {
    fetchAppointments();
  }, []);

  useEffect(() => {
    filterAppointments();
  }, [appointments, statusFilter, searchTerm]);

  const fetchAppointments = async () => {
    try {
      const token = localStorage.getItem('token');
      const response = await axios.get('/api/appointments', {
        headers: { Authorization: `Bearer ${token}` }
      });
      setAppointments(response.data);
    } catch (error) {
      if (error.response?.status === 401) {
        handleLogout();
      }
    } finally {
      setLoading(false);
    }
  };

  const filterAppointments = () => {
    let filtered = appointments;

    if (statusFilter !== 'all') {
      filtered = filtered.filter(apt => apt.status === statusFilter);
    }

    if (searchTerm) {
      filtered = filtered.filter(apt =>
        apt.clientName.toLowerCase().includes(searchTerm.toLowerCase()) ||
        apt.email.toLowerCase().includes(searchTerm.toLowerCase()) ||
        apt.phone.includes(searchTerm)
      );
    }

    setFilteredAppointments(filtered);
  };

  const handleStatusUpdate = async (id, newStatus) => {
    try {
      const token = localStorage.getItem('token');
      await axios.patch(
        `/api/appointments/${id}/status`,
        { status: newStatus, notes: notes },
        { headers: { Authorization: `Bearer ${token}` } }
      );
      fetchAppointments();
      setSelectedAppointment(null);
      setNotes('');
    } catch (error) {
      alert('Error updating status');
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Are you sure you want to delete this appointment?')) return;

    try {
      const token = localStorage.getItem('token');
      await axios.delete(`/api/appointments/${id}`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      fetchAppointments();
    } catch (error) {
      alert('Error deleting appointment');
    }
  };

  const handleLogout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    navigate('/admin/login');
  };

  const getStatusColor = (status) => {
    const colors = {
      pending: 'bg-yellow-100 text-yellow-800 border-yellow-300',
      confirmed: 'bg-blue-100 text-blue-800 border-blue-300',
      completed: 'bg-green-100 text-green-800 border-green-300',
      cancelled: 'bg-red-100 text-red-800 border-red-300'
    };
    return colors[status] || 'bg-gray-100 text-gray-800';
  };

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString('en-IN', {
      day: 'numeric',
      month: 'short',
      year: 'numeric'
    });
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-gray-600 text-xl">Loading...</div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-white shadow-sm border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
          <div className="flex justify-between items-center">
            <div>
              <h1 className="text-3xl font-bold text-gray-800">Admin Dashboard</h1>
              <p className="text-gray-600 mt-1">Manage your appointments</p>
            </div>
            <button
              onClick={handleLogout}
              className="btn-secondary"
            >
              Logout
            </button>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Analytics Section */}
        <Analytics />

        {/* Tab Navigation */}
        <div className="bg-white rounded-xl shadow-md mb-8 overflow-hidden">
          <div className="flex border-b border-gray-200">
            <button
              onClick={() => setActiveTab('list')}
              className={`flex-1 py-4 px-6 font-medium transition-all ${
                activeTab === 'list'
                  ? 'bg-rose-gold text-white'
                  : 'bg-white text-gray-600 hover:bg-gray-50'
              }`}
            >
              <span className="flex items-center justify-center">
                <svg
                  className="w-5 h-5 mr-2"
                  fill="none"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M4 6h16M4 10h16M4 14h16M4 18h16"
                  />
                </svg>
                List View
              </span>
            </button>
            <button
              onClick={() => setActiveTab('calendar')}
              className={`flex-1 py-4 px-6 font-medium transition-all ${
                activeTab === 'calendar'
                  ? 'bg-rose-gold text-white'
                  : 'bg-white text-gray-600 hover:bg-gray-50'
              }`}
            >
              <span className="flex items-center justify-center">
                <svg
                  className="w-5 h-5 mr-2"
                  fill="none"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z"
                  />
                </svg>
                Calendar View
              </span>
            </button>
          </div>
        </div>

        {/* Calendar View */}
        {activeTab === 'calendar' && <CalendarView />}

        {/* List View */}
        {activeTab === 'list' && (
          <>
            {/* Filters */}
            <div className="bg-white rounded-xl shadow-md p-6 mb-8">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {/* Search */}
                <div>
                  <label className="block text-gray-700 font-medium mb-2">
                    Search
                  </label>
                  <input
                    type="text"
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    placeholder="Search by name, email, or phone..."
                    className="input-field"
                  />
                </div>

                {/* Status Filter */}
                <div>
                  <label className="block text-gray-700 font-medium mb-2">
                    Filter by Status
                  </label>
                  <select
                    value={statusFilter}
                    onChange={(e) => setStatusFilter(e.target.value)}
                    className="input-field"
                  >
                    <option value="all">All Appointments</option>
                    <option value="pending">Pending</option>
                    <option value="confirmed">Confirmed</option>
                    <option value="completed">Completed</option>
                    <option value="cancelled">Cancelled</option>
                  </select>
                </div>
              </div>
            </div>

            {/* Appointments List */}
            <div className="space-y-4">
              <h2 className="text-2xl font-bold text-gray-800 mb-4">
                Appointments ({filteredAppointments.length})
              </h2>

              {filteredAppointments.length === 0 ? (
                <div className="card text-center py-12">
                  <p className="text-gray-500 text-lg">No appointments found</p>
                </div>
              ) : (
                filteredAppointments.map((appointment) => (
                  <div key={appointment._id} className="card">
                    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                      {/* Client Info */}
                      <div className="lg:col-span-2">
                        <div className="flex items-start justify-between mb-4">
                          <div>
                            <h3 className="text-xl font-semibold text-gray-800">
                              {appointment.clientName}
                            </h3>
                            <p className="text-gray-600">{appointment.email}</p>
                            <p className="text-gray-600">{appointment.phone}</p>
                          </div>
                          <span
                            className={`px-3 py-1 rounded-full text-sm font-medium border ${getStatusColor(
                              appointment.status
                            )}`}
                          >
                            {appointment.status.toUpperCase()}
                          </span>
                        </div>

                        <div className="grid grid-cols-2 gap-4 text-sm">
                          <div>
                            <p className="text-gray-500">Service</p>
                            <p className="font-medium text-gray-800">
                              {appointment.serviceType}
                            </p>
                          </div>
                          <div>
                            <p className="text-gray-500">Budget</p>
                            <p className="font-medium text-gray-800">
                              {appointment.budget || 'Not specified'}
                            </p>
                          </div>
                          <div>
                            <p className="text-gray-500">Preferred Date</p>
                            <p className="font-medium text-gray-800">
                              {formatDate(appointment.preferredDate)}
                            </p>
                          </div>
                          <div>
                            <p className="text-gray-500">Preferred Time</p>
                            <p className="font-medium text-gray-800">
                              {appointment.preferredTime}
                            </p>
                          </div>
                        </div>

                        {appointment.message && (
                          <div className="mt-4">
                            <p className="text-gray-500 text-sm">Message</p>
                            <p className="text-gray-700 mt-1">{appointment.message}</p>
                          </div>
                        )}

                        {appointment.notes && (
                          <div className="mt-4 bg-gray-50 p-3 rounded-lg">
                            <p className="text-gray-500 text-sm font-medium">Admin Notes</p>
                            <p className="text-gray-700 mt-1">{appointment.notes}</p>
                          </div>
                        )}
                      </div>

                      {/* Quick Actions */}
                      <div className="flex flex-col space-y-3">
                        <p className="text-gray-700 font-medium mb-2">Quick Actions</p>
                        
                        {appointment.status === 'pending' && (
                          <button
                            onClick={() => handleStatusUpdate(appointment._id, 'confirmed')}
                            className="bg-blue-500 hover:bg-blue-600 text-white py-2 px-4 rounded-lg transition-all"
                          >
                            Confirm
                          </button>
                        )}

                        {appointment.status === 'confirmed' && (
                          <button
                            onClick={() => handleStatusUpdate(appointment._id, 'completed')}
                            className="bg-green-500 hover:bg-green-600 text-white py-2 px-4 rounded-lg transition-all"
                          >
                            Mark Complete
                          </button>
                        )}

                        <button
                          onClick={() => {
                            setSelectedAppointment(appointment);
                            setNotes(appointment.notes || '');
                          }}
                          className="bg-gray-500 hover:bg-gray-600 text-white py-2 px-4 rounded-lg transition-all"
                        >
                          Add Notes
                        </button>

                        <button
                          onClick={() => handleStatusUpdate(appointment._id, 'cancelled')}
                          className="bg-yellow-500 hover:bg-yellow-600 text-white py-2 px-4 rounded-lg transition-all"
                        >
                          Cancel
                        </button>

                        <button
                          onClick={() => handleDelete(appointment._id)}
                          className="bg-red-500 hover:bg-red-600 text-white py-2 px-4 rounded-lg transition-all"
                        >
                          Delete
                        </button>

                        <div className="pt-3 border-t">
                          <p className="text-xs text-gray-500">
                            Booked: {formatDate(appointment.createdAt)}
                          </p>
                        </div>
                      </div>
                    </div>
                  </div>
                ))
              )}
            </div>
          </>
        )}
      </div>

      {/* Notes Modal */}
      {selectedAppointment && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-xl max-w-md w-full p-6">
            <h3 className="text-xl font-bold text-gray-800 mb-4">
              Add Notes for {selectedAppointment.clientName}
            </h3>
            <textarea
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              rows="4"
              className="input-field mb-4"
              placeholder="Enter admin notes..."
            />
            <div className="flex space-x-3">
              <button
                onClick={() => handleStatusUpdate(selectedAppointment._id, selectedAppointment.status)}
                className="btn-primary flex-1"
              >
                Save Notes
              </button>
              <button
                onClick={() => {
                  setSelectedAppointment(null);
                  setNotes('');
                }}
                className="btn-secondary flex-1"
              >
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default AdminDashboard;
