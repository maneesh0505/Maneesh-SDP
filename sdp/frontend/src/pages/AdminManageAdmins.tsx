import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import {
    UserPlus,
    Shield,
    Trash2,
    CheckCircle2,
    XCircle,
    AlertCircle,
    Loader2,
    Mail,
    Calendar,
    User
} from 'lucide-react';
import AdminLayout from '../components/admin/AdminLayout';

interface Admin {
    _id: string;
    email: string;
    emailHash: string;
    role: string;
    addedBy: string;
    addedAt: string;
    isActive: boolean;
}

const AdminManageAdmins: React.FC<{ toggleDarkMode: () => void; darkMode: boolean }> = ({ toggleDarkMode, darkMode }) => {
    const [admins, setAdmins] = useState<Admin[]>([]);
    const [loading, setLoading] = useState(true);
    const [newAdminEmail, setNewAdminEmail] = useState('');
    const [isAdding, setIsAdding] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const [success, setSuccess] = useState<string | null>(null);

    const fetchAdmins = async () => {
        try {
            const token = localStorage.getItem('authToken');
            const response = await fetch('/api/admin/admins', {
                headers: { 'Authorization': `Bearer ${token}` }
            });

            if (!response.ok) {
                throw new Error('Failed to fetch admins');
            }

            const data = await response.json();
            if (data.success) {
                setAdmins(data.admins);
            }
        } catch (err: any) {
            setError(err.message || 'Failed to load admins');
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchAdmins();
    }, []);

    const handleAddAdmin = async (e: React.FormEvent) => {
        e.preventDefault();
        setError(null);
        setSuccess(null);
        setIsAdding(true);

        try {
            const token = localStorage.getItem('authToken');
            const response = await fetch('/api/admin/admins', {
                method: 'POST',
                headers: {
                    'Authorization': `Bearer ${token}`,
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify({ email: newAdminEmail })
            });

            const data = await response.json();

            if (!response.ok) {
                throw new Error(data.message || 'Failed to add admin');
            }

            setSuccess(`Admin ${newAdminEmail} has been added successfully!`);
            setNewAdminEmail('');
            fetchAdmins();
        } catch (err: any) {
            setError(err.message || 'Failed to add admin');
        } finally {
            setIsAdding(false);
        }
    };

    const handleToggleStatus = async (adminId: string, currentStatus: boolean) => {
        setError(null);
        setSuccess(null);

        try {
            const token = localStorage.getItem('authToken');
            const response = await fetch(`/api/admin/admins/${adminId}/toggle`, {
                method: 'PATCH',
                headers: {
                    'Authorization': `Bearer ${token}`,
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify({ isActive: !currentStatus })
            });

            const data = await response.json();

            if (!response.ok) {
                throw new Error(data.message || 'Failed to update admin status');
            }

            setSuccess(data.message);
            fetchAdmins();
        } catch (err: any) {
            setError(err.message || 'Failed to update admin status');
        }
    };

    if (loading) {
        return (
            <AdminLayout toggleDarkMode={toggleDarkMode} darkMode={darkMode}>
                <div className="flex items-center justify-center min-h-[60vh]">
                    <Loader2 className="w-12 h-12 animate-spin text-blue-600" />
                </div>
            </AdminLayout>
        );
    }

    return (
        <AdminLayout toggleDarkMode={toggleDarkMode} darkMode={darkMode}>
            <div className="space-y-8">
                <header>
                    <h2 className="text-3xl font-bold bg-gradient-to-r from-slate-900 to-slate-700 dark:from-white dark:to-slate-300 bg-clip-text text-transparent">
                        Admin Management
                    </h2>
                    <p className="text-slate-500 dark:text-slate-400 mt-1">
                        Manage admin access and permissions
                    </p>
                </header>

                {/* Error/Success Messages */}
                {error && (
                    <motion.div
                        initial={{ opacity: 0, y: -10 }}
                        animate={{ opacity: 1, y: 0 }}
                        className="bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-xl p-4 flex items-start gap-3"
                    >
                        <AlertCircle className="w-5 h-5 text-red-600 dark:text-red-400 flex-shrink-0 mt-0.5" />
                        <p className="text-red-600 dark:text-red-400 text-sm">{error}</p>
                    </motion.div>
                )}

                {success && (
                    <motion.div
                        initial={{ opacity: 0, y: -10 }}
                        animate={{ opacity: 1, y: 0 }}
                        className="bg-green-50 dark:bg-green-900/20 border border-green-200 dark:border-green-800 rounded-xl p-4 flex items-start gap-3"
                    >
                        <CheckCircle2 className="w-5 h-5 text-green-600 dark:text-green-400 flex-shrink-0 mt-0.5" />
                        <p className="text-green-600 dark:text-green-400 text-sm">{success}</p>
                    </motion.div>
                )}

                {/* Add New Admin */}
                <div className="bg-white dark:bg-slate-900 p-6 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm">
                    <div className="flex items-center gap-3 mb-4">
                        <div className="p-2 bg-blue-500/10 rounded-lg">
                            <UserPlus className="w-5 h-5 text-blue-600 dark:text-blue-400" />
                        </div>
                        <h3 className="text-lg font-bold">Add New Admin</h3>
                    </div>

                    <form onSubmit={handleAddAdmin} className="flex gap-3">
                        <div className="flex-1 relative">
                            <Mail className="w-5 h-5 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                            <input
                                type="email"
                                value={newAdminEmail}
                                onChange={(e) => setNewAdminEmail(e.target.value)}
                                placeholder="admin@example.com"
                                required
                                className="w-full pl-10 pr-4 py-3 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all"
                            />
                        </div>
                        <button
                            type="submit"
                            disabled={isAdding || !newAdminEmail}
                            className="px-6 py-3 bg-blue-600 hover:bg-blue-700 disabled:bg-slate-300 disabled:cursor-not-allowed text-white font-semibold rounded-xl transition-colors flex items-center gap-2"
                        >
                            {isAdding ? (
                                <Loader2 className="w-5 h-5 animate-spin" />
                            ) : (
                                <UserPlus className="w-5 h-5" />
                            )}
                            Add Admin
                        </button>
                    </form>
                </div>

                {/* Admin List */}
                <div className="bg-white dark:bg-slate-900 p-6 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm">
                    <div className="flex items-center gap-3 mb-6">
                        <div className="p-2 bg-purple-500/10 rounded-lg">
                            <Shield className="w-5 h-5 text-purple-600 dark:text-purple-400" />
                        </div>
                        <h3 className="text-lg font-bold">Current Admins ({admins.length})</h3>
                    </div>

                    <div className="space-y-3">
                        {admins.map((admin, index) => (
                            <motion.div
                                key={admin._id}
                                initial={{ opacity: 0, y: 20 }}
                                animate={{ opacity: 1, y: 0 }}
                                transition={{ delay: index * 0.05 }}
                                className={`p-4 rounded-xl border transition-all ${
                                    admin.isActive
                                        ? 'border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800'
                                        : 'border-red-200 dark:border-red-900 bg-red-50 dark:bg-red-900/20'
                                }`}
                            >
                                <div className="flex items-center justify-between">
                                    <div className="flex-1">
                                        <div className="flex items-center gap-3 mb-2">
                                            <Mail className="w-4 h-4 text-slate-400" />
                                            <span className="font-semibold text-slate-900 dark:text-slate-100">
                                                {admin.email}
                                            </span>
                                            {admin.isActive ? (
                                                <span className="px-2 py-0.5 bg-green-500/10 text-green-600 dark:text-green-400 text-xs font-semibold rounded-full flex items-center gap-1">
                                                    <CheckCircle2 className="w-3 h-3" />
                                                    Active
                                                </span>
                                            ) : (
                                                <span className="px-2 py-0.5 bg-red-500/10 text-red-600 dark:text-red-400 text-xs font-semibold rounded-full flex items-center gap-1">
                                                    <XCircle className="w-3 h-3" />
                                                    Inactive
                                                </span>
                                            )}
                                        </div>
                                        <div className="flex items-center gap-4 text-xs text-slate-500 dark:text-slate-400">
                                            <div className="flex items-center gap-1">
                                                <User className="w-3 h-3" />
                                                Added by: {admin.addedBy}
                                            </div>
                                            <div className="flex items-center gap-1">
                                                <Calendar className="w-3 h-3" />
                                                {new Date(admin.addedAt).toLocaleDateString()}
                                            </div>
                                        </div>
                                    </div>

                                    <button
                                        onClick={() => handleToggleStatus(admin._id, admin.isActive)}
                                        disabled={admin.addedBy === 'SYSTEM'}
                                        className={`px-4 py-2 rounded-lg font-semibold text-sm transition-all ${
                                            admin.isActive
                                                ? 'bg-red-500/10 text-red-600 dark:text-red-400 hover:bg-red-500/20'
                                                : 'bg-green-500/10 text-green-600 dark:text-green-400 hover:bg-green-500/20'
                                        } disabled:opacity-50 disabled:cursor-not-allowed`}
                                        title={admin.addedBy === 'SYSTEM' ? 'Cannot modify system admin' : ''}
                                    >
                                        {admin.isActive ? 'Deactivate' : 'Activate'}
                                    </button>
                                </div>
                            </motion.div>
                        ))}

                        {admins.length === 0 && (
                            <div className="text-center py-12 text-slate-500">
                                No admins found
                            </div>
                        )}
                    </div>
                </div>

                {/* Info Box */}
                <div className="bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-800 rounded-xl p-4">
                    <div className="flex items-start gap-3">
                        <AlertCircle className="w-5 h-5 text-blue-600 dark:text-blue-400 flex-shrink-0 mt-0.5" />
                        <div className="text-sm text-blue-600 dark:text-blue-400">
                            <p className="font-semibold mb-1">Admin Access Guidelines:</p>
                            <ul className="list-disc list-inside space-y-1 text-blue-700 dark:text-blue-300">
                                <li>Only allowlisted admins can access the admin panel</li>
                                <li>New admins will be able to log in immediately after being added</li>
                                <li>Deactivated admins will be blocked from logging in</li>
                                <li>System admin cannot be deactivated</li>
                                <li>Admin privileges are for admin panel access only</li>
                            </ul>
                        </div>
                    </div>
                </div>
            </div>
        </AdminLayout>
    );
};

export default AdminManageAdmins;
