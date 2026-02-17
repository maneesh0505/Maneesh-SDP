import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { useAuth } from '../context/AuthContext';
import {
    Upload,
    FileText,
    Shield,
    Clock,
    Users,
    LogOut,
    Activity,
    ArrowRight,
    Search,
    Loader2,
    MessageSquare,
    Send,
    Inbox
} from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import RequestModal from '../components/RequestModal';
import Brand from '../components/Branding/Brand';

interface DashboardPageProps {
    toggleDarkMode: () => void;
    darkMode: boolean;
}

const DashboardPage = ({ toggleDarkMode, darkMode }: DashboardPageProps) => {
    const { user, logout, token } = useAuth();
    const navigate = useNavigate();

    useEffect(() => {
        if (user?.role === 'admin') {
            navigate('/admin/dashboard', { replace: true });
        }
    }, [user, navigate]);

    const [files, setFiles] = useState<any[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    const [showRequestModal, setShowRequestModal] = useState(false);

    useEffect(() => {
        const fetchFiles = async () => {
            if (!token) return;
            try {
                const response = await fetch('/api/files/my-files', {
                    headers: { 'Authorization': `Bearer ${token}` }
                });
                const data = await response.json();
                if (data.success) {
                    setFiles(data.files);
                }
            } catch (err) {
                console.error('Failed to fetch files:', err);
            } finally {
                setIsLoading(false);
            }
        };

        fetchFiles();
    }, [token]);

    const stats = [
        { label: 'Total Files', value: files.length.toString(), icon: <Upload className="w-5 h-5" /> },
        { label: 'Sent', value: files.filter(f => f.type === 'sent').length.toString(), icon: <Users className="w-5 h-5" /> },
        { label: 'Received', value: files.filter(f => f.type === 'received').length.toString(), icon: <Activity className="w-5 h-5" /> },
    ];

    return (
        <div className="flex h-screen bg-white dark:bg-dark-900 transition-colors duration-300 overflow-hidden">
            {/* Sidebar */}
            <motion.aside
                initial={{ x: -100, opacity: 0 }}
                animate={{ x: 0, opacity: 1 }}
                className="w-64 border-r border-dark-200 dark:border-dark-700 bg-dark-50/50 dark:bg-dark-800/50 backdrop-blur-md hidden md:flex flex-col"
            >
                <div className="p-6 border-b border-dark-200 dark:border-dark-700">
                    <Brand compact />
                    <p className="text-[10px] mt-2 uppercase tracking-[0.2em] text-dark-500 dark:text-dark-400 font-semibold">Workspace</p>
                </div>

                <nav className="flex-1 px-4 space-y-2 mt-4">
                    <button onClick={() => navigate('/dashboard')} className="w-full flex items-center space-x-3 px-4 py-3 rounded-lg bg-primary-600 text-white shadow-md" aria-label="Open dashboard">
                        <Activity className="w-5 h-5" />
                        <span className="font-semibold">Dashboard</span>
                    </button>
                    
                    {/* Files Sent Section */}
                    <button 
                        onClick={() => navigate('/files?filter=sent')} 
                        className="w-full flex items-center space-x-3 px-4 py-3 rounded-lg text-dark-600 dark:text-dark-400 hover:bg-dark-200 dark:hover:bg-dark-700 transition-colors"
                        aria-label="View files sent"
                    >
                        <Send className="w-5 h-5" />
                        <span className="font-semibold">Files Sent</span>
                    </button>
                    
                    {/* Files Received Section */}
                    <button 
                        onClick={() => navigate('/files?filter=received')} 
                        className="w-full flex items-center space-x-3 px-4 py-3 rounded-lg text-dark-600 dark:text-dark-400 hover:bg-dark-200 dark:hover:bg-dark-700 transition-colors"
                        aria-label="View files received"
                    >
                        <Inbox className="w-5 h-5" />
                        <span className="font-semibold">Files Received</span>
                    </button>
                    
                    {(user?.role === 'sender' || user?.role === 'user') && (
                        <button onClick={() => navigate('/upload')} className="w-full flex items-center space-x-3 px-4 py-3 rounded-lg text-dark-600 dark:text-dark-400 hover:bg-dark-200 dark:hover:bg-dark-700 transition-colors">
                            <Upload className="w-5 h-5" />
                            <span className="font-semibold">Upload File</span>
                        </button>
                    )}
                    
                    <div className="pt-2 border-t border-dark-200 dark:border-dark-700 mt-2">
                        <button 
                            onClick={() => setShowRequestModal(true)}
                            className="w-full flex items-center space-x-3 px-4 py-3 rounded-lg text-purple-600 dark:text-purple-400 hover:bg-purple-50 dark:hover:bg-purple-900/20 transition-colors"
                            aria-label="Request admin change"
                        >
                            <MessageSquare className="w-5 h-5" />
                            <span className="font-semibold">Request Admin Change</span>
                        </button>
                    </div>
                </nav>

                <div className="p-4 border-t border-dark-200 dark:border-dark-700">
                    <button onClick={() => logout()} className="w-full flex items-center space-x-3 px-4 py-3 rounded-lg text-red-600 hover:bg-red-50 dark:hover:bg-red-900/20 transition-colors" aria-label="Log out">
                        <LogOut className="w-5 h-5" />
                        <span className="font-semibold">Logout</span>
                    </button>
                </div>
            </motion.aside>

            {/* Main Content */}
            <main className="flex-1 overflow-y-auto">
                {/* Header */}
                <header className="sticky top-0 z-10 bg-gradient-to-r from-white to-slate-50 dark:from-dark-900 dark:to-dark-800 backdrop-blur-md border-b border-slate-200 dark:border-dark-700 px-8 h-16 flex items-center justify-between shadow-sm">
                    <div className="flex items-center gap-5 min-w-0">
                        <div>
                            <h1 className="text-2xl font-display font-bold bg-gradient-to-r from-slate-900 to-slate-700 dark:from-white dark:to-slate-300 bg-clip-text text-transparent">
                                Dashboard
                            </h1>
                            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">Welcome, {user?.role?.charAt(0).toUpperCase() + user?.role?.slice(1)}</p>
                        </div>
                        <Brand showTagline className="hidden 2xl:flex" />
                    </div>

                    <div className="flex items-center space-x-4">
                        <div className="relative hidden lg:block">
                            <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                            <input
                                type="text"
                                placeholder="Search files..."
                                className="pl-10 pr-4 py-2 rounded-lg bg-slate-100 dark:bg-dark-800 border border-slate-200 dark:border-dark-700 focus:ring-2 focus:ring-primary-500 focus:border-transparent transition-all text-sm w-64"
                                aria-label="Search files"
                            />
                        </div>
                        <button 
                            onClick={toggleDarkMode} 
                            className="p-2 rounded-lg hover:bg-slate-200 dark:hover:bg-dark-700 transition-colors"
                            aria-label="Toggle dark mode"
                        >
                            {darkMode ? '🌞' : '🌙'}
                        </button>
                        <div className="w-10 h-10 rounded-full bg-gradient-to-br from-primary-500 via-primary-600 to-secondary-600 flex items-center justify-center text-white font-bold shadow-lg border border-primary-400/20">
                            {user?.role === 'admin' ? 'A' : (user?.walletAddress ? 'W' : 'G')}
                        </div>
                    </div>
                </header>

                <div className="p-8 max-w-7xl mx-auto space-y-8">
                    {/* Section Title */}
                    <div className="mb-2">
                        <h2 className="text-xl font-bold text-dark-900 dark:text-white">Your File Statistics</h2>
                        <p className="text-sm text-dark-500 dark:text-dark-400">Overview of your files and activity</p>
                    </div>
                    
                    {/* Stats Grid */}
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                        {stats.map((stat, index) => (
                            <motion.div
                                key={index}
                                initial={{ y: 20, opacity: 0 }}
                                animate={{ y: 0, opacity: 1 }}
                                transition={{ delay: index * 0.1 }}
                                className="card-glass p-6 border border-dark-200 dark:border-dark-700 hover:shadow-md transition-shadow"
                            >
                                <div className="flex items-center justify-between mb-4">
                                    <div className="p-3 bg-gradient-to-br from-primary-100 to-primary-50 dark:from-primary-900/40 dark:to-primary-900/20 text-primary-600 dark:text-primary-400 rounded-xl border border-primary-200/50 dark:border-primary-800/50">
                                        {stat.icon}
                                    </div>
                                    <span className="text-xs font-semibold text-emerald-600 dark:text-emerald-400 bg-emerald-50 dark:bg-emerald-900/20 px-2.5 py-1 rounded-full border border-emerald-200/50 dark:border-emerald-800/50">Active</span>
                                </div>
                                <div className="text-3xl font-bold text-dark-900 dark:text-white font-display">{stat.value}</div>
                                <div className="text-dark-500 dark:text-dark-400 text-sm font-medium">{stat.label}</div>
                            </motion.div>
                        ))}
                    </div>

                    {/* Divider */}
                    <div className="h-px bg-gradient-to-r from-transparent via-dark-200 to-transparent dark:via-dark-700"></div>
                    
                    {/* Main Content Grid */}
                    <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                        {/* Recent Files */}
                        <motion.div
                            initial={{ y: 20, opacity: 0 }}
                            animate={{ y: 0, opacity: 1 }}
                            transition={{ delay: 0.3 }}
                            className="card p-6 border border-dark-200 dark:border-dark-700 shadow-sm hover:shadow-md transition-shadow"
                        >
                            <div className="flex items-center justify-between mb-6">
                                <div>
                                    <h3 className="text-lg font-bold text-dark-900 dark:text-white">Recent Files</h3>
                                    <p className="text-xs text-dark-500 dark:text-dark-400 mt-1">Your recently shared files</p>
                                </div>
                                <button
                                    onClick={() => navigate('/files')}
                                    className="text-primary-600 hover:text-primary-700 dark:text-primary-400 dark:hover:text-primary-300 text-sm font-semibold flex items-center space-x-1 transition-colors"
                                    aria-label="View all files"
                                >
                                    <span>View All</span>
                                    <ArrowRight className="w-4 h-4" />
                                </button>
                            </div>

                            <div className="space-y-4">
                                {isLoading ? (
                                    <div className="flex justify-center py-12">
                                        <Loader2 className="w-8 h-8 animate-spin text-primary-600" />
                                    </div>
                                ) : files.length === 0 ? (
                                    <div className="text-center py-12 text-dark-500">No files found. Try uploading one!</div>
                                ) : (
                                    files.slice(0, 5).map((file) => (
                                        <div key={file.fileId} className="flex items-center justify-between p-4 rounded-xl border border-dark-100 dark:border-dark-700 hover:bg-dark-50 dark:hover:bg-dark-800 transition-colors group cursor-pointer">
                                            <div className="flex items-center space-x-4">
                                                <div className="p-3 bg-dark-100 dark:bg-dark-700 rounded-lg text-dark-600 dark:text-dark-400 group-hover:bg-primary-500 group-hover:text-white transition-colors">
                                                    <FileText className="w-6 h-6" />
                                                </div>
                                                <div>
                                                    <div className="font-semibold text-dark-900 dark:text-dark-50">{file.name}</div>
                                                    <div className="text-sm text-dark-500">{(file.size / 1024 / 1024).toFixed(2)} MB • {file.expiry}</div>
                                                </div>
                                            </div>
                                            <span className={`status-badge status-${file.status === 'active' ? 'encrypted' : 'expired'}`}>
                                                {file.status === 'active' ? 'Protected' : 'Revoked'}
                                            </span>
                                        </div>
                                    ))
                                )}
                            </div>
                        </motion.div>

                        {/* Quick Actions */}
                        <div className="space-y-4">
                            {(user?.role === 'sender' || user?.role === 'user') && (
                                <motion.div
                                    initial={{ y: 20, opacity: 0 }}
                                    animate={{ y: 0, opacity: 1 }}
                                    transition={{ delay: 0.4 }}
                                    className="bg-gradient-to-br from-primary-600 via-primary-600 to-secondary-600 text-white p-8 rounded-xl relative overflow-hidden shadow-lg hover:shadow-xl transition-shadow"
                                >
                                    <div className="relative z-10">
                                        <Upload className="w-8 h-8 mb-3 opacity-80" />
                                        <h3 className="text-xl font-bold mb-2">Share Securely</h3>
                                        <p className="text-sm text-white/80 mb-5">Upload and control access with blockchain-backed policies</p>
                                        <button
                                            onClick={() => navigate('/upload')}
                                            className="bg-white text-primary-600 hover:bg-white/95 px-5 py-2.5 rounded-lg font-semibold transition-all shadow-md hover:shadow-lg text-sm"
                                            aria-label="Upload new file"
                                        >
                                            New Upload
                                        </button>
                                    </div>
                                    <div className="absolute -right-12 -bottom-12 opacity-10">
                                        <Upload className="w-40 h-40" />
                                    </div>
                                </motion.div>
                            )}

                            <motion.div
                                initial={{ y: 20, opacity: 0 }}
                                animate={{ y: 0, opacity: 1 }}
                                transition={{ delay: 0.5 }}
                                className="card p-5 border border-dark-200 dark:border-dark-700 flex items-center gap-4 hover:shadow-md transition-shadow"
                            >
                                <div className="p-3 bg-gradient-to-br from-blue-100 to-blue-50 dark:from-blue-900/40 dark:to-blue-900/20 rounded-lg text-blue-600 dark:text-blue-400">
                                    <Shield className="w-6 h-6" />
                                </div>
                                <div>
                                    <h4 className="font-semibold text-dark-900 dark:text-white text-sm">Wallet Verified</h4>
                                    <p className="text-xs text-dark-500 dark:text-dark-400">Secure Polygon network</p>
                                </div>
                            </motion.div>

                            <motion.div
                                initial={{ y: 20, opacity: 0 }}
                                animate={{ y: 0, opacity: 1 }}
                                transition={{ delay: 0.6 }}
                                className="card p-5 border border-dark-200 dark:border-dark-700 flex items-center gap-4 hover:shadow-md transition-shadow"
                            >
                                <div className="p-3 bg-gradient-to-br from-amber-100 to-amber-50 dark:from-amber-900/40 dark:to-amber-900/20 rounded-lg text-amber-600 dark:text-amber-400">
                                    <Clock className="w-6 h-6" />
                                </div>
                                <div>
                                    <h4 className="font-semibold text-dark-900 dark:text-white text-sm">Access History</h4>
                                    <p className="text-xs text-dark-500 dark:text-dark-400">Real-time audit logs</p>
                                </div>
                            </motion.div>

                            <motion.div
                                initial={{ y: 20, opacity: 0 }}
                                animate={{ y: 0, opacity: 1 }}
                                transition={{ delay: 0.7 }}
                                className="card p-5 border border-dark-200 dark:border-dark-700 hover:shadow-md transition-shadow"
                            >
                                <div className="flex items-start gap-4 mb-4">
                                    <div className="p-3 bg-gradient-to-br from-purple-100 to-purple-50 dark:from-purple-900/40 dark:to-purple-900/20 rounded-lg text-purple-600 dark:text-purple-400 flex-shrink-0">
                                        <MessageSquare className="w-6 h-6" />
                                    </div>
                                    <div className="flex-1 min-w-0">
                                        <h4 className="font-semibold text-dark-900 dark:text-white text-sm">Request Admin Help</h4>
                                        <p className="text-xs text-dark-500 dark:text-dark-400 mt-1 line-clamp-2">Extend expiry, increase limits, or restore access</p>
                                    </div>
                                </div>
                                <button
                                    onClick={() => setShowRequestModal(true)}
                                    className="w-full px-4 py-2.5 bg-purple-600 hover:bg-purple-700 dark:hover:bg-purple-700 text-white rounded-lg font-semibold transition-all shadow-md hover:shadow-lg text-sm"
                                    aria-label="Submit request to admin"
                                >
                                    Submit Request
                                </button>
                            </motion.div>
                        </div>
                    </div>
                </div>
            </main>

            {showRequestModal && (
                <RequestModal
                    onClose={() => setShowRequestModal(false)}
                    onSuccess={() => {
                        setShowRequestModal(false);
                        // Optionally show success message
                    }}
                />
            )}
        </div>
    );
}
export default DashboardPage;
