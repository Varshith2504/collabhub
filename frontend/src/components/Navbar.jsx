import React, { useState } from 'react';

export default function Navbar({ user, onLogout, onNavigate }) {
  const [dropdownOpen, setDropdownOpen] = useState(false);

  return (
    <header className="bg-white border-b border-gray-200 p-4 flex justify-between items-center">
      <div className="flex-1">
        {/* Search can be added here later */}
      </div>
      <div className="flex items-center space-x-4">
        <button onClick={() => onNavigate('notifications')} className="p-2 rounded-full hover:bg-gray-100">
          <svg className="w-6 h-6 text-gray-600" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 17h5l-1.405-1.405A2.032 2.032 0 0118 14.158V11a6 6 0 10-12 0v3.159c0 .538-.214 1.055-.595 1.436L4 17h5m6 0v1a3 3 0 11-6 0v-1m6 0H9" /></svg>
        </button>
        <div className="relative">
          <button onClick={() => setDropdownOpen(!dropdownOpen)} className="flex items-center space-x-2">
            <img
              src={user.avatar || `https://api.dicebear.com/6/initials/svg?seed=${user.name}`}
              alt="User avatar"
              className="w-9 h-9 rounded-full bg-gray-300"
            />
            <span className="font-medium text-gray-700 hidden sm:block">{user.name}</span>
          </button>
          {dropdownOpen && (
            <div className="absolute right-0 mt-2 w-48 bg-white rounded-md shadow-xl z-10">
              <a href="#" onClick={(e) => { e.preventDefault(); onNavigate('profile'); setDropdownOpen(false); }} className="block px-4 py-2 text-sm text-gray-700 hover:bg-gray-100">My Profile</a>
              <a href="#" onClick={(e) => { e.preventDefault(); onLogout(); setDropdownOpen(false); }} className="block px-4 py-2 text-sm text-gray-700 hover:bg-gray-100">Sign Out</a>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}
