import React, { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import axios from 'axios';
import toast from 'react-hot-toast';
import { ArrowLeft, Download, AlertTriangle, Shield, MessageSquare, Award } from 'lucide-react';

const ReportDetail = () => {
  const { id } = useParams();
  const { user } = useAuth();
  const navigate = useNavigate();
  const [report, setReport] = useState(null);
  const [loading, setLoading] = useState(true);
  const [updating, setUpdating] = useState(false);
  const [showRewardForm, setShowRewardForm] = useState(false);
  const [rewardForm, setRewardForm] = useState({
    reward_type: 'cash',
    amount: '',
    description: ''
  });

  useEffect(() => {
    fetchReport();
  }, [id]);

  const fetchReport = async () => {
    try {
      const response = await axios.get(`/api/reports/${id}`);
      setReport(response.data.report);
    } catch (error) {
      console.error('Error fetching report:', error);
      toast.error('Failed to load report details');
    } finally {
      setLoading(false);
    }
  };

  const handleStatusUpdate = async (newStatus) => {
    setUpdating(true);
    try {
      console.log('Updating report status:', { reportId: id, status: newStatus });

      const response = await axios.put(`/api/reports/${id}/status`, { status: newStatus });
      console.log('Status updated successfully:', response.data);
      toast.success(`Report status updated to ${newStatus}`);
      fetchReport();
    } catch (error) {
      console.error('Error updating status:', error);
      console.error('Error response:', error.response?.data);
      
      if (error.response?.data?.details) {
        const errorDetails = error.response.data.details;
        if (Array.isArray(errorDetails)) {
          const errorMessages = errorDetails.map(err => err.msg).join(', ');
          toast.error(`Validation errors: ${errorMessages}`);
        } else {
          toast.error(error.response.data.error || 'Failed to update status');
        }
      } else if (error.response?.data?.error) {
        toast.error(error.response.data.error);
      } else {
        toast.error('Failed to update status. Please try again.');
      }
    } finally {
      setUpdating(false);
    }
  };

  const handleSeverityUpdate = async (newSeverity) => {
    setUpdating(true);
    try {
      console.log('Updating report severity:', { reportId: id, severity: newSeverity });

      const response = await axios.put(`/api/reports/${id}/severity`, { severity: newSeverity });
      console.log('Severity updated successfully:', response.data);
      toast.success(`Report severity updated to ${newSeverity}`);
      fetchReport();
    } catch (error) {
      console.error('Error updating severity:', error);
      console.error('Error response:', error.response?.data);
      
      if (error.response?.data?.details) {
        const errorDetails = error.response.data.details;
        if (Array.isArray(errorDetails)) {
          const errorMessages = errorDetails.map(err => err.msg).join(', ');
          toast.error(`Validation errors: ${errorMessages}`);
        } else {
          toast.error(error.response.data.error || 'Failed to update severity');
        }
      } else if (error.response?.data?.error) {
        toast.error(error.response.data.error);
      } else {
        toast.error('Failed to update severity. Please try again.');
      }
    } finally {
      setUpdating(false);
    }
  };

  const handleRewardSubmit = async (e) => {
    e.preventDefault();
    
    if (!rewardForm.amount || !rewardForm.description) {
      toast.error('Amount and description are required');
      return;
    }

    setUpdating(true);
    try {
      console.log('Submitting reward data:', {
        report_id: id,
        ...rewardForm
      });

      const response = await axios.post('/api/rewards', {
        report_id: id,
        reward_type: rewardForm.reward_type,
        amount: rewardForm.amount,
        description: rewardForm.description
      });

      console.log('Reward assigned successfully:', response.data);
      toast.success('Reward assigned successfully!');
      setShowRewardForm(false);
      setRewardForm({ reward_type: 'cash', amount: '', description: '' });
      fetchReport();
    } catch (error) {
      console.error('Error assigning reward:', error);
      console.error('Error response:', error.response?.data);
      
      if (error.response?.data?.details) {
        const errorDetails = error.response.data.details;
        if (Array.isArray(errorDetails)) {
          const errorMessages = errorDetails.map(err => err.msg).join(', ');
          toast.error(`Validation errors: ${errorMessages}`);
        } else {
          toast.error(error.response.data.error || 'Failed to assign reward');
        }
      } else if (error.response?.data?.error) {
        toast.error(error.response.data.error);
      } else {
        toast.error('Failed to assign reward. Please try again.');
      }
    } finally {
      setUpdating(false);
    }
  };

  const canManage = user && (user.role === 'admin' || (user.role === 'organization' && report?.org_id === user.id));

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
      </div>
    );
  }

  if (!report) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <h1 className="text-2xl font-bold text-gray-900 mb-4">Report Not Found</h1>
          <p className="text-gray-600 mb-4">The report you're looking for doesn't exist.</p>
          <button onClick={() => navigate('/reports')} className="btn btn-primary">
            Back to Reports
          </button>
        </div>
      </div>
    );
  }

  const getSeverityColor = (severity) => {
    switch (severity) {
      case 'critical': return 'text-red-600 bg-red-100';
      case 'high': return 'text-orange-600 bg-orange-100';
      case 'medium': return 'text-yellow-600 bg-yellow-100';
      case 'low': return 'text-green-600 bg-green-100';
      default: return 'text-gray-600 bg-gray-100';
    }
  };

  const getStatusColor = (status) => {
    switch (status) {
      case 'pending': return 'text-yellow-600 bg-yellow-100';
      case 'accepted': return 'text-green-600 bg-green-100';
      case 'resolved': return 'text-blue-600 bg-blue-100';
      case 'rejected': return 'text-red-600 bg-red-100';
      default: return 'text-gray-600 bg-gray-100';
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="mb-8">
          <button
            onClick={() => navigate(-1)}
            className="flex items-center text-gray-600 hover:text-gray-900 mb-4"
          >
            <ArrowLeft className="w-4 h-4 mr-2" />
            Back
          </button>
          
          <div className="flex justify-between items-start">
            <div>
              <h1 className="text-3xl font-bold text-gray-900">{report.title}</h1>
              <div className="flex items-center space-x-4 mt-2 text-sm text-gray-600">
                <span>By: {report.user_username}</span>
                <span>Program: {report.program_title}</span>
                <span>Created: {new Date(report.created_at).toLocaleDateString()}</span>
              </div>
            </div>
            
            <div className="flex space-x-2">
              <span className={`px-3 py-1 rounded-full text-sm font-medium ${getSeverityColor(report.severity)}`}>
                {report.severity}
              </span>
              <span className={`px-3 py-1 rounded-full text-sm font-medium ${getStatusColor(report.status)}`}>
                {report.status}
              </span>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2 space-y-6">
            <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
              <h2 className="text-xl font-semibold text-gray-900 mb-4 flex items-center">
                <AlertTriangle className="w-5 h-5 mr-2" />
                Description
              </h2>
              <p className="text-gray-700 whitespace-pre-wrap">{report.description}</p>
            </div>

            {report.file_path && (
              <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
                <h2 className="text-xl font-semibold text-gray-900 mb-4">Attachments</h2>
                <a
                  href={`/uploads/${report.file_path}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn btn-secondary"
                >
                  <Download className="w-4 h-4 mr-2" />
                  Download Attachment
                </a>
              </div>
            )}

            {canManage && (
              <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
                <h2 className="text-xl font-semibold text-gray-900 mb-4">Admin Actions</h2>
                
                <div className="space-y-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Update Status
                    </label>
                    <div className="flex space-x-2">
                      {['pending', 'accepted', 'resolved', 'rejected'].map((status) => (
                        <button
                          key={status}
                          onClick={() => handleStatusUpdate(status)}
                          disabled={updating || report.status === status}
                          className={`px-3 py-1 rounded text-sm font-medium ${
                            report.status === status
                              ? 'bg-primary text-white'
                              : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                          }`}
                        >
                          {status}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Update Severity
                    </label>
                    <div className="flex space-x-2">
                      {['low', 'medium', 'high', 'critical'].map((severity) => (
                        <button
                          key={severity}
                          onClick={() => handleSeverityUpdate(severity)}
                          disabled={updating || report.severity === severity}
                          className={`px-3 py-1 rounded text-sm font-medium ${
                            report.severity === severity
                              ? 'bg-primary text-white'
                              : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                          }`}
                        >
                          {severity}
                        </button>
                      ))}
                    </div>
                  </div>

                  {report.status === 'accepted' && (
                    <div>
                      <button
                        onClick={() => setShowRewardForm(!showRewardForm)}
                        className="btn btn-primary"
                      >
                        <Award className="w-4 h-4 mr-2" />
                        Assign Reward
                      </button>
                    </div>
                  )}
                </div>

                {showRewardForm && (
                  <div className="mt-6 p-4 bg-gray-50 rounded-lg">
                    <h3 className="text-lg font-medium text-gray-900 mb-4">Assign Reward</h3>
                    <form onSubmit={handleRewardSubmit} className="space-y-4">
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">
                          Reward Type
                        </label>
                        <select
                          value={rewardForm.reward_type}
                          onChange={(e) => setRewardForm(prev => ({ ...prev, reward_type: e.target.value }))}
                          className="input w-full"
                        >
                          <option value="cash">Cash</option>
                          <option value="swag">Swag</option>
                          <option value="points">Points</option>
                          <option value="other">Other</option>
                        </select>
                      </div>
                      
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">
                          Amount/Value
                        </label>
                        <input
                          type="text"
                          value={rewardForm.amount}
                          onChange={(e) => setRewardForm(prev => ({ ...prev, amount: e.target.value }))}
                          className="input w-full"
                          placeholder="e.g., $500, 1000 points, etc."
                        />
                      </div>
                      
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">
                          Description
                        </label>
                        <textarea
                          value={rewardForm.description}
                          onChange={(e) => setRewardForm(prev => ({ ...prev, description: e.target.value }))}
                          className="input w-full"
                          rows={3}
                          placeholder="Describe the reward..."
                        />
                      </div>
                      
                      <div className="flex space-x-2">
                        <button
                          type="submit"
                          className="btn btn-primary"
                          disabled={updating}
                        >
                          Assign Reward
                        </button>
                        <button
                          type="button"
                          onClick={() => setShowRewardForm(false)}
                          className="btn btn-secondary"
                        >
                          Cancel
                        </button>
                      </div>
                    </form>
                  </div>
                )}
              </div>
            )}
          </div>

          <div className="space-y-6">
            <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
              <h2 className="text-xl font-semibold text-gray-900 mb-4">Report Info</h2>
              <div className="space-y-3">
                <div>
                  <span className="text-sm font-medium text-gray-500">Status</span>
                  <p className="text-sm text-gray-900">{report.status}</p>
                </div>
                <div>
                  <span className="text-sm font-medium text-gray-500">Severity</span>
                  <p className="text-sm text-gray-900">{report.severity}</p>
                </div>
                <div>
                  <span className="text-sm font-medium text-gray-500">Submitted</span>
                  <p className="text-sm text-gray-900">{new Date(report.created_at).toLocaleDateString()}</p>
                </div>
                <div>
                  <span className="text-sm font-medium text-gray-500">Program</span>
                  <p className="text-sm text-gray-900">{report.program_title}</p>
                </div>
                <div>
                  <span className="text-sm font-medium text-gray-500">Reporter</span>
                  <p className="text-sm text-gray-900">{report.user_username}</p>
                </div>
              </div>
            </div>

            <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
              <h2 className="text-xl font-semibold text-gray-900 mb-4 flex items-center">
                <MessageSquare className="w-5 h-5 mr-2" />
                Messages
              </h2>
              <p className="text-gray-600 mb-4">Discuss this report with the team.</p>
              <Link
                to={`/messages?report=${report.id}`}
                className="btn btn-primary w-full"
              >
                View Messages
              </Link>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ReportDetail; 