import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { 
  Bars3Icon, 
  BellIcon, 
  UserCircleIcon,
  ArrowRightOnRectangleIcon
} from '@heroicons/react/24/outline';
import { useAuth } from '../../contexts/AuthContext';

const AdminHeader = ({ onMenuClick, currentPath }) => {
  const [userMenuOpen, setUserMenuOpen] = useState(false);
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const getPageTitle = (path) => {
    const pathMap = {
      '/admin/dashboard': 'Dashboard',
      '/admin/products': 'Products Management',
      '/admin/stories': 'Stories Management',
      '/admin/brands': 'Brands Management',
      '/admin/categories': 'Categories Management',
      '/admin/users': 'Users Management',
      '/admin/requests': 'Requests Management'
    };
    return pathMap[path] || 'Admin Panel';
  };

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <header className="bg-white/95 backdrop-blur-xl shadow-lg border-b border-gray-200 sticky top-0 z-40">
      <div className="flex items-center justify-between h-16 px-4 sm:px-6 lg:px-8">
        {/* Left side */}
        <div className="flex items-center">
          <motion.button
            whileHover={{ scale: 1.1 }}
            whileTap={{ scale: 0.9 }}
            onClick={onMenuClick}
            className="p-2 rounded-lg text-gray-500 hover:text-golden-600 hover:bg-golden-50 transition-all duration-200 lg:hidden"
          >
            <Bars3Icon className="w-6 h-6" />
          </motion.button>
          
          <div className="ml-4 lg:ml-0">
            <h1 className="text-xl font-bold text-gray-900">
              {getPageTitle(currentPath)}
            </h1>
          </div>
        </div>

        {/* Right side */}
        <div className="flex items-center space-x-3">
          {/* Notifications */}
          <motion.button
            whileHover={{ scale: 1.1 }}
            whileTap={{ scale: 0.9 }}
            className="p-2.5 rounded-lg text-gray-500 hover:text-golden-600 hover:bg-golden-50 transition-all duration-200 relative"
          >
            <BellIcon className="w-5 h-5" />
            <span className="absolute top-1 right-1 w-2 h-2 bg-red-500 rounded-full"></span>
          </motion.button>

          {/* User menu */}
          <div className="relative">
            <motion.button
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              onClick={() => setUserMenuOpen(!userMenuOpen)}
              className="flex items-center space-x-2 p-2 rounded-lg text-gray-700 hover:bg-gray-50 transition-all duration-200 border border-gray-200 hover:border-golden-300"
            >
              <div className="w-8 h-8 rounded-full bg-gradient-to-br from-golden-500 to-golden-600 flex items-center justify-center text-white font-semibold text-sm shadow-md">
                {(user?.first_name?.[0] || user?.firstName?.[0] || 'A').toUpperCase()}
              </div>
              <span className="hidden sm:block text-sm font-medium text-gray-700">
                {user?.first_name || user?.firstName || 'Admin'}
              </span>
            </motion.button>

            {/* User dropdown */}
            {userMenuOpen && (
              <motion.div
                initial={{ opacity: 0, y: -10 }}
                animate={{ opacity: 1, y: 0 }}
                className="absolute right-0 mt-2 w-56 bg-white rounded-xl shadow-2xl py-2 z-50 border border-gray-200 overflow-hidden"
              >
                <div className="px-4 py-3 bg-gradient-to-r from-golden-50 to-white border-b border-gray-200">
                  <div className="font-semibold text-gray-900">{user?.first_name || user?.firstName} {user?.last_name || user?.lastName}</div>
                  <div className="text-xs text-gray-500 mt-1">{user?.email}</div>
                </div>
                
                <button
                  onClick={() => {
                    setUserMenuOpen(false);
                    navigate('/admin/profile');
                  }}
                  className="w-full flex items-center px-4 py-2.5 text-sm text-gray-700 hover:bg-gray-50 transition-colors"
                >
                  <UserCircleIcon className="w-4 h-4 mr-2" />
                  Profile Settings
                </button>
                
                <button
                  onClick={handleLogout}
                  className="w-full flex items-center px-4 py-2.5 text-sm text-red-600 hover:bg-red-50 transition-colors"
                >
                  <ArrowRightOnRectangleIcon className="w-4 h-4 mr-2" />
                  Sign out
                </button>
              </motion.div>
            )}
          </div>
        </div>
      </div>

      {/* Click outside to close user menu */}
      {userMenuOpen && (
        <div 
          className="fixed inset-0 z-40" 
          onClick={() => setUserMenuOpen(false)}
        />
      )}
    </header>
  );
};

export default AdminHeader;



