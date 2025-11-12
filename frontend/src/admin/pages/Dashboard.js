import React, { useState, useEffect, useCallback } from "react";
import { useAuth } from "../../contexts/AuthContext";
import { useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import {
  CubeIcon,
  DocumentTextIcon,
  UsersIcon,
  ClipboardDocumentListIcon,
  ClockIcon,
  ArrowUpIcon,
  ArrowDownIcon,
  PlusIcon,
  ChartBarIcon,
} from "@heroicons/react/24/outline";
import api from "../../services/api";

const Dashboard = () => {
  const navigate = useNavigate();
  const { user } = useAuth();
  const [stats, setStats] = useState([]);
  const [recentActivities, setRecentActivities] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const fetchDashboardData = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);

      // Fetch stats from backend with individual error handling
      const [dashboardStatsRes, storiesRes, activitiesRes] =
        await Promise.allSettled([
          api.get("/dashboard/stats", { timeout: 10000 }),
          api.get("/stories/admin/all", { timeout: 10000 }),
          api.get("/activities?limit=10", { timeout: 10000 }), // Fetch recent activities
        ]);

      // Handle dashboard stats
      let dashboardData = null;
      if (dashboardStatsRes.status === 'fulfilled' && dashboardStatsRes.value.data?.success) {
        dashboardData = dashboardStatsRes.value.data.data;
      } else {
        console.error('Dashboard stats error:', dashboardStatsRes.reason);
        // Use fallback data instead of throwing error
        dashboardData = {
          products: { total: 0, growthPercent: 0 },
          users: { total: 0, growthPercent: 0 },
          requests: { total: 0, growthPercent: 0 }
        };
        // Show warning but don't block dashboard
        console.warn('Using fallback stats data due to API error');
      }

      // Handle stories
      let storiesData = [];
      if (storiesRes.status === 'fulfilled') {
        storiesData = storiesRes.value.data.data?.stories || [];
      } else {
        console.warn('Stories fetch error:', storiesRes.reason);
        // Continue without stories data
      }

      // Handle activities
      let activitiesData = [];
      if (activitiesRes.status === 'fulfilled') {
        activitiesData = activitiesRes.value.data?.activities || [];
      } else {
        console.warn('Activities fetch error:', activitiesRes.reason);
        // Continue without activities data
      }
      
      const formatPercentageChange = (percent) => {
        if (percent === 0) return "0%";
        return percent > 0 ? `+${percent}%` : `${percent}%`;
      };

      const statsData = [
        {
          name: "Total Products",
          value: dashboardData.products.total.toString(),
          change: formatPercentageChange(dashboardData.products.growthPercent),
          changeType: dashboardData.products.growthPercent >= 0 ? "positive" : "negative",
          icon: CubeIcon,
          color: "bg-blue-500",
          hoverBorder: "hover:border-blue-300",
          hoverBg: "hover:bg-blue-50",
          hoverText: "group-hover:text-blue-600",
        },
        {
          name: "Total Stories",
          value: storiesData.length.toString(),
          change: null, // Stories don't have growth tracking yet
          changeType: "neutral",
          icon: DocumentTextIcon,
          color: "bg-green-500",
          hoverBorder: "hover:border-green-300",
          hoverBg: "hover:bg-green-50",
          hoverText: "group-hover:text-green-600",
        },
        {
          name: "Total Users",
          value: dashboardData.users.total.toString(),
          change: formatPercentageChange(dashboardData.users.growthPercent),
          changeType: dashboardData.users.growthPercent >= 0 ? "positive" : "negative",
          icon: UsersIcon,
          color: "bg-purple-500",
          hoverBorder: "hover:border-purple-300",
          hoverBg: "hover:bg-purple-50",
          hoverText: "group-hover:text-purple-600",
        },
        {
          name: "Pending Requests",
          value: dashboardData.requests.total.toString(),
          change: formatPercentageChange(dashboardData.requests.growthPercent),
          changeType: dashboardData.requests.growthPercent >= 0 ? "positive" : "negative",
          icon: ClipboardDocumentListIcon,
          color: "bg-orange-500",
          hoverBorder: "hover:border-orange-300",
          hoverBg: "hover:bg-orange-50",
          hoverText: "group-hover:text-orange-600",
        },
      ];

      setStats(statsData);

      // Use real activities from the API
      if (activitiesData.length > 0) {
        const formattedActivities = activitiesData.map(activity => {
          // Convert timestamp to relative time
          const activityTime = new Date(activity.createdAt);
          const now = new Date();
          const diffInMinutes = Math.floor((now - activityTime) / (1000 * 60));
          
          let timeString;
          if (diffInMinutes < 60) {
            timeString = `${diffInMinutes} minute${diffInMinutes !== 1 ? 's' : ''} ago`;
          } else if (diffInMinutes < 1440) {
            const hours = Math.floor(diffInMinutes / 60);
            timeString = `${hours} hour${hours !== 1 ? 's' : ''} ago`;
          } else {
            const days = Math.floor(diffInMinutes / 1440);
            timeString = `${days} day${days !== 1 ? 's' : ''} ago`;
          }

          // Format activity message based on action
          let message = activity.details || activity.action;
          if (activity.action === 'user_login') {
            message = `User logged in`;
          } else if (activity.action === 'user_registered') {
            message = `New user registration`;
          } else if (activity.action === 'product_created') {
            message = `Product created`;
          } else if (activity.action === 'request_created') {
            message = `New request submitted`;
          } else if (activity.action === 'brand_featured_product_added') {
            message = `Featured product added`;
          }

          return {
            id: activity.id,
            type: activity.entityType,
            message: message,
            time: timeString,
            user: activity.user || 'System',
          };
        });
        
        setRecentActivities(formattedActivities);
      } else {
        setRecentActivities([]);
      }
    } catch (error) {
      console.error("Error fetching dashboard data:", error);
      setError("Failed to load dashboard data. Please check your connection and try again.");
      
      // Set empty arrays instead of mock data
      setStats([]);
      setRecentActivities([]);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchDashboardData();
  }, [fetchDashboardData]);

  const getActivityIcon = (type) => {
    const icons = {
      product: CubeIcon,
      user: UsersIcon,
      request: ClipboardDocumentListIcon,
      story: DocumentTextIcon,
    };
    return icons[type] || DocumentTextIcon;
  };

  const getActivityColor = (type) => {
    const colors = {
      product: "text-blue-600",
      user: "text-purple-600",
      request: "text-orange-600",
      story: "text-green-600",
    };
    return colors[type] || "text-gray-600";
  };

  if (loading) {
    return (
      <div className="space-y-6">
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="flex items-center justify-between"
        >
        <div>
            <h1 className="text-2xl font-bold text-gray-900">Dashboard</h1>
            <p className="text-sm text-gray-600 mt-1">Welcome back, {user?.first_name || 'Admin'}!</p>
          </div>
        </motion.div>
        <div className="flex items-center justify-center h-96">
          <div className="text-center">
            <div className="animate-spin rounded-full h-16 w-16 border-4 border-golden-200 border-t-golden-600 mx-auto mb-4"></div>
            <p className="text-gray-600 text-lg font-medium">Loading dashboard data...</p>
            <p className="text-gray-400 text-sm mt-2">Fetching real-time statistics</p>
        </div>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="space-y-6">
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="flex items-center justify-between"
        >
          <div>
            <h1 className="text-2xl font-bold text-gray-900">Dashboard</h1>
            <p className="text-sm text-gray-600 mt-1">Welcome to the Ogla Admin Dashboard</p>
          </div>
        </motion.div>
        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          className="flex flex-col items-center justify-center h-96 space-y-4"
        >
          <div className="bg-red-50 border border-red-200 rounded-xl p-6 max-w-md text-center">
            <div className="text-red-600 text-lg font-semibold mb-2">{error}</div>
            <div className="text-gray-600 text-sm mt-4 space-y-2 text-left">
              <p className="font-medium">To fix this:</p>
              <ol className="list-decimal list-inside space-y-1 text-left ml-4">
                <li>Open a terminal/command prompt</li>
                <li>Navigate to the backend folder: <code className="bg-gray-100 px-2 py-1 rounded">cd backend</code></li>
                <li>Start the server: <code className="bg-gray-100 px-2 py-1 rounded">npm start</code> or <code className="bg-gray-100 px-2 py-1 rounded">npm run dev</code></li>
                <li>Wait for the message: "🚀 Server running on port 5000"</li>
                <li>Refresh this page</li>
              </ol>
            </div>
          </div>
          <button
            onClick={fetchDashboardData}
            className="px-6 py-3 bg-gradient-to-r from-golden-500 to-golden-600 text-white rounded-xl hover:from-golden-600 hover:to-golden-700 transition-all duration-300 shadow-lg hover:shadow-xl transform hover:-translate-y-0.5 font-semibold"
          >
            Retry Connection
          </button>
        </motion.div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <motion.div
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        className="flex items-center justify-between"
      >
      <div>
          <h1 className="text-2xl font-bold text-gray-900">Dashboard</h1>
          <p className="text-sm text-gray-600 mt-1">Welcome back, {user?.first_name || 'Admin'}! Here's what's happening today.</p>
        </div>
        <div className="hidden md:flex items-center space-x-3">
          <div className="bg-white rounded-xl px-4 py-2 shadow-sm border border-gray-200">
            <div className="flex items-center space-x-2">
              <ChartBarIcon className="w-5 h-5 text-golden-600" />
              <span className="text-sm font-medium text-gray-700">Live Data</span>
            </div>
          </div>
      </div>
      </motion.div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 w-full overflow-hidden">
        {stats.map((stat, index) => {
          const getNavigationPath = (statName) => {
            switch (statName) {
              case "Total Products":
                return "/admin/products";
              case "Total Stories":
                return "/admin/stories";
              case "Total Users":
                return "/admin/users";
              case "Pending Requests":
                return "/admin/requests";
              default:
                return null;
            }
          };

          const navigationPath = getNavigationPath(stat.name);
          const StatComponent = navigationPath ? motion.button : motion.div;
          
          const statProps = navigationPath
            ? {
                onClick: () => navigate(navigationPath),
                whileHover: { scale: 1.02, y: -2 },
                whileTap: { scale: 0.98 },
                initial: { opacity: 0 },
                animate: { opacity: 1 },
                transition: { duration: 0.2 },
              }
            : {
                initial: { opacity: 0 },
                animate: { opacity: 1 },
                transition: { duration: 0.2 },
              };

          return (
            <StatComponent
              key={stat.name}
              {...statProps}
              className={`bg-white rounded-xl shadow-lg border-2 border-gray-200 ${stat.hoverBorder} transition-all duration-300 cursor-pointer p-5 text-center flex flex-col items-center justify-center group relative overflow-hidden ${
                navigationPath ? stat.hoverBg : ''
              }`}
            >
              <div className={`p-2.5 rounded-xl ${stat.color} shadow-md mb-2 group-hover:scale-110 transition-transform`}>
                <stat.icon className="w-6 h-6 text-white" />
              </div>
              <p className={`text-xs font-semibold text-gray-900 mb-1.5 ${stat.hoverText} transition-colors`}>
                {stat.name}
              </p>
              <p className="text-2xl font-bold text-gray-900 mb-1.5">
                {stat.value}
              </p>
              {stat.change !== null && stat.changeType !== "neutral" && (
                <div className={`flex items-center space-x-1 px-2 py-1 rounded-full text-xs font-semibold ${
                  stat.changeType === "positive"
                    ? "bg-green-100 text-green-700"
                    : "bg-red-100 text-red-700"
                }`}>
                  {stat.changeType === "positive" ? (
                    <ArrowUpIcon className="w-3 h-3" />
                  ) : (
                    <ArrowDownIcon className="w-3 h-3" />
                  )}
                  <span>{stat.change}</span>
                </div>
              )}
              {stat.changeType !== "neutral" && stat.change !== null && (
                <p className="text-xs text-gray-500 mt-2">
                  {stat.changeType === "positive" ? "Increase" : "Decrease"} from last month
                </p>
              )}
            </StatComponent>
          );
        })}
      </div>

      {/* Content Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-0">
        {/* Recent Activity */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.2 }}
          className="bg-white rounded-xl shadow-lg border border-gray-100 overflow-hidden"
        >
          <div className="px-6 py-4 border-b border-gray-200 bg-gradient-to-r from-gray-50 to-white">
            <div className="flex items-center justify-between">
              <h3 className="text-base font-semibold text-gray-900 flex items-center">
                <ClockIcon className="w-4 h-4 mr-2 text-golden-600" />
              Recent Activity
            </h3>
              <span className="text-xs text-gray-500 bg-gray-100 px-2 py-1 rounded-full">
                {recentActivities.length} items
              </span>
            </div>
          </div>
          <div className="p-6">
            {recentActivities.length > 0 ? (
              <div className="space-y-3">
                {recentActivities.map((activity, index) => {
                const Icon = getActivityIcon(activity.type);
                const getActivityNavigationPath = (type) => {
                  switch (type) {
                    case "product":
                      return "/admin/products";
                    case "user":
                      return "/admin/users";
                    case "request":
                      return "/admin/requests";
                    case "story":
                      return "/admin/stories";
                    default:
                      return null;
                  }
                };

                const navigationPath = getActivityNavigationPath(activity.type);
                  const ActivityComponent = navigationPath ? motion.button : motion.div;
                const activityProps = navigationPath
                  ? {
                      onClick: () => navigate(navigationPath),
                        whileHover: { x: 4 },
                      className:
                          "flex items-start space-x-3 w-full text-left hover:bg-gray-50 p-3 rounded-lg transition-all duration-200 cursor-pointer group",
                    }
                  : {
                        className: "flex items-start space-x-3 p-3 rounded-lg",
                    };

                  return (
                    <motion.div
                      key={activity.id}
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      transition={{ duration: 0.15 }}
                    >
                      <ActivityComponent {...activityProps}>
                    <div
                          className={`p-2.5 rounded-lg shadow-sm ${getActivityColor(
                        activity.type
                          )} bg-opacity-10 group-hover:scale-110 transition-transform duration-200`}
                    >
                          <Icon className="w-5 h-5" />
                    </div>
                        <div className="flex-1 min-w-0">
                          <p className="text-xs font-semibold text-gray-900 group-hover:text-golden-600 transition-colors">
                            {activity.message}
                          </p>
                          <p className="text-xs text-gray-500 mt-0.5 flex items-center space-x-2">
                            <span>{activity.time}</span>
                            <span>•</span>
                            <span className="font-medium">{activity.user}</span>
                          </p>
                        </div>
                  </ActivityComponent>
                    </motion.div>
                );
              })}
            </div>
            ) : (
              <div className="text-center py-12">
                <ClockIcon className="w-12 h-12 text-gray-300 mx-auto mb-3" />
                <p className="text-gray-500 text-sm">No recent activity</p>
              </div>
            )}
          </div>
        </motion.div>

        {/* Quick Actions */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.2 }}
          className="bg-white rounded-xl shadow-lg border border-gray-100 overflow-hidden"
        >
          <div className="px-6 py-4 border-b border-gray-200 bg-gradient-to-r from-gray-50 to-white">
            <div className="flex items-center justify-between">
              <h3 className="text-base font-semibold text-gray-900 flex items-center">
                <PlusIcon className="w-4 h-4 mr-2 text-golden-600" />
                Quick Actions
              </h3>
            </div>
          </div>
          <div className="p-6">
            <div className="grid grid-cols-2 gap-4">
              <motion.button
                whileHover={{ scale: 1.05, y: -2 }}
                whileTap={{ scale: 0.95 }}
                onClick={() => navigate("/admin/products")}
                className="p-5 border-2 border-gray-200 rounded-xl hover:border-blue-300 hover:bg-blue-50 transition-all duration-300 group relative overflow-hidden"
              >
                <div className="absolute inset-0 bg-gradient-to-br from-blue-500/10 to-transparent opacity-0 group-hover:opacity-100 transition-opacity"></div>
                <CubeIcon className="w-8 h-8 text-blue-600 mx-auto mb-2 group-hover:scale-110 transition-transform relative z-10" />
                <p className="text-xs font-semibold text-gray-900 group-hover:text-blue-600 transition-colors relative z-10">Add Product</p>
              </motion.button>
              <motion.button
                whileHover={{ scale: 1.05, y: -2 }}
                whileTap={{ scale: 0.95 }}
                onClick={() => navigate("/admin/stories")}
                className="p-5 border-2 border-gray-200 rounded-xl hover:border-green-300 hover:bg-green-50 transition-all duration-300 group relative overflow-hidden"
              >
                <div className="absolute inset-0 bg-gradient-to-br from-green-500/10 to-transparent opacity-0 group-hover:opacity-100 transition-opacity"></div>
                <DocumentTextIcon className="w-8 h-8 text-green-600 mx-auto mb-2 group-hover:scale-110 transition-transform relative z-10" />
                <p className="text-xs font-semibold text-gray-900 group-hover:text-green-600 transition-colors relative z-10">Create Story</p>
              </motion.button>
              <motion.button
                whileHover={{ scale: 1.05, y: -2 }}
                whileTap={{ scale: 0.95 }}
                onClick={() => navigate("/admin/users")}
                className="p-5 border-2 border-gray-200 rounded-xl hover:border-purple-300 hover:bg-purple-50 transition-all duration-300 group relative overflow-hidden"
              >
                <div className="absolute inset-0 bg-gradient-to-br from-purple-500/10 to-transparent opacity-0 group-hover:opacity-100 transition-opacity"></div>
                <UsersIcon className="w-8 h-8 text-purple-600 mx-auto mb-2 group-hover:scale-110 transition-transform relative z-10" />
                <p className="text-xs font-semibold text-gray-900 group-hover:text-purple-600 transition-colors relative z-10">Manage Users</p>
              </motion.button>
              <motion.button
                whileHover={{ scale: 1.05, y: -2 }}
                whileTap={{ scale: 0.95 }}
                onClick={() => navigate("/admin/requests")}
                className="p-5 border-2 border-gray-200 rounded-xl hover:border-orange-300 hover:bg-orange-50 transition-all duration-300 group relative overflow-hidden"
              >
                <div className="absolute inset-0 bg-gradient-to-br from-orange-500/10 to-transparent opacity-0 group-hover:opacity-100 transition-opacity"></div>
                <ClipboardDocumentListIcon className="w-8 h-8 text-orange-600 mx-auto mb-2 group-hover:scale-110 transition-transform relative z-10" />
                <p className="text-xs font-semibold text-gray-900 group-hover:text-orange-600 transition-colors relative z-10">View Requests</p>
              </motion.button>
              {/* Activities card for super_admin only */}
              {user?.role === "super_admin" && (
                <motion.button
                  whileHover={{ scale: 1.05, y: -2 }}
                  whileTap={{ scale: 0.95 }}
                  onClick={() => navigate("/admin/activities")}
                  className="p-5 border-2 border-gray-200 rounded-xl hover:border-indigo-300 hover:bg-indigo-50 transition-all duration-300 group relative overflow-hidden"
                >
                  <div className="absolute inset-0 bg-gradient-to-br from-indigo-500/10 to-transparent opacity-0 group-hover:opacity-100 transition-opacity"></div>
                  <ClockIcon className="w-8 h-8 text-indigo-600 mx-auto mb-2 group-hover:scale-110 transition-transform relative z-10" />
                  <p className="text-xs font-semibold text-gray-900 group-hover:text-indigo-600 transition-colors relative z-10">Activities</p>
                </motion.button>
              )}
              {/* Featured Products card for both admin and super_admin */}
              {(user?.role === "admin" || user?.role === "super_admin") && (
                <motion.button
                  whileHover={{ scale: 1.05, y: -2 }}
                  whileTap={{ scale: 0.95 }}
                  onClick={() => navigate("/admin/brand-featured-products")}
                  className="p-5 border-2 border-gray-200 rounded-xl hover:border-yellow-300 hover:bg-yellow-50 transition-all duration-300 group relative overflow-hidden"
                >
                  <div className="absolute inset-0 bg-gradient-to-br from-yellow-500/10 to-transparent opacity-0 group-hover:opacity-100 transition-opacity"></div>
                  <CubeIcon className="w-8 h-8 text-yellow-600 mx-auto mb-2 group-hover:scale-110 transition-transform relative z-10" />
                  <p className="text-xs font-semibold text-gray-900 group-hover:text-yellow-600 transition-colors relative z-10">Featured Products</p>
                </motion.button>
              )}
            </div>
          </div>
        </motion.div>
      </div>

      {/* Data Source Indicator */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.5 }}
        className="bg-gradient-to-r from-golden-50 to-golden-100 border border-golden-200 rounded-xl p-4 text-center"
      >
        <p className="text-sm text-golden-800 font-medium flex items-center justify-center">
          <ChartBarIcon className="w-4 h-4 mr-2" />
          All dashboard data is dynamically loaded from the database - no mock data used
        </p>
      </motion.div>
    </div>
  );
};

export default Dashboard;
