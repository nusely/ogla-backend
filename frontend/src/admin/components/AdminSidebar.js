import React from 'react';
import { motion } from 'framer-motion';
import { 
  HomeIcon, 
  CubeIcon, 
  DocumentTextIcon, 
  TagIcon, 
  Squares2X2Icon, 
  UsersIcon, 
  UserCircleIcon,
  UserGroupIcon,
  ClipboardDocumentListIcon,
  ChatBubbleLeftRightIcon,
  XMarkIcon,
  ClockIcon,
  StarIcon
} from '@heroicons/react/24/outline';

const AdminSidebar = ({ isOpen, onToggle, currentPath, onNavigate, userRole }) => {
  const menuItems = [
    {
      name: 'Dashboard',
      path: '/admin/dashboard',
      icon: HomeIcon,
      color: 'text-blue-600'
    },
    {
      name: 'Products',
      path: '/admin/products',
      icon: CubeIcon,
      color: 'text-green-600'
    },
    {
      name: 'Stories',
      path: '/admin/stories',
      icon: DocumentTextIcon,
      color: 'text-purple-600'
    },
    {
      name: 'Brands',
      path: '/admin/brands',
      icon: TagIcon,
      color: 'text-orange-600'
    },
    {
      name: 'Categories',
      path: '/admin/categories',
      icon: Squares2X2Icon,
      color: 'text-red-600'
    },
    {
      name: 'Requests',
      path: '/admin/requests',
      icon: ClipboardDocumentListIcon,
      color: 'text-yellow-600'
    },
    {
      name: 'Reviews',
      path: '/admin/reviews',
      icon: ChatBubbleLeftRightIcon,
      color: 'text-pink-600'
    },
    // Only show Activities for super admin
    ...(userRole === 'super_admin' ? [{
      name: 'Activities',
      path: '/admin/activities',
      icon: ClockIcon,
      color: 'text-cyan-600'
    }] : []),
          {
        name: 'Featured Products',
        path: '/admin/brand-featured-products',
        icon: StarIcon,
        color: 'text-amber-600'
      },
    {
      name: 'Users',
      path: '/admin/users',
      icon: UsersIcon,
      color: 'text-indigo-600'
    },
    {
      name: 'Clients',
      path: '/admin/clients',
      icon: UserGroupIcon,
      color: 'text-emerald-600'
    },
    {
      name: 'Profile',
      path: '/admin/profile',
      icon: UserCircleIcon,
      color: 'text-teal-600'
    }
  ];

  const handleNavigation = (path) => {
    onNavigate(path);
    if (window.innerWidth < 1024) {
      onToggle();
    }
  };

  return (
    <>
      {/* Mobile Sidebar */}
      <motion.div
        initial={{ x: -300 }}
        animate={{ x: isOpen ? 0 : -300 }}
        transition={{ type: 'spring', damping: 20 }}
        className="fixed inset-y-0 left-0 z-30 w-64 bg-white shadow-2xl lg:hidden border-r border-gray-200"
      >
        <div className="flex items-center justify-between p-4 border-b border-gray-200 bg-gradient-to-r from-golden-50 to-white">
          <div className="flex items-center space-x-3">
            <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-golden-500 to-golden-600 flex items-center justify-center shadow-md">
              <img src="https://res.cloudinary.com/dpznya3mz/image/upload/v1756651335/ogla/static/ogla_icon.webp/ogla_icon.png" alt="Ogla" className="w-full h-full object-cover rounded-lg"/>
            </div>
            <h1 className="text-xl font-bold bg-gradient-to-r from-golden-600 to-golden-700 bg-clip-text text-transparent">Ogla Admin</h1>
          </div>
          <button
            onClick={onToggle}
            className="p-2 rounded-lg hover:bg-gray-100 transition-colors"
          >
            <XMarkIcon className="w-6 h-6 text-gray-600" />
          </button>
        </div>
        
        <nav className="mt-4 px-2">
          {menuItems.map((item) => (
            <motion.button
              key={item.path}
              whileTap={{ scale: 0.95 }}
              onClick={() => handleNavigation(item.path)}
              className={`w-full flex items-center px-4 py-3 text-left rounded-xl transition-all duration-200 mb-1 ${
                currentPath === item.path 
                  ? 'bg-gradient-to-r from-golden-500 to-golden-600 text-white shadow-lg' 
                  : 'hover:bg-gray-50 text-gray-700'
              }`}
            >
              <item.icon className={`w-5 h-5 mr-3 ${
                currentPath === item.path ? 'text-white' : item.color
              }`} />
              <span className={`font-medium ${
                currentPath === item.path ? 'text-white font-semibold' : 'text-gray-700'
              }`}>
                {item.name}
              </span>
            </motion.button>
          ))}
        </nav>
      </motion.div>

      {/* Desktop Sidebar */}
      <div className="hidden lg:block fixed inset-y-0 left-0 z-30 w-64">
        <div className="flex flex-col h-full bg-white shadow-xl border-r border-gray-200">
          <div className="flex items-center h-16 px-4 border-b border-gray-200 bg-gradient-to-r from-golden-50 to-white">
            <div className="flex items-center space-x-3">
              <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-golden-500 to-golden-600 flex items-center justify-center shadow-md">
                <img src="https://res.cloudinary.com/dpznya3mz/image/upload/v1756651335/ogla/static/ogla_icon.webp/ogla_icon.png" alt="Ogla" className="w-full h-full object-cover rounded-lg"/>
              </div>
              <h1 className="text-xl font-bold bg-gradient-to-r from-golden-600 to-golden-700 bg-clip-text text-transparent">Ogla Admin</h1>
            </div>
            </div>
            
          <nav className="flex-1 px-3 py-4 space-y-1 overflow-y-auto">
            {menuItems.map((item, index) => (
              <motion.button
                  key={item.path}
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: index * 0.03 }}
                  onClick={() => handleNavigation(item.path)}
                whileHover={{ x: 4 }}
                className={`w-full flex items-center px-4 py-3 text-sm font-medium rounded-xl transition-all duration-200 group ${
                    currentPath === item.path
                    ? 'bg-gradient-to-r from-golden-500 to-golden-600 text-white shadow-lg shadow-golden-500/30'
                      : 'text-gray-700 hover:bg-gray-50 hover:text-gray-900'
                  }`}
                >
                <item.icon className={`w-5 h-5 mr-3 transition-transform group-hover:scale-110 ${
                  currentPath === item.path ? 'text-white' : item.color
                }`} />
                <span className={currentPath === item.path ? 'font-semibold' : ''}>{item.name}</span>
                {currentPath === item.path && (
                  <motion.div
                    layoutId="activeTab"
                    className="ml-auto w-2 h-2 rounded-full bg-white"
                    transition={{ type: "spring", stiffness: 500, damping: 30 }}
                  />
                )}
              </motion.button>
              ))}
            </nav>
        </div>
      </div>
    </>
  );
};

export default AdminSidebar;
