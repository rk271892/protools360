import React, { createContext, useContext } from 'react';
import { BrowserRouter, useNavigate, useLocation } from 'react-router-dom';

const MockNavContext = createContext();

// Custom hook that either uses react-router or our mock
export const useSafeNavigate = () => {
  try {
    return useNavigate();
  } catch {
    const ctx = useContext(MockNavContext);
    return ctx?.navigate || (() => {});
  }
};

export const useSafeLocation = () => {
  try {
    return useLocation();
  } catch {
    const ctx = useContext(MockNavContext);
    return ctx?.location || { pathname: '/' };
  }
};

// Provider that wraps child apps with router
export const AppRouterProvider = ({ children, onNavigate }) => {
  const mockContext = {
    navigate: (path) => {
      if (path === '/' && onNavigate) {
        onNavigate('home');
      }
    },
    location: { pathname: '/' }
  };

  return (
    <BrowserRouter>
      <MockNavContext.Provider value={mockContext}>
        {children}
      </MockNavContext.Provider>
    </BrowserRouter>
  );
};
