import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import {
    Clock,
    CheckCircle2,
    XCircle,
    Loader2,
    AlertCircle,
    FileText,
    Calendar,
    User,
    MessageSquare
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';

const MyRequests: React.FC = () => {
    const { token } = useAuth();
    const [requests, setRequests] = useState<any[]>([]);
    const [isLoading, setIsLoading] = useState(true);

    useEffect(() => {
        fetchRequests();
    }, []);

    const fetchRequests = async () => {
        setIsLoading(true);
        try {
            const response = await fetch('/api/requests/my-requests', {
                headers: { 'Authorization': `Bearer ${token}` }
            });
            const data = await response.json();
            if (data.success) {
                setRequests(data.requests);
            }
        } catch (err) {
            console.error('Failed to fetch requests:', err);
        } finally {
            setIsLoading(false);
        }
    };

    const getStatusBadge = (status: string) => {
        const styles = {
            PENDING: { bg: 'bg-yellow-500/10', text: 'text-yellow-600 dark:text-yellow-400', icon: <Clock className="w-3 h-3" /> },
            APPROVED: { bg: 'bg-green-500/10', text: 'text-green-600 dark:text-green-400', icon: <CheckCircle2 className="w-3 h-3" /> },
            REJECTED: { bg: 'bg-red-500/10', text: 'text-red-600 dark:text-red-400', icon: <XCircle className="w-3 h-3" /> },
        };
        const style = styles[status as keyof typeof styles] || styles.PENDING;
        return (
            <span className={`px-2 py-1 ${style.bg} ${style.text} text-xs font-semibold rounded-full flex items-center gap-1 w-fit`}>
                {style.icon}
                {status}
            </span>
        );
    };

    const getRequestTypeLabel = (type: string) => {
        const labels: Record<string, string> = {
            EXTEND_EXPIRY: 'Extend Expiry',
            INCREASE_LIMIT: 'Increase Limit',
            RESTORE_ACCESS: 'Restore Access',
            GENERAL: 'General Request'
        };
        return labels[type] || type;
    };

    if (isLoading) {
        return (
                <div className="space-y-3" aria-label="Loading requests">
                    {Array.from({ length: 3 }).map((_, index) => (
                        <div key={index} className="bg-white dark:bg-dark-800 p-5 rounded-xl border border-slate-200 dark:border-dark-700 shadow-sm space-y-3">
                            <div className="flex items-center justify-between">
                                <div className="skeleton h-4 w-40" />
                                <div className="skeleton h-6 w-20 rounded-full" />
                            </div>
                            <div className="skeleton h-12 w-full" />
                            <div className="skeleton h-4 w-1/3" />
                        </div>
                    ))}
            </div>
        );
    }

    if (requests.length === 0) {
        return (
            <div className="text-center py-12 px-4">
                <MessageSquare className="w-16 h-16 text-slate-300 dark:text-slate-600 mx-auto mb-4" />
                <h3 className="text-lg font-semibold text-slate-700 dark:text-slate-300 mb-2">No Requests Yet</h3>
                <p className="text-sm text-slate-500 dark:text-slate-400 max-w-md mx-auto">Submit a request to extend expiry, increase limits, or restore access. Updates from admins will appear here.</p>
            </div>
        );
    }

    return (
        <div className="space-y-4">
            {requests.map((request, index) => (
                <motion.div
                    key={request.requestId}
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: index * 0.03 }}
                    className="bg-white dark:bg-dark-800 p-5 rounded-xl border border-slate-200 dark:border-dark-700 hover:border-slate-300 dark:hover:border-dark-600 transition-all shadow-sm"
                >
                    <div className="flex items-start justify-between mb-3">
                        <div className="flex-1">
                            <div className="flex items-center gap-2 mb-2.5">
                                <span className="font-semibold text-slate-900 dark:text-white">
                                    {getRequestTypeLabel(request.requestType)}
                                </span>
                                {getStatusBadge(request.status)}
                            </div>
                            {request.fileDetails && (
                                <div className="flex items-center gap-2 text-sm text-slate-600 dark:text-slate-400 mb-2">
                                    <FileText className="w-4 h-4" />
                                    <span>{request.fileDetails.name}</span>
                                </div>
                            )}
                            <p className="text-sm text-slate-700 dark:text-slate-300 mb-2 bg-slate-50 dark:bg-dark-900/50 p-3 rounded-lg leading-relaxed">
                                {request.reason}
                            </p>
                            {request.adminComment && (
                                <div className="mt-2.5 p-2.5 bg-blue-50 dark:bg-blue-900/20 rounded-lg border border-blue-200 dark:border-blue-800">
                                    <p className="text-xs font-semibold text-blue-700 dark:text-blue-300 mb-1">Admin Response:</p>
                                    <p className="text-xs text-blue-600 dark:text-blue-400">{request.adminComment}</p>
                                </div>
                            )}
                        </div>
                    </div>
                    <div className="flex items-center gap-4 text-xs text-slate-500 dark:text-slate-400 pt-3 border-t border-slate-100 dark:border-dark-700">
                        <div className="flex items-center gap-1.5">
                            <Calendar className="w-3.5 h-3.5" />
                            <span>{new Date(request.createdAt).toLocaleDateString()}</span>
                        </div>
                        {request.resolvedAt && (
                            <div className="flex items-center gap-1.5">
                                <CheckCircle2 className="w-3.5 h-3.5" />
                                <span>Resolved {new Date(request.resolvedAt).toLocaleDateString()}</span>
                            </div>
                        )}
                    </div>
                </motion.div>
            ))}
        </div>
    );
};

export default MyRequests;
