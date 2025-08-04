import React from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { 
  Shield, 
  Users, 
  Award, 
  MessageSquare, 
  ArrowRight,
  CheckCircle,
  Zap
} from 'lucide-react';

const Home = () => {
  const { isAuthenticated } = useAuth();

  const features = [
    {
      icon: Shield,
      title: 'Bug Bounty Programs',
      description: 'Discover and participate in security programs from leading organizations worldwide.'
    },
    {
      icon: Users,
      title: 'Security Researchers',
      description: 'Connect with talented security researchers and ethical hackers.'
    },
    {
      icon: Award,
      title: 'Rewards & Recognition',
      description: 'Earn rewards for your security findings and get recognized for your contributions.'
    },
    {
      icon: MessageSquare,
      title: 'Secure Communication',
      description: 'Built-in messaging system for seamless communication between researchers and organizations.'
    }
  ];

  const benefits = [
    'Secure JWT-based authentication',
    'Role-based access control',
    'File upload support for reports',
    'Real-time messaging system',
    'Comprehensive reward tracking',
    'Admin dashboard for management'
  ];

  return (
    <div className="min-h-screen">
      {/* Hero Section */}
      <section className="bg-gradient-to-br from-primary-600 to-primary-800 text-white py-20">
        <div className="container mx-auto px-4 text-center">
          <div className="max-w-4xl mx-auto">
            <div className="flex justify-center mb-8">
              <div className="w-20 h-20 bg-white/20 rounded-2xl flex items-center justify-center">
                <Shield className="w-10 h-10" />
              </div>
            </div>
            
            <h1 className="text-5xl md:text-6xl font-bold mb-6">
              ZeroScope
            </h1>
            <p className="text-xl md:text-2xl mb-8 text-primary-100">
              The Ultimate Bug Bounty Platform for Security Researchers and Organizations
            </p>
            <p className="text-lg mb-12 text-primary-200 max-w-2xl mx-auto">
              Connect security researchers with organizations, submit bug reports, 
              and earn rewards in a secure, professional environment.
            </p>
            
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              {!isAuthenticated ? (
                <>
                  <Link to="/register" className="btn bg-white text-primary-600 hover:bg-gray-100">
                    Get Started
                  </Link>
                  <Link to="/programs" className="btn border-2 border-white text-white hover:bg-white hover:text-primary-600">
                    Browse Programs
                  </Link>
                </>
              ) : (
                <>
                  <Link to="/dashboard" className="btn bg-white text-primary-600 hover:bg-gray-100">
                    Go to Dashboard
                  </Link>
                  <Link to="/programs" className="btn border-2 border-white text-white hover:bg-white hover:text-primary-600">
                    View Programs
                  </Link>
                </>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="py-20 bg-white">
        <div className="container mx-auto px-4">
          <div className="text-center mb-16">
            <h2 className="text-3xl md:text-4xl font-bold text-gray-900 mb-4">
              Why Choose ZeroScope?
            </h2>
            <p className="text-xl text-gray-600 max-w-2xl mx-auto">
              A comprehensive platform designed for the modern bug bounty ecosystem
            </p>
          </div>
          
          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-8">
            {features.map((feature, index) => (
              <div key={index} className="text-center">
                <div className="w-16 h-16 bg-primary-100 rounded-xl flex items-center justify-center mx-auto mb-4">
                  <feature.icon className="w-8 h-8 text-primary-600" />
                </div>
                <h3 className="text-xl font-semibold text-gray-900 mb-2">
                  {feature.title}
                </h3>
                <p className="text-gray-600">
                  {feature.description}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Benefits Section */}
      <section className="py-20 bg-gray-50">
        <div className="container mx-auto px-4">
          <div className="max-w-4xl mx-auto">
            <div className="text-center mb-16">
              <h2 className="text-3xl md:text-4xl font-bold text-gray-900 mb-4">
                Platform Features
              </h2>
              <p className="text-xl text-gray-600">
                Everything you need for a successful bug bounty program
              </p>
            </div>
            
            <div className="grid md:grid-cols-2 gap-8">
              <div className="bg-white rounded-lg p-8 shadow-sm">
                <div className="flex items-center mb-4">
                  <Zap className="w-6 h-6 text-primary-600 mr-3" />
                  <h3 className="text-xl font-semibold text-gray-900">
                    For Organizations
                  </h3>
                </div>
                <ul className="space-y-3">
                  <li className="flex items-start">
                    <CheckCircle className="w-5 h-5 text-success-500 mr-3 mt-0.5 flex-shrink-0" />
                    <span>Create and manage bug bounty programs</span>
                  </li>
                  <li className="flex items-start">
                    <CheckCircle className="w-5 h-5 text-success-500 mr-3 mt-0.5 flex-shrink-0" />
                    <span>Review and respond to security reports</span>
                  </li>
                  <li className="flex items-start">
                    <CheckCircle className="w-5 h-5 text-success-500 mr-3 mt-0.5 flex-shrink-0" />
                    <span>Track program performance and metrics</span>
                  </li>
                  <li className="flex items-start">
                    <CheckCircle className="w-5 h-5 text-success-500 mr-3 mt-0.5 flex-shrink-0" />
                    <span>Secure communication with researchers</span>
                  </li>
                </ul>
              </div>
              
              <div className="bg-white rounded-lg p-8 shadow-sm">
                <div className="flex items-center mb-4">
                  <Shield className="w-6 h-6 text-primary-600 mr-3" />
                  <h3 className="text-xl font-semibold text-gray-900">
                    For Researchers
                  </h3>
                </div>
                <ul className="space-y-3">
                  <li className="flex items-start">
                    <CheckCircle className="w-5 h-5 text-success-500 mr-3 mt-0.5 flex-shrink-0" />
                    <span>Submit detailed security reports</span>
                  </li>
                  <li className="flex items-start">
                    <CheckCircle className="w-5 h-5 text-success-500 mr-3 mt-0.5 flex-shrink-0" />
                    <span>Track report status and responses</span>
                  </li>
                  <li className="flex items-start">
                    <CheckCircle className="w-5 h-5 text-success-500 mr-3 mt-0.5 flex-shrink-0" />
                    <span>Earn rewards for accepted findings</span>
                  </li>
                  <li className="flex items-start">
                    <CheckCircle className="w-5 h-5 text-success-500 mr-3 mt-0.5 flex-shrink-0" />
                    <span>Build reputation and track earnings</span>
                  </li>
                </ul>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-20 bg-primary-600 text-white">
        <div className="container mx-auto px-4 text-center">
          <h2 className="text-3xl md:text-4xl font-bold mb-4">
            Ready to Get Started?
          </h2>
          <p className="text-xl mb-8 text-primary-100 max-w-2xl mx-auto">
            Join thousands of security researchers and organizations 
            already using ZeroScope to make the internet safer.
          </p>
          
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            {!isAuthenticated ? (
              <>
                <Link to="/register" className="btn bg-white text-primary-600 hover:bg-gray-100">
                  Create Account
                </Link>
                <Link to="/login" className="btn border-2 border-white text-white hover:bg-white hover:text-primary-600">
                  Sign In
                </Link>
              </>
            ) : (
              <Link to="/dashboard" className="btn bg-white text-primary-600 hover:bg-gray-100">
                Go to Dashboard
                <ArrowRight className="w-4 h-4 ml-2" />
              </Link>
            )}
          </div>
        </div>
      </section>
    </div>
  );
};

export default Home; 