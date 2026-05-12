import React, { createContext, useContext, useState } from "react";

const AdminContext = createContext();
const KEY = "satci_admin_token";

export const AdminProvider = ({ children }) => {
  const [token, setToken] = useState(() => localStorage.getItem(KEY) || "");

  const login = (t) => {
    setToken(t);
    localStorage.setItem(KEY, t);
  };
  const logout = () => {
    setToken("");
    localStorage.removeItem(KEY);
  };

  return (
    <AdminContext.Provider value={{ token, login, logout, isAuthed: !!token }}>
      {children}
    </AdminContext.Provider>
  );
};

export const useAdmin = () => useContext(AdminContext);
