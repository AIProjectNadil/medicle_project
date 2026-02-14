import type { ReactNode } from 'react';
import { Activity, LayoutDashboard, FileText, Upload, Settings } from 'lucide-react';

interface LayoutProps {
    children: ReactNode;
    currentView: string;
    onNavigate: (view: string) => void;
}

export function Layout({ children, currentView, onNavigate }: LayoutProps) {
    return (
        <div className="min-h-screen bg-secondary-50/50 flex flex-col md:flex-row font-sans">
            {/* Sidebar / Mobile Nav */}
            <aside className="w-full md:w-72 bg-white border-r border-secondary-200 flex flex-col shadow-soft z-10">
                <div className="p-6 md:p-8 flex items-center space-x-3">
                    <div className="bg-primary-50 p-2.5 rounded-xl text-primary-600 ring-1 ring-primary-100">
                        <Activity className="w-6 h-6" />
                    </div>
                    <span className="font-display font-bold text-xl text-secondary-900 tracking-tight">MedReader</span>
                </div>

                <nav className="flex-1 px-4 md:px-6 space-y-1.5 py-4">
                    <NavItem
                        icon={<LayoutDashboard size={20} />}
                        label="Dashboard"
                        active={currentView === 'dashboard'}
                        onClick={() => onNavigate('dashboard')}
                    />
                    <NavItem
                        icon={<Upload size={20} />}
                        label="Upload Report"
                        active={currentView === 'upload'}
                        onClick={() => onNavigate('upload')}
                    />
                    <NavItem
                        icon={<FileText size={20} />}
                        label="All Reports"
                        active={currentView === 'reports'}
                        onClick={() => onNavigate('reports')}
                    />
                </nav>

                <div className="p-6 border-t border-secondary-100">
                    <button className="flex items-center space-x-3 text-secondary-500 text-sm font-medium hover:text-secondary-900 transition-colors w-full px-2 py-2 rounded-lg hover:bg-secondary-50">
                        <Settings size={18} />
                        <span>Settings</span>
                    </button>
                </div>
            </aside>

            {/* Main Content */}
            <main className="flex-1 overflow-y-auto h-screen relative">
                <div className="max-w-7xl mx-auto p-4 md:p-10 space-y-8">
                    {children}
                </div>
            </main>
        </div>
    );
}

function NavItem({ icon, label, active, onClick }: { icon: ReactNode, label: string, active?: boolean, onClick: () => void }) {
    return (
        <button
            onClick={onClick}
            className={`w-full flex items-center space-x-3.5 px-4 py-3 rounded-xl transition-all duration-200 group
                ${active
                    ? 'bg-primary-50 text-primary-700 font-semibold shadow-sm ring-1 ring-primary-100'
                    : 'text-secondary-600 hover:bg-secondary-50 hover:text-secondary-900 font-medium'
                }`}
        >
            <span className={`transition-colors ${active ? 'text-primary-600' : 'text-secondary-400 group-hover:text-secondary-600'}`}>
                {icon}
            </span>
            <span>{label}</span>
        </button>
    )
}
