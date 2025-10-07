import React, { useState, useEffect } from 'react';
import axios from 'axios';

const Analytics = () => {
  const [analytics, setAnalytics] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchAnalytics();
  }, []);

  const fetchAnalytics = async () => {
    try {
      const token = localStorage.getItem('token');
      const response = await axios.get('/api/appointments/analytics', {
        headers: { Authorization: `Bearer ${token}` }
      });
      setAnalytics(response.data);
    } catch (error) {
      console.error('Error fetching analytics:', error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return <div className="card mb-8">Loading analytics...</div>;
  }

  if (!analytics) return null;

  const stats = [
    { label: 'Total Appointments', value: analytics.total, color: 'bg-blue-500' },
    { label: 'Pending', value: analytics.pending, color: 'bg-yellow-500' },
    { label: 'Confirmed', value: analytics.confirmed, color: 'bg-indigo-500' },
    { label: 'Completed', value: analytics.completed, color: 'bg-green-500' },
    { label: 'Cancelled', value: analytics.cancelled, color: 'bg-red-500' }
  ];

  const completionRate = analytics.total > 0 
    ? ((analytics.completed / analytics.total) * 100).toFixed(1) 
    : 0;

  return (
    <div className="mb-8">
      {/* Stats Grid */}
      <div className="grid grid-cols-2 md:grid-cols-5 gap-4 mb-8">
        {stats.map((stat, index) => (
          <div key={index} className="card text-center">
            <div className={`w-12 h-12 ${stat.color} rounded-full mx-auto mb-3 flex items-center justify-center`}>
              <span className="text-white font-bold text-xl">{stat.value}</span>
            </div>
            <p className="text-gray-600 text-sm font-medium">{stat.label}</p>
          </div>
        ))}
      </div>

      {/* Additional Insights */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Service Breakdown */}
        <div className="card">
          <h3 className="text-lg font-bold text-gray-800 mb-4">Service Breakdown</h3>
          {analytics.serviceBreakdown.length > 0 ? (
            <div className="space-y-3">
              {analytics.serviceBreakdown.map((service, index) => (
                <div key={index} className="flex justify-between items-center">
                  <span className="text-gray-700">{service._id}</span>
                  <span className="bg-rose-gold text-white px-3 py-1 rounded-full text-sm font-medium">
                    {service.count}
                  </span>
                </div>
              ))}
            </div>
          ) : (
            <p className="text-gray-500">No data available</p>
          )}
        </div>

        {/* Performance Metrics */}
        <div className="card">
          <h3 className="text-lg font-bold text-gray-800 mb-4">Performance</h3>
          <div className="space-y-4">
            <div>
              <div className="flex justify-between mb-2">
                <span className="text-gray-700">Completion Rate</span>
                <span className="font-bold text-green-600">{completionRate}%</span>
              </div>
              <div className="w-full bg-gray-200 rounded-full h-3">
                <div
                  className="bg-green-500 h-3 rounded-full transition-all"
                  style={{ width: `${completionRate}%` }}
                />
              </div>
            </div>

            <div className="pt-4 border-t">
              <p className="text-gray-600 text-sm mb-2">Active Bookings</p>
              <p className="text-3xl font-bold text-gray-800">
                {analytics.pending + analytics.confirmed}
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Analytics;
