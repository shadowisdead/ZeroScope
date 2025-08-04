import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import axios from 'axios';
import toast from 'react-hot-toast';
import LoadingSpinner from '../components/LoadingSpinner';
import { 
  User, 
  Shield, 
  FileText, 
  MessageSquare, 
  Award, 
  Plus,
  TrendingUp,
  AlertTriangle,
  CheckCircle,
  Clock
} from 'lucide-react';

const Dashboard = () => {
  const { user, isAdmin, isOrganization, isUser } = useAuth();
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchStats();
  }, []);

  const fetchStats = async () => {
    try {
      const response = await axios.get('/api/users/stats');
      setStats(response.data.stats);
    } catch (error) {
      console.error('Error fetching stats:', error);
      toast.error('Failed to load dashboard statistics');
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return <LoadingSpinner className="min-h-screen" />;
  }

  const getStatusColor = (status) => {
    switch (status) {
      case 'pending': return 'text-warning-600 bg-warning-100';
      case 'accepted': return 'text-success-600 bg-success-100';
      case 'resolved': return 'text-primary-600 bg-primary-100';
      case 'rejected': return 'text-danger-600 bg-danger-100';
      default: return 'text-gray-600 bg-gray-100';
    }
  };

  const getSeverityColor = (severity) => {
    switch (severity) {
      case 'critical': return 'text-red-600 bg-red-100';
      case 'high': return 'text-orange-600 bg-orange-100';
      case 'medium': return 'text-yellow-600 bg-yellow-100';
      case 'low': return 'text-green-600 bg-green-100';
      default: return 'text-gray-600 bg-gray-100';
    }
  };

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold text-gray-900">
              Welcome back, {user?.username}!
            </h1>
            <p className="text-gray-600 mt-2">
              {isAdmin && 'Administrator Dashboard'}
              {isOrganization && 'Organization Dashboard'}
              {isUser && 'Security Researcher Dashboard'}
            </p>
          </div>
          <div className="flex items-center space-x-2 text-sm text-gray-500">
            <User className="w-4 h-4" />
            <span className="capitalize">{user?.role}</span>
          </div>
        </div>
      </div>

      {/* Quick Actions */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {isUser && (
          <Link to="/submit-report" className="card p-6 hover:shadow-md transition-shadow">
            <div className="flex items-center space-x-3">
              <div className="w-10 h-10 bg-primary-100 rounded-lg flex items-center justify-center">
                <Plus className="w-5 h-5 text-primary-600" />
              </div>
              <div>
                <h3 className="font-semibold text-gray-900">Submit Report</h3>
                <p className="text-sm text-gray-600">Create a new bug report</p>
              </div>
            </div>
          </Link>
        )}

        {isOrganization && (
          <Link to="/create-program" className="card p-6 hover:shadow-md transition-shadow">
            <div className="flex items-center space-x-3">
              <div className="w-10 h-10 bg-primary-100 rounded-lg flex items-center justify-center">
                <Shield className="w-5 h-5 text-primary-600" />
              </div>
              <div>
                <h3 className="font-semibold text-gray-900">Create Program</h3>
                <p className="text-sm text-gray-600">Start a new bug bounty</p>
              </div>
            </div>
          </Link>
        )}

        <Link to="/programs" className="card p-6 hover:shadow-md transition-shadow">
          <div className="flex items-center space-x-3">
            <div className="w-10 h-10 bg-success-100 rounded-lg flex items-center justify-center">
              <Shield className="w-5 h-5 text-success-600" />
            </div>
            <div>
              <h3 className="font-semibold text-gray-900">Browse Programs</h3>
              <p className="text-sm text-gray-600">View available programs</p>
            </div>
          </div>
        </Link>

        <Link to="/reports" className="card p-6 hover:shadow-md transition-shadow">
          <div className="flex items-center space-x-3">
            <div className="w-10 h-10 bg-warning-100 rounded-lg flex items-center justify-center">
              <FileText className="w-5 h-5 text-warning-600" />
            </div>
            <div>
              <h3 className="font-semibold text-gray-900">View Reports</h3>
              <p className="text-sm text-gray-600">Check your reports</p>
            </div>
          </div>
        </Link>

        <Link to="/messages" className="card p-6 hover:shadow-md transition-shadow">
          <div className="flex items-center space-x-3">
            <div className="w-10 h-10 bg-info-100 rounded-lg flex items-center justify-center">
              <MessageSquare className="w-5 h-5 text-info-600" />
            </div>
            <div>
              <h3 className="font-semibold text-gray-900">Messages</h3>
              <p className="text-sm text-gray-600">View conversations</p>
            </div>
          </div>
        </Link>

        <Link to="/rewards" className="card p-6 hover:shadow-md transition-shadow">
          <div className="flex items-center space-x-3">
            <div className="w-10 h-10 bg-purple-100 rounded-lg flex items-center justify-center">
              <Award className="w-5 h-5 text-purple-600" />
            </div>
            <div>
              <h3 className="font-semibold text-gray-900">Rewards</h3>
              <p className="text-sm text-gray-600">Track your earnings</p>
            </div>
          </div>
        </Link>

        {isAdmin && (
          <Link to="/admin" className="card p-6 hover:shadow-md transition-shadow">
            <div className="flex items-center space-x-3">
              <div className="w-10 h-10 bg-danger-100 rounded-lg flex items-center justify-center">
                <TrendingUp className="w-5 h-5 text-danger-600" />
              </div>
              <div>
                <h3 className="font-semibold text-gray-900">Admin Panel</h3>
                <p className="text-sm text-gray-600">Manage platform</p>
              </div>
            </div>
          </Link>
        )}
      </div>

      {/* Statistics */}
      {stats && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {isUser && stats.reports && (
            <>
              <div className="card p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium text-gray-600">Total Reports</p>
                    <p className="text-2xl font-bold text-gray-900">{stats.reports.total_reports || 0}</p>
                  </div>
                  <div className="w-8 h-8 bg-primary-100 rounded-lg flex items-center justify-center">
                    <FileText className="w-4 h-4 text-primary-600" />
                  </div>
                </div>
              </div>

              <div className="card p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium text-gray-600">Pending</p>
                    <p className="text-2xl font-bold text-warning-600">{stats.reports.pending_reports || 0}</p>
                  </div>
                  <div className="w-8 h-8 bg-warning-100 rounded-lg flex items-center justify-center">
                    <Clock className="w-4 h-4 text-warning-600" />
                  </div>
                </div>
              </div>

              <div className="card p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium text-gray-600">Accepted</p>
                    <p className="text-2xl font-bold text-success-600">{stats.reports.accepted_reports || 0}</p>
                  </div>
                  <div className="w-8 h-8 bg-success-100 rounded-lg flex items-center justify-center">
                    <CheckCircle className="w-4 h-4 text-success-600" />
                  </div>
                </div>
              </div>

              <div className="card p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium text-gray-600">Total Earned</p>
                    <p className="text-2xl font-bold text-purple-600">
                      ${stats.rewards?.total_earned || 0}
                    </p>
                  </div>
                  <div className="w-8 h-8 bg-purple-100 rounded-lg flex items-center justify-center">
                    <Award className="w-4 h-4 text-purple-600" />
                  </div>
                </div>
              </div>
            </>
          )}

          {isOrganization && stats.programs && (
            <>
              <div className="card p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium text-gray-600">Total Programs</p>
                    <p className="text-2xl font-bold text-gray-900">{stats.programs.total_programs || 0}</p>
                  </div>
                  <div className="w-8 h-8 bg-primary-100 rounded-lg flex items-center justify-center">
                    <Shield className="w-4 h-4 text-primary-600" />
                  </div>
                </div>
              </div>

              <div className="card p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium text-gray-600">Active Programs</p>
                    <p className="text-2xl font-bold text-success-600">{stats.programs.active_programs || 0}</p>
                  </div>
                  <div className="w-8 h-8 bg-success-100 rounded-lg flex items-center justify-center">
                    <CheckCircle className="w-4 h-4 text-success-600" />
                  </div>
                </div>
              </div>

              <div className="card p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium text-gray-600">Total Reports</p>
                    <p className="text-2xl font-bold text-warning-600">{stats.reports?.total_reports || 0}</p>
                  </div>
                  <div className="w-8 h-8 bg-warning-100 rounded-lg flex items-center justify-center">
                    <FileText className="w-4 h-4 text-warning-600" />
                  </div>
                </div>
              </div>

              <div className="card p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium text-gray-600">Pending Reports</p>
                    <p className="text-2xl font-bold text-danger-600">{stats.reports?.pending_reports || 0}</p>
                  </div>
                  <div className="w-8 h-8 bg-danger-100 rounded-lg flex items-center justify-center">
                    <AlertTriangle className="w-4 h-4 text-danger-600" />
                  </div>
                </div>
              </div>
            </>
          )}

          {isAdmin && (
            <>
              <div className="card p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium text-gray-600">Total Users</p>
                    <p className="text-2xl font-bold text-gray-900">{stats.users?.total_users || 0}</p>
                  </div>
                  <div className="w-8 h-8 bg-primary-100 rounded-lg flex items-center justify-center">
                    <User className="w-4 h-4 text-primary-600" />
                  </div>
                </div>
              </div>

              <div className="card p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium text-gray-600">Total Programs</p>
                    <p className="text-2xl font-bold text-success-600">{stats.programs?.total_programs || 0}</p>
                  </div>
                  <div className="w-8 h-8 bg-success-100 rounded-lg flex items-center justify-center">
                    <Shield className="w-4 h-4 text-success-600" />
                  </div>
                </div>
              </div>

              <div className="card p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium text-gray-600">Total Reports</p>
                    <p className="text-2xl font-bold text-warning-600">{stats.reports?.total_reports || 0}</p>
                  </div>
                  <div className="w-8 h-8 bg-warning-100 rounded-lg flex items-center justify-center">
                    <FileText className="w-4 h-4 text-warning-600" />
                  </div>
                </div>
              </div>

              <div className="card p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium text-gray-600">Total Rewards</p>
                    <p className="text-2xl font-bold text-purple-600">${stats.rewards?.total_paid || 0}</p>
                  </div>
                  <div className="w-8 h-8 bg-purple-100 rounded-lg flex items-center justify-center">
                    <Award className="w-4 h-4 text-purple-600" />
                  </div>
                </div>
              </div>
            </>
          )}
        </div>
      )}
    </div>
  );
};

export default Dashboard; 