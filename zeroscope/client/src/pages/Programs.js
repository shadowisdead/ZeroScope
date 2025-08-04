import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import axios from 'axios';
import toast from 'react-hot-toast';
import { Plus, Edit, Eye, Trash2, Calendar, Building } from 'lucide-react';

const Programs = () => {
  const { user } = useAuth();
  const [programs, setPrograms] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('all'); // all, active, inactive

  useEffect(() => {
    fetchPrograms();
  }, []);

  const fetchPrograms = async () => {
    try {
      let endpoint = '/api/programs';
      if (user?.role === 'organization') {
        endpoint = '/api/programs/org/my-programs';
      }
      
      const response = await axios.get(endpoint);
      setPrograms(response.data.programs || []);
    } catch (error) {
      console.error('Error fetching programs:', error);
      toast.error('Failed to load programs');
    } finally {
      setLoading(false);
    }
  };

  const handleDeleteProgram = async (programId) => {
    if (!window.confirm('Are you sure you want to delete this program?')) {
      return;
    }

    try {
      await axios.delete(`/api/programs/${programId}`);
      toast.success('Program deleted successfully');
      fetchPrograms();
    } catch (error) {
      console.error('Error deleting program:', error);
      toast.error(error.response?.data?.message || 'Failed to delete program');
    }
  };

  const filteredPrograms = programs.filter(program => {
    if (filter === 'all') return true;
    return program.status === filter;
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
                {user?.role === 'organization' ? 'My Programs' : 'Bug Bounty Programs'}
              </h1>
              <p className="text-gray-600 mt-2">
                {user?.role === 'organization' 
                  ? 'Manage your bug bounty programs' 
                  : 'Discover and participate in bug bounty programs'
                }
              </p>
            </div>
            {user?.role === 'organization' && (
              <Link
                to="/create-program"
                className="btn btn-primary"
              >
                <Plus className="w-4 h-4 mr-2" />
                Create Program
              </Link>
            )}
          </div>

          {user?.role === 'organization' && (
            <div className="mt-6 flex space-x-4">
              <button
                onClick={() => setFilter('all')}
                className={`px-4 py-2 rounded-md text-sm font-medium ${
                  filter === 'all' 
                    ? 'bg-primary text-white' 
                    : 'bg-white text-gray-700 hover:bg-gray-50'
                }`}
              >
                All Programs
              </button>
              <button
                onClick={() => setFilter('active')}
                className={`px-4 py-2 rounded-md text-sm font-medium ${
                  filter === 'active' 
                    ? 'bg-primary text-white' 
                    : 'bg-white text-gray-700 hover:bg-gray-50'
                }`}
              >
                Active
              </button>
              <button
                onClick={() => setFilter('inactive')}
                className={`px-4 py-2 rounded-md text-sm font-medium ${
                  filter === 'inactive' 
                    ? 'bg-primary text-white' 
                    : 'bg-white text-gray-700 hover:bg-gray-50'
                }`}
              >
                Inactive
              </button>
            </div>
          )}
        </div>

        {filteredPrograms.length === 0 ? (
          <div className="text-center py-12">
            <div className="text-gray-400 mb-4">
              <Building className="w-16 h-16 mx-auto" />
            </div>
            <h3 className="text-lg font-medium text-gray-900 mb-2">
              {user?.role === 'organization' ? 'No programs yet' : 'No programs available'}
            </h3>
            <p className="text-gray-600">
              {user?.role === 'organization' 
                ? 'Create your first bug bounty program to get started.'
                : 'Check back later for new programs.'
              }
            </p>
            {user?.role === 'organization' && (
              <Link to="/create-program" className="btn btn-primary mt-4">
                <Plus className="w-4 h-4 mr-2" />
                Create Your First Program
              </Link>
            )}
          </div>
        ) : (
          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {filteredPrograms.map((program) => (
              <div key={program.id} className="bg-white rounded-lg shadow-sm border border-gray-200 overflow-hidden">
                <div className="p-6">
                  <div className="flex justify-between items-start mb-4">
                    <h3 className="text-lg font-semibold text-gray-900 line-clamp-2">
                      {program.title}
                    </h3>
                    <span className={`badge ${
                      program.status === 'active' ? 'badge-success' : 'badge-warning'
                    }`}>
                      {program.status}
                    </span>
                  </div>
                  
                  <p className="text-gray-600 text-sm mb-4 line-clamp-3">
                    {program.description}
                  </p>
                  
                  <div className="flex items-center text-sm text-gray-500 mb-4">
                    <Calendar className="w-4 h-4 mr-1" />
                    {new Date(program.created_at).toLocaleDateString()}
                  </div>

                  {user?.role === 'organization' ? (
                    <div className="flex space-x-2">
                      <Link
                        to={`/programs/${program.id}`}
                        className="btn btn-secondary btn-sm flex-1"
                      >
                        <Eye className="w-4 h-4 mr-1" />
                        View
                      </Link>
                      <Link
                        to={`/programs/${program.id}/edit`}
                        className="btn btn-primary btn-sm flex-1"
                      >
                        <Edit className="w-4 h-4 mr-1" />
                        Edit
                      </Link>
                      <button
                        onClick={() => handleDeleteProgram(program.id)}
                        className="btn btn-danger btn-sm"
                        title="Delete Program"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  ) : (
                    <Link
                      to={`/programs/${program.id}`}
                      className="btn btn-primary w-full"
                    >
                      <Eye className="w-4 h-4 mr-2" />
                      View Details
                    </Link>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default Programs; 