import React from 'react';

export default function LeftSidebar({ onNavigate, activePage }) {
  const NavItem = ({ page, label, icon }) => (
    <button
      onClick={() => onNavigate(page)}
      className={`flex items-center w-full px-4 py-2.5 text-left text-sm font-medium rounded-lg transition-colors ${
        activePage === page
          ? 'bg-blue-600 text-white shadow-md'
          : 'text-gray-600 hover:bg-gray-100'
      }`}>
      {icon}
      <span className="ml-3">{label}</span>
    </button>
  );

  return (
    <div className="w-64 bg-white border-r border-gray-200 p-4 flex flex-col">
      <div className="mb-8">
        <h1 className="text-2xl font-bold text-gray-800">Collab<span className="text-blue-600">Hub</span></h1>
      </div>
      <nav className="flex-grow space-y-2">
        <NavItem
          page="dashboard"
          label="Dashboard"
          icon={<svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 10h18M3 14h18M3 6h18" /></svg>}
        />
        <NavItem
          page="projects"
          label="All Projects"
          icon={<svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 13.333V4a2 2 0 00-2-2H5a2 2 0 00-2 2v16a2 2 0 002 2h9.333" /><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 21l-7-5-7 5V5a2 2 0 012-2h10a2 2 0 012 2v16z" /></svg>}
        />
        <NavItem
          page="create"
          label="Create Project"
          icon={<svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6v6m0 0v6m0-6h6m-6 0H6" /></svg>}
        />
        <NavItem
          page="teams"
          label="My Teams"
          icon={<svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.653-.184-1.26-.5-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.653.184-1.26.5-1.857m0 0a3.001 3.001 0 015.657 0m-5.657 0v-2a3.001 3.001 0 00-5.657 0m0 0v2m5.657 0h-5.657" /></svg>}
        />
      </nav>
    </div>
  );
}
