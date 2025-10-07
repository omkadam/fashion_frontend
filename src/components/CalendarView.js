import React, { useState, useEffect } from 'react';
import Calendar from 'react-calendar';
import 'react-calendar/dist/Calendar.css';
import axios from 'axios';

const CalendarView = () => {
  const [selectedDate, setSelectedDate] = useState(new Date());
  const [appointments, setAppointments] = useState([]);
  const [filteredAppointments, setFilteredAppointments] = useState([]);
  const [appointmentDates, setAppointmentDates] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchAppointments();
  }, []);

  useEffect(() => {
    filterAppointmentsByDate();
    highlightDatesWithAppointments();
  }, [appointments, selectedDate]);

  const fetchAppointments = async () => {
    try {
      const token = localStorage.getItem('token');
      const response = await axios.get('/api/appointments', {
        headers: { Authorization: `Bearer ${token}` }
      });
      setAppointments(response.data);
    } catch (error) {
      console.error('Error fetching appointments:', error);
    } finally {
      setLoading(false);
    }
  };

  const filterAppointmentsByDate = () => {
    const filtered = appointments.filter((apt) => {
      const aptDate = new Date(apt.preferredDate);
      return (
        aptDate.getDate() === selectedDate.getDate() &&
        aptDate.getMonth() === selectedDate.getMonth() &&
        aptDate.getFullYear() === selectedDate.getFullYear()
      );
    });
    setFilteredAppointments(filtered);
  };

  const highlightDatesWithAppointments = () => {
    const dates = appointments.map((apt) => {
      const date = new Date(apt.preferredDate);
      return date.toDateString();
    });
    setAppointmentDates([...new Set(dates)]);
  };

  const getTileContent = ({ date, view }) => {
    if (view === 'month') {
      const dateString = date.toDateString();
      const count = appointments.filter((apt) => {
        const aptDate = new Date(apt.preferredDate);
        return aptDate.toDateString() === dateString;
      }).length;

      if (count > 0) {
        return (
          <div className="flex justify-center mt-1">
            <div className="bg-rose-gold text-white text-xs rounded-full w-6 h-6 flex items-center justify-center font-semibold">
              {count}
            </div>
          </div>
        );
      }
    }
    return null;
  };

  const getTileClassName = ({ date, view }) => {
    if (view === 'month') {
      const dateString = date.toDateString();
      if (appointmentDates.includes(dateString)) {
        return 'has-appointments';
      }
    }
    return null;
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
      month: 'long',
      year: 'numeric'
    });
  };

  const updateStatus = async (id, newStatus) => {
    try {
      const token = localStorage.getItem('token');
      await axios.patch(
        `/api/appointments/${id}/status`,
        { status: newStatus },
        { headers: { Authorization: `Bearer ${token}` } }
      );
      fetchAppointments();
    } catch (error) {
      alert('Error updating status');
    }
  };

  if (loading) {
    return (
      <div className="card">
        <p className="text-center text-gray-500">Loading calendar...</p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Calendar */}
        <div className="lg:col-span-1">
          <div className="card">
            <h3 className="text-xl font-bold text-gray-800 mb-4">Appointment Calendar</h3>
            <div className="calendar-container">
              <Calendar
                onChange={setSelectedDate}
                value={selectedDate}
                tileContent={getTileContent}
                tileClassName={getTileClassName}
                className="custom-calendar"
              />
            </div>
            <div className="mt-4 p-3 bg-gray-50 rounded-lg">
              <p className="text-sm text-gray-600 font-medium mb-2">Legend:</p>
              <div className="flex items-center space-x-2">
                <div className="bg-rose-gold text-white text-xs rounded-full w-6 h-6 flex items-center justify-center font-semibold">
                  #
                </div>
                <span className="text-sm text-gray-700">= Number of appointments</span>
              </div>
            </div>
          </div>
        </div>

        {/* Appointments for Selected Date */}
        <div className="lg:col-span-2">
          <div className="card">
            <div className="flex justify-between items-center mb-6">
              <h3 className="text-xl font-bold text-gray-800">
                Appointments on {formatDate(selectedDate)}
              </h3>
              <span className="bg-rose-gold text-white px-4 py-2 rounded-full text-sm font-semibold">
                {filteredAppointments.length} {filteredAppointments.length === 1 ? 'Appointment' : 'Appointments'}
              </span>
            </div>

            {filteredAppointments.length === 0 ? (
              <div className="text-center py-12">
                <svg
                  className="mx-auto h-16 w-16 text-gray-400 mb-4"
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
                <p className="text-gray-500 text-lg">No appointments scheduled for this date</p>
              </div>
            ) : (
              <div className="space-y-4 max-h-[600px] overflow-y-auto">
                {filteredAppointments.map((appointment) => (
                  <div
                    key={appointment._id}
                    className="bg-gray-50 rounded-lg p-5 hover:shadow-md transition-all border border-gray-200"
                  >
                    <div className="flex justify-between items-start mb-3">
                      <div className="flex-1">
                        <h4 className="text-lg font-semibold text-gray-800 mb-1">
                          {appointment.clientName}
                        </h4>
                        <p className="text-gray-600 text-sm">{appointment.email}</p>
                        <p className="text-gray-600 text-sm">{appointment.phone}</p>
                      </div>
                      <span
                        className={`px-3 py-1 rounded-full text-xs font-medium border ${getStatusColor(
                          appointment.status
                        )}`}
                      >
                        {appointment.status.toUpperCase()}
                      </span>
                    </div>

                    <div className="grid grid-cols-2 gap-3 mb-3">
                      <div className="bg-white p-3 rounded-lg">
                        <p className="text-xs text-gray-500 mb-1">Service</p>
                        <p className="text-sm font-medium text-gray-800">
                          {appointment.serviceType}
                        </p>
                      </div>
                      <div className="bg-white p-3 rounded-lg">
                        <p className="text-xs text-gray-500 mb-1">Time</p>
                        <p className="text-sm font-medium text-gray-800">
                          {appointment.preferredTime}
                        </p>
                      </div>
                      {appointment.budget && (
                        <div className="bg-white p-3 rounded-lg">
                          <p className="text-xs text-gray-500 mb-1">Budget</p>
                          <p className="text-sm font-medium text-gray-800">
                            {appointment.budget}
                          </p>
                        </div>
                      )}
                      <div className="bg-white p-3 rounded-lg">
                        <p className="text-xs text-gray-500 mb-1">Booked</p>
                        <p className="text-sm font-medium text-gray-800">
                          {new Date(appointment.createdAt).toLocaleDateString('en-IN')}
                        </p>
                      </div>
                    </div>

                    {appointment.message && (
                      <div className="bg-white p-3 rounded-lg mb-3">
                        <p className="text-xs text-gray-500 mb-1">Message</p>
                        <p className="text-sm text-gray-700">{appointment.message}</p>
                      </div>
                    )}

                    {/* Quick Actions */}
                    <div className="flex flex-wrap gap-2 pt-3 border-t border-gray-200">
                      {appointment.status === 'pending' && (
                        <button
                          onClick={() => updateStatus(appointment._id, 'confirmed')}
                          className="bg-blue-500 hover:bg-blue-600 text-white text-xs py-2 px-3 rounded-lg transition-all"
                        >
                          Confirm
                        </button>
                      )}
                      {appointment.status === 'confirmed' && (
                        <button
                          onClick={() => updateStatus(appointment._id, 'completed')}
                          className="bg-green-500 hover:bg-green-600 text-white text-xs py-2 px-3 rounded-lg transition-all"
                        >
                          Complete
                        </button>
                      )}
                      {appointment.status !== 'cancelled' && (
                        <button
                          onClick={() => updateStatus(appointment._id, 'cancelled')}
                          className="bg-yellow-500 hover:bg-yellow-600 text-white text-xs py-2 px-3 rounded-lg transition-all"
                        >
                          Cancel
                        </button>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Monthly Overview */}
      <div className="card">
        <h3 className="text-xl font-bold text-gray-800 mb-4">Monthly Overview</h3>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <div className="bg-yellow-50 p-4 rounded-lg border border-yellow-200">
            <p className="text-yellow-800 font-semibold text-2xl">
              {appointments.filter((apt) => {
                const date = new Date(apt.preferredDate);
                return (
                  date.getMonth() === selectedDate.getMonth() &&
                  date.getFullYear() === selectedDate.getFullYear() &&
                  apt.status === 'pending'
                );
              }).length}
            </p>
            <p className="text-yellow-700 text-sm">Pending This Month</p>
          </div>

          <div className="bg-blue-50 p-4 rounded-lg border border-blue-200">
            <p className="text-blue-800 font-semibold text-2xl">
              {appointments.filter((apt) => {
                const date = new Date(apt.preferredDate);
                return (
                  date.getMonth() === selectedDate.getMonth() &&
                  date.getFullYear() === selectedDate.getFullYear() &&
                  apt.status === 'confirmed'
                );
              }).length}
            </p>
            <p className="text-blue-700 text-sm">Confirmed This Month</p>
          </div>

          <div className="bg-green-50 p-4 rounded-lg border border-green-200">
            <p className="text-green-800 font-semibold text-2xl">
              {appointments.filter((apt) => {
                const date = new Date(apt.preferredDate);
                return (
                  date.getMonth() === selectedDate.getMonth() &&
                  date.getFullYear() === selectedDate.getFullYear() &&
                  apt.status === 'completed'
                );
              }).length}
            </p>
            <p className="text-green-700 text-sm">Completed This Month</p>
          </div>

          <div className="bg-gray-50 p-4 rounded-lg border border-gray-200">
            <p className="text-gray-800 font-semibold text-2xl">
              {appointments.filter((apt) => {
                const date = new Date(apt.preferredDate);
                return (
                  date.getMonth() === selectedDate.getMonth() &&
                  date.getFullYear() === selectedDate.getFullYear()
                );
              }).length}
            </p>
            <p className="text-gray-700 text-sm">Total This Month</p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default CalendarView;
