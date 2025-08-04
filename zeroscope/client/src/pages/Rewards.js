import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import axios from 'axios';
import toast from 'react-hot-toast';
import { Award, DollarSign, Gift, Star, Calendar, Eye } from 'lucide-react';

const Rewards = () => {
  const { user } = useAuth();
  const [rewards, setRewards] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('all'); // all, pending, paid, cancelled

  useEffect(() => {
    fetchRewards();
  }, []);

  const fetchRewards = async () => {
    try {
      let endpoint = '/api/rewards/my-rewards';
      if (user?.role === 'admin') {
        endpoint = '/api/rewards/admin/all';
      }
      
      const response = await axios.get(endpoint);
      setRewards(response.data.rewards || []);
    } catch (error) {
      console.error('Error fetching rewards:', error);
      toast.error('Failed to load rewards');
    } finally {
      setLoading(false);
    }
  };

  const handleStatusUpdate = async (rewardId, newStatus) => {
    try {
      await axios.put(`/api/rewards/${rewardId}/status`, { status: newStatus });
      toast.success(`Reward status updated to ${newStatus}`);
      fetchRewards();
    } catch (error) {
      console.error('Error updating reward status:', error);
      toast.error(error.response?.data?.message || 'Failed to update reward status');
    }
  };

  const getRewardTypeIcon = (type) => {
    switch (type) {
      case 'cash': return <DollarSign className="w-4 h-4" />;
      case 'swag': return <Gift className="w-4 h-4" />;
      case 'points': return <Star className="w-4 h-4" />;
      default: return <Award className="w-4 h-4" />;
    }
  };

  const getStatusColor = (status) => {
    switch (status) {
      case 'pending': return 'text-yellow-600 bg-yellow-100';
      case 'paid': return 'text-green-600 bg-green-100';
      case 'cancelled': return 'text-red-600 bg-red-100';
      default: return 'text-gray-600 bg-gray-100';
    }
  };

  const getRewardTypeColor = (type) => {
    switch (type) {
      case 'cash': return 'text-green-600 bg-green-100';
      case 'swag': return 'text-blue-600 bg-blue-100';
      case 'points': return 'text-purple-600 bg-purple-100';
      default: return 'text-gray-600 bg-gray-100';
    }
  };

  const filteredRewards = rewards.filter(reward => {
    if (filter === 'all') return true;
    return reward.status === filter;
  });

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="mb-8">
          <div className="flex justify-between items-center">
            <div>
              <h1 className="text-3xl font-bold text-gray-900">
                {user?.role === 'admin' ? 'All Rewards' : 'My Rewards'}
              </h1>
              <p className="text-gray-600 mt-2">
                {user?.role === 'admin' 
                  ? 'Manage and track all reward assignments' 
                  : 'Track your earned rewards and their status'
                }
              </p>
            </div>
          </div>

          <div className="mt-6 flex space-x-4">
            <button
              onClick={() => setFilter('all')}
              className={`px-4 py-2 rounded-md text-sm font-medium ${
                filter === 'all' 
                  ? 'bg-primary text-white' 
                  : 'bg-white text-gray-700 hover:bg-gray-50'
              }`}
            >
              All Rewards
            </button>
            <button
              onClick={() => setFilter('pending')}
              className={`px-4 py-2 rounded-md text-sm font-medium ${
                filter === 'pending' 
                  ? 'bg-primary text-white' 
                  : 'bg-white text-gray-700 hover:bg-gray-50'
              }`}
            >
              Pending
            </button>
            <button
              onClick={() => setFilter('paid')}
              className={`px-4 py-2 rounded-md text-sm font-medium ${
                filter === 'paid' 
                  ? 'bg-primary text-white' 
                  : 'bg-white text-gray-700 hover:bg-gray-50'
              }`}
            >
              Paid
            </button>
            <button
              onClick={() => setFilter('cancelled')}
              className={`px-4 py-2 rounded-md text-sm font-medium ${
                filter === 'cancelled' 
                  ? 'bg-primary text-white' 
                  : 'bg-white text-gray-700 hover:bg-gray-50'
              }`}
            >
              Cancelled
            </button>
          </div>
        </div>

        {filteredRewards.length === 0 ? (
          <div className="text-center py-12">
            <div className="text-gray-400 mb-4">
              <Award className="w-16 h-16 mx-auto" />
            </div>
            <h3 className="text-lg font-medium text-gray-900 mb-2">
              {user?.role === 'admin' ? 'No rewards found' : 'No rewards yet'}
            </h3>
            <p className="text-gray-600">
              {user?.role === 'admin' 
                ? 'No rewards match the current filter.'
                : 'Submit bug reports to earn rewards.'
              }
            </p>
          </div>
        ) : (
          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {filteredRewards.map((reward) => (
              <div key={reward.id} className="bg-white rounded-lg shadow-sm border border-gray-200 overflow-hidden">
                <div className="p-6">
                  <div className="flex justify-between items-start mb-4">
                    <div className="flex items-center space-x-2">
                      <span className={`p-2 rounded-full ${getRewardTypeColor(reward.reward_type)}`}>
                        {getRewardTypeIcon(reward.reward_type)}
                      </span>
                      <div>
                        <h3 className="font-semibold text-gray-900 capitalize">
                          {reward.reward_type} Reward
                        </h3>
                        <p className="text-sm text-gray-600">{reward.amount}</p>
                      </div>
                    </div>
                    <span className={`px-2 py-1 rounded-full text-xs font-medium ${getStatusColor(reward.status)}`}>
                      {reward.status}
                    </span>
                  </div>
                  
                  <p className="text-gray-600 text-sm mb-4 line-clamp-2">
                    {reward.description}
                  </p>
                  
                  <div className="space-y-2 text-sm text-gray-500 mb-4">
                    <div className="flex items-center">
                      <Calendar className="w-4 h-4 mr-1" />
                      {new Date(reward.created_at).toLocaleDateString()}
                    </div>
                    {reward.report_title && (
                      <div>Report: {reward.report_title}</div>
                    )}
                    {user?.role === 'admin' && reward.user_username && (
                      <div>User: {reward.user_username}</div>
                    )}
                  </div>

                  <div className="flex space-x-2">
                    <Link
                      to={`/reports/${reward.report_id}`}
                      className="btn btn-secondary btn-sm flex-1"
                    >
                      <Eye className="w-4 h-4 mr-1" />
                      View Report
                    </Link>
                    
                    {user?.role === 'admin' && reward.status === 'pending' && (
                      <div className="flex space-x-1">
                        <button
                          onClick={() => handleStatusUpdate(reward.id, 'paid')}
                          className="btn btn-success btn-sm"
                          title="Mark as Paid"
                        >
                          ✓
                        </button>
                        <button
                          onClick={() => handleStatusUpdate(reward.id, 'cancelled')}
                          className="btn btn-danger btn-sm"
                          title="Cancel"
                        >
                          ✕
                        </button>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default Rewards; 