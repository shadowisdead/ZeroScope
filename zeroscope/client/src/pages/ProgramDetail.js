import React, { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import axios from 'axios';
import toast from 'react-hot-toast';
import { ArrowLeft, Edit, Calendar, Building, Shield, FileText, AlertTriangle } from 'lucide-react';

const ProgramDetail = () => {
  const { id } = useParams();
  const { user } = useAuth();
  const navigate = useNavigate();
  const [program, setProgram] = useState(null);
  const [loading, setLoading] = useState(true);
  const [editing, setEditing] = useState(false);
  const [formData, setFormData] = useState({});

  useEffect(() => {
    fetchProgram();
  }, [id]);

  const fetchProgram = async () => {
    try {
      const response = await axios.get(`/api/programs/${id}`);
      setProgram(response.data.program);
      setFormData({
        title: response.data.program.title,
        description: response.data.program.description,
        scope: response.data.program.scope || '',
        rules: response.data.program.rules || '',
        status: response.data.program.status
      });
    } catch (error) {
      console.error('Error fetching program:', error);
      toast.error('Failed to load program details');
    } finally {
      setLoading(false);
    }
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!formData.title.trim() || !formData.description.trim()) {
      toast.error('Title and description are required');
      return;
    }

    try {
      await axios.put(`/api/programs/${id}`, formData);
      toast.success('Program updated successfully!');
      setEditing(false);
      fetchProgram();
    } catch (error) {
      console.error('Error updating program:', error);
      toast.error(error.response?.data?.message || 'Failed to update program');
    }
  };

  const canEdit = user && (user.role === 'admin' || (user.role === 'organization' && program?.org_id === user.id));

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
      </div>
    );
  }

  if (!program) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <h1 className="text-2xl font-bold text-gray-900 mb-4">Program Not Found</h1>
          <p className="text-gray-600 mb-4">The program you're looking for doesn't exist.</p>
          <Link to="/programs" className="btn btn-primary">
            Back to Programs
          </Link>
        </div>
      </div>
    );
  }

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
              <h1 className="text-3xl font-bold text-gray-900">{program.title}</h1>
              <div className="flex items-center space-x-4 mt-2 text-sm text-gray-600">
                <div className="flex items-center">
                  <Building className="w-4 h-4 mr-1" />
                  {program.org_name || program.org_username}
                </div>
                <div className="flex items-center">
                  <Calendar className="w-4 h-4 mr-1" />
                  Created {new Date(program.created_at).toLocaleDateString()}
                </div>
                <span className={`badge ${
                  program.status === 'active' ? 'badge-success' : 'badge-warning'
                }`}>
                  {program.status}
                </span>
              </div>
            </div>
            
            {canEdit && !editing && (
              <button
                onClick={() => setEditing(true)}
                className="btn btn-primary"
              >
                <Edit className="w-4 h-4 mr-2" />
                Edit Program
              </button>
            )}
          </div>
        </div>

        {editing ? (
          <div className="bg-white rounded-lg shadow-sm border border-gray-200">
            <form onSubmit={handleSubmit} className="p-6 space-y-6">
              <div>
                <label htmlFor="title" className="block text-sm font-medium text-gray-700 mb-2">
                  Program Title *
                </label>
                <input
                  type="text"
                  id="title"
                  name="title"
                  value={formData.title}
                  onChange={handleChange}
                  className="input w-full"
                  required
                />
              </div>

              <div>
                <label htmlFor="description" className="block text-sm font-medium text-gray-700 mb-2">
                  Description *
                </label>
                <textarea
                  id="description"
                  name="description"
                  value={formData.description}
                  onChange={handleChange}
                  rows={4}
                  className="input w-full"
                  required
                />
              </div>

              <div>
                <label htmlFor="scope" className="block text-sm font-medium text-gray-700 mb-2">
                  Scope
                </label>
                <textarea
                  id="scope"
                  name="scope"
                  value={formData.scope}
                  onChange={handleChange}
                  rows={4}
                  className="input w-full"
                  placeholder="Define the scope of your program"
                />
              </div>

              <div>
                <label htmlFor="rules" className="block text-sm font-medium text-gray-700 mb-2">
                  Rules & Guidelines
                </label>
                <textarea
                  id="rules"
                  name="rules"
                  value={formData.rules}
                  onChange={handleChange}
                  rows={4}
                  className="input w-full"
                  placeholder="Specify rules and guidelines"
                />
              </div>

              <div>
                <label htmlFor="status" className="block text-sm font-medium text-gray-700 mb-2">
                  Status
                </label>
                <select
                  id="status"
                  name="status"
                  value={formData.status}
                  onChange={handleChange}
                  className="input w-full"
                >
                  <option value="active">Active</option>
                  <option value="inactive">Inactive</option>
                </select>
              </div>

              <div className="flex justify-end space-x-4 pt-6 border-t border-gray-200">
                <button
                  type="button"
                  onClick={() => setEditing(false)}
                  className="btn btn-secondary"
                >
                  Cancel
                </button>
                <button type="submit" className="btn btn-primary">
                  Save Changes
                </button>
              </div>
            </form>
          </div>
        ) : (
          <div className="space-y-6">
            <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
              <h2 className="text-xl font-semibold text-gray-900 mb-4 flex items-center">
                <Shield className="w-5 h-5 mr-2" />
                Description
              </h2>
              <p className="text-gray-700 whitespace-pre-wrap">{program.description}</p>
            </div>

            {program.scope && (
              <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
                <h2 className="text-xl font-semibold text-gray-900 mb-4 flex items-center">
                  <FileText className="w-5 h-5 mr-2" />
                  Scope
                </h2>
                <p className="text-gray-700 whitespace-pre-wrap">{program.scope}</p>
              </div>
            )}

            {program.rules && (
              <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
                <h2 className="text-xl font-semibold text-gray-900 mb-4 flex items-center">
                  <AlertTriangle className="w-5 h-5 mr-2" />
                  Rules & Guidelines
                </h2>
                <p className="text-gray-700 whitespace-pre-wrap">{program.rules}</p>
              </div>
            )}

            {user?.role === 'user' && program.status === 'active' && (
              <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
                <h2 className="text-xl font-semibold text-gray-900 mb-4">Submit a Report</h2>
                <p className="text-gray-600 mb-4">
                  Found a security vulnerability? Submit a detailed report to help improve security.
                </p>
                <Link
                  to={`/submit-report?program=${program.id}`}
                  className="btn btn-primary"
                >
                  Submit Bug Report
                </Link>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
};

export default ProgramDetail; 