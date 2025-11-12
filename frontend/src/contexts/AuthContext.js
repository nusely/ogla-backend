import React, { createContext, useContext, useReducer, useEffect, useCallback } from 'react';
import api from '../services/api';

// User structure (for reference)
// const User = {
//   _id: '',
//   email: '',
//   firstName: '',
//   lastName: '',
//   phone: '',
//   companyName: '',
//   companyType: '',
//   companyRole: '',
//   role: 'customer', // 'customer', 'admin'
//   createdAt: '',
//   lastLogin: ''
// };

// Auth state structure
const initialState = {
  user: null,
  isAuthenticated: false,
  isLoading: true,
  error: null
};

// Auth actions
const AUTH_ACTIONS = {
  LOGIN_START: 'LOGIN_START',
  LOGIN_SUCCESS: 'LOGIN_SUCCESS',
  LOGIN_FAILURE: 'LOGIN_FAILURE',
  LOGOUT: 'LOGOUT',
  REGISTER_START: 'REGISTER_START',
  REGISTER_SUCCESS: 'REGISTER_SUCCESS',
  REGISTER_FAILURE: 'REGISTER_FAILURE',
  UPDATE_PROFILE: 'UPDATE_PROFILE',
  CLEAR_ERROR: 'CLEAR_ERROR',
  LOAD_USER: 'LOAD_USER'
};

// Auth reducer
const authReducer = (state, action) => {
  switch (action.type) {
    case AUTH_ACTIONS.LOGIN_START:
    case AUTH_ACTIONS.REGISTER_START:
      return {
        ...state,
        isLoading: true,
        error: null
      };
    
    case AUTH_ACTIONS.LOGIN_SUCCESS:
    case AUTH_ACTIONS.REGISTER_SUCCESS:
      return {
        ...state,
        user: action.payload.user,
        isAuthenticated: true,
        isLoading: false,
        error: null
      };
    
    case AUTH_ACTIONS.LOGIN_FAILURE:
    case AUTH_ACTIONS.REGISTER_FAILURE:
      return {
        ...state,
        user: null,
        isAuthenticated: false,
        isLoading: false,
        error: action.payload.error
      };
    
    case AUTH_ACTIONS.LOGOUT:
      return {
        ...state,
        user: null,
        isAuthenticated: false,
        isLoading: false,
        error: null
      };
    
    case AUTH_ACTIONS.UPDATE_PROFILE:
      return {
        ...state,
        user: { ...state.user, ...action.payload.updates }
      };
    
    case AUTH_ACTIONS.CLEAR_ERROR:
      return {
        ...state,
        error: null
      };
    
    case AUTH_ACTIONS.LOAD_USER:
      return {
        ...state,
        user: action.payload.user,
        isAuthenticated: !!action.payload.user,
        isLoading: false
      };
    
    default:
      return state;
  }
};

// Create context
const AuthContext = createContext();

// Auth provider component
export const AuthProvider = ({ children }) => {
  const [state, dispatch] = useReducer(authReducer, initialState);

  // Load user from token on mount
  useEffect(() => {
    const initializeAuth = async () => {
      const token = localStorage.getItem('ogla-token');
      if (token) {
        try {
          // Verify token and get user data using api service
          const response = await api.get('/auth/profile');
          
          if (response.data.success) {
            dispatch({ type: AUTH_ACTIONS.LOAD_USER, payload: { user: response.data.data } });
          } else {
            // Token invalid, remove it
            localStorage.removeItem('ogla-token');
            dispatch({ type: AUTH_ACTIONS.LOAD_USER, payload: { user: null } });
          }
        } catch (error) {
          console.error('Error loading user:', error);
          localStorage.removeItem('ogla-token');
          dispatch({ type: AUTH_ACTIONS.LOAD_USER, payload: { user: null } });
        }
      } else {
        dispatch({ type: AUTH_ACTIONS.LOAD_USER, payload: { user: null } });
      }
    };

    initializeAuth();
  }, []);

  // Auth actions
  const login = async (email, password) => {
    dispatch({ type: AUTH_ACTIONS.LOGIN_START });
    
    try {
      // Use the configured api service
      const response = await api.post('/auth/login', { email, password });

      if (response.data.success) {
        const user = response.data.data.user;
        // Store token in localStorage
        localStorage.setItem('ogla-token', response.data.data.token);
        dispatch({ type: AUTH_ACTIONS.LOGIN_SUCCESS, payload: { user } });
        return { success: true, user };
      } else {
        throw new Error(response.data.message || 'Login failed');
      }
    } catch (error) {
      const errorMessage = error.response?.data?.message || error.message || 'Login failed. Please check if the backend server is running.';
      dispatch({ 
        type: AUTH_ACTIONS.LOGIN_FAILURE, 
        payload: { error: errorMessage } 
      });
      return { success: false, error: errorMessage };
    }
  };

  const register = async (userData) => {
    dispatch({ type: AUTH_ACTIONS.REGISTER_START });
    
    try {
      // Use the configured api service instead of hardcoded fetch
      const response = await api.post('/auth/register', userData);

      if (response.data.success) {
        const user = response.data.data.user;
        // Store token in localStorage
        localStorage.setItem('ogla-token', response.data.data.token);
        dispatch({ type: AUTH_ACTIONS.REGISTER_SUCCESS, payload: { user } });
        return { success: true, user, requiresVerification: !user.emailVerified };
      } else {
        throw new Error(response.data.message || 'Registration failed');
      }
    } catch (error) {
      const errorMessage = error.response?.data?.message || error.message || 'Registration failed. Please check if the backend server is running.';
      dispatch({ 
        type: AUTH_ACTIONS.REGISTER_FAILURE, 
        payload: { error: errorMessage } 
      });
      return { success: false, error: errorMessage };
    }
  };

  const logout = () => {
    localStorage.removeItem('ogla-token');
    dispatch({ type: AUTH_ACTIONS.LOGOUT });
  };

  const updateProfile = (updates) => {
    dispatch({ type: AUTH_ACTIONS.UPDATE_PROFILE, payload: { updates } });
  };



  const clearError = useCallback(() => {
    dispatch({ type: AUTH_ACTIONS.CLEAR_ERROR });
  }, []);

  const value = {
    ...state,
    login,
    register,
    logout,
    updateProfile,
    clearError
  };

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
};

// Custom hook to use auth context
export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};
