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
    MessageSquare,
    CheckCheck,
    Ban,
    RefreshCw
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import AdminLayout from '../components/admin/AdminLayout';

type RequestStatus = 'ALL' | 'PENDING' | 'APPROVED' | 'REJECTED';

const AdminRequests: React.FC<{ toggleDarkMode: () => void; darkMode: boolean }> = ({ toggleDarkMode, darkMode }) => {
    const { token } = useAuth();
    const [requests, setRequests] = useState<any[]>([]);
    const [filteredRequests, setFilteredRequests] = useState<any[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    const [filter, setFilter] = useState<RequestStatus>('PENDING');
    const [processingId, setProcessingId] = useState<string | null>(null);
    const [commentModal, setCommentModal] = useState<{ show: boolean; requestId: string; action: 'approve' | 'reject' } | null>(null);
    const [comment, setComment] = useState('');

    useEffect(() => {
        fetchRequests();
    }, []);

    useEffect(() => {
        if (filter === 'ALL') {
            setFilteredRequests(requests);
        } else {
            setFilteredRequests(requests.filter(r => r.status === filter));
        }
    }, [filter, requests]);

    const fetchRequests = async () => {
        setIsLoading(true);
        try {
            const response = await fetch('/api/admin/requests', {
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

    const handleApprove = async (requestId: string, comment?: string) => {
        setProcessingId(requestId);
        try {
            const response = await fetch(`/api/admin/requests/${requestId}/approve`, {
                method: 'POST',
                headers: {
                    'Authorization': `Bearer ${token}`,
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({ comment: comment || '' }),
            });
            const data = await response.json();
            if (data.success) {
                await fetchRequests();
                setCommentModal(null);
                setComment('');
            } else {
                alert(data.message || 'Failed to approve request');
            }
        } catch (err) {
            console.error('Failed to approve request:', err);
            alert('Failed to approve request');
        } finally {
            setProcessingId(null);
        }
    };

    const handleReject = async (requestId: string, comment: string) => {
        if (!comment.trim()) {
            alert('Please provide a reason for rejection');
            return;
        }
        setProcessingId(requestId);
        try {
            const response = await fetch(`/api/admin/requests/${requestId}/reject`, {
                method: 'POST',
                headers: {
                    'Authorization': `Bearer ${token}`,
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({ comment }),
            });
            const data = await response.json();
            if (data.success) {
                await fetchRequests();
                setCommentModal(null);
                setComment('');
            } else {
                alert(data.message || 'Failed to reject request');
            }
        } catch (err) {
            console.error('Failed to reject request:', err);
            alert('Failed to reject request');
        } finally {
            setProcessingId(null);
        }
    };

    const openCommentModal = (requestId: string, action: 'approve' | 'reject') => {
        setCommentModal({ show: true, requestId, action });
        setComment('');
    };

    const closeCommentModal = () => {
        setCommentModal(null);
        setComment('');
    };

    const submitWithComment = () => {
        if (!commentModal) return;
        if (commentModal.action === 'approve') {
            handleApprove(commentModal.requestId, comment);
        } else {
            handleReject(commentModal.requestId, comment);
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

    const getRequestTypeColor = (type: string) => {
        const colors: Record<string, string> = {
            EXTEND_EXPIRY: 'text-blue-600 dark:text-blue-400',
            INCREASE_LIMIT: 'text-purple-600 dark:text-purple-400',
            RESTORE_ACCESS: 'text-orange-600 dark:text-orange-400',
            GENERAL: 'text-gray-600 dark:text-gray-400'
        };
        return colors[type] || colors.GENERAL;
    };

    const stats = {
        total: requests.length,
        pending: requests.filter(r => r.status === 'PENDING').length,
        approved: requests.filter(r => r.status === 'APPROVED').length,
        rejected: requests.filter(r => r.status === 'REJECTED').length,
    };

    return (
        <AdminLayout toggleDarkMode={toggleDarkMode} darkMode={darkMode}>
            <div className="space-y-6">
                {/* Header */}
                <header className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                    <div>
                        <h2 className="text-3xl font-bold dark:text-white">User Requests</h2>
                        <p className="text-slate-500 dark:text-slate-400">Review and manage user requests for file changes</p>
                    </div>
                    <button
                        onClick={fetchRequests}
                        className="p-2 bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 rounded-xl transition-colors"
                        title="Refresh Requests"
                        aria-label="Refresh requests"
                    >
                        <RefreshCw size={20} className={isLoading ? 'animate-spin' : ''} />
                    </button>
                </header>

                {/* Stats Cards */}
                <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                    <motion.div
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        className="bg-white dark:bg-slate-800 rounded-xl p-5 shadow-sm border border-slate-200 dark:border-slate-700"
                    >
                        <div className="flex items-center justify-between">
                            <div>
                                <p className="text-sm text-slate-500 dark:text-slate-400 mb-1">Total Requests</p>
                                <p className="text-2xl font-bold text-slate-900 dark:text-white">{stats.total}</p>
                            </div>
                            <div className="p-3 bg-slate-100 dark:bg-slate-700 rounded-xl">
                                <MessageSquare className="w-6 h-6 text-slate-600 dark:text-slate-300" />
                            </div>
                        </div>
                    </motion.div>
                    <motion.div
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: 0.05 }}
                        className="bg-white dark:bg-slate-800 rounded-xl p-5 shadow-sm border border-slate-200 dark:border-slate-700"
                    >
                        <div className="flex items-center justify-between">
                            <div>
                                <p className="text-sm text-slate-500 dark:text-slate-400 mb-1">Pending</p>
                                <p className="text-2xl font-bold text-amber-600 dark:text-amber-400">{stats.pending}</p>
                            </div>
                            <div className="p-3 bg-amber-100 dark:bg-amber-900/30 rounded-xl">
                                <Clock className="w-6 h-6 text-amber-600 dark:text-amber-400" />
                            </div>
                        </div>
                    </motion.div>
                    <motion.div
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: 0.1 }}
                        className="bg-white dark:bg-slate-800 rounded-xl p-5 shadow-sm border border-slate-200 dark:border-slate-700"
                    >
                        <div className="flex items-center justify-between">
                            <div>
                                <p className="text-sm text-slate-500 dark:text-slate-400 mb-1">Approved</p>
                                <p className="text-2xl font-bold text-emerald-600 dark:text-emerald-400">{stats.approved}</p>
                            </div>
                            <div className="p-3 bg-emerald-100 dark:bg-emerald-900/30 rounded-xl">
                                <CheckCircle2 className="w-6 h-6 text-emerald-600 dark:text-emerald-400" />
                            </div>
                        </div>
                    </motion.div>
                    <motion.div
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: 0.15 }}
                        className="bg-white dark:bg-slate-800 rounded-xl p-5 shadow-sm border border-slate-200 dark:border-slate-700"
                    >
                        <div className="flex items-center justify-between">
                            <div>
                                <p className="text-sm text-slate-500 dark:text-slate-400 mb-1">Rejected</p>
                                <p className="text-2xl font-bold text-rose-600 dark:text-rose-400">{stats.rejected}</p>
                            </div>
                            <div className="p-3 bg-rose-100 dark:bg-rose-900/30 rounded-xl">
                                <XCircle className="w-6 h-6 text-rose-600 dark:text-rose-400" />
                            </div>
                        </div>
                    </motion.div>
                </div>

                {/* Filter Tabs */}
                <div className="bg-white dark:bg-slate-800 rounded-xl p-2 shadow-sm border border-slate-200 dark:border-slate-700 inline-flex gap-1">
                    {(['ALL', 'PENDING', 'APPROVED', 'REJECTED'] as RequestStatus[]).map((status) => (
                        <button
                            key={status}
                            onClick={() => setFilter(status)}
                            aria-pressed={filter === status}
                            aria-label={`Filter by ${status.toLowerCase()} requests`}
                            className={`px-5 py-2 rounded-lg text-sm font-semibold transition-all ${
                                filter === status
                                    ? 'bg-blue-600 text-white shadow-sm'
                                    : 'text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-700'
                            }`}
                        >
                            {status}
                        </button>
                    ))}
                </div>

                {/* Requests List */}
                {isLoading ? (
                    <div className="flex items-center justify-center py-16 bg-white dark:bg-slate-800 rounded-xl shadow-sm border border-slate-200 dark:border-slate-700">
                        <Loader2 className="w-8 h-8 animate-spin text-blue-600" />
                    </div>
                ) : filteredRequests.length === 0 ? (
                    <div className="text-center py-16 bg-white dark:bg-slate-800 rounded-xl shadow-sm border border-slate-200 dark:border-slate-700">
                        <AlertCircle className="w-12 h-12 text-slate-400 mx-auto mb-3" />
                        <p className="text-slate-500 dark:text-slate-400 font-medium">No {filter.toLowerCase()} requests</p>
                        <p className="text-sm text-slate-400 dark:text-slate-500 mt-1">Requests will appear here when submitted by users</p>
                    </div>
                ) : (
                    <div className="bg-white dark:bg-slate-800 rounded-xl shadow-sm border border-slate-200 dark:border-slate-700 overflow-hidden">
                        <div className="divide-y divide-slate-200 dark:divide-slate-700">
                        {filteredRequests.map((request, index) => (
                            <motion.div
                                key={request.requestId}
                                initial={{ opacity: 0, y: 10 }}
                                animate={{ opacity: 1, y: 0 }}
                                transition={{ delay: index * 0.03 }}
                                className="p-6 hover:bg-slate-50 dark:hover:bg-slate-700/50 transition-colors"
                            >
                                <div className="flex items-start justify-between mb-4">
                                    <div className="flex-1 space-y-3">
                                        <div className="flex items-center gap-3">
                                            <span className={`font-bold text-base ${getRequestTypeColor(request.requestType)}`}>
                                                {getRequestTypeLabel(request.requestType)}
                                            </span>
                                            {getStatusBadge(request.status)}
                                        </div>
                                        <div className="flex flex-wrap items-center gap-4 text-sm text-slate-600 dark:text-slate-400">
                                            <div className="flex items-center gap-1.5">
                                                <User className="w-4 h-4" />
                                                <span>{request.requesterEmail}</span>
                                            </div>
                                            {request.fileDetails && (
                                                <div className="flex items-center gap-1.5">
                                                    <FileText className="w-4 h-4" />
                                                    <span>{request.fileDetails.name}</span>
                                                </div>
                                            )}
                                            <div className="flex items-center gap-1.5">
                                                <Calendar className="w-4 h-4" />
                                                <span>{new Date(request.createdAt).toLocaleDateString()}</span>
                                            </div>
                                        </div>
                                        {request.requestValue && (
                                            <div className="text-sm">
                                                <span className="font-semibold text-slate-700 dark:text-slate-300">Requested Value: </span>
                                                <span className="text-slate-600 dark:text-slate-400">{request.requestValue}</span>
                                            </div>
                                        )}
                                        <div className="bg-slate-50 dark:bg-slate-900/50 p-3 rounded-lg border border-slate-200 dark:border-slate-700">
                                            <p className="text-xs font-semibold text-slate-500 dark:text-slate-400 mb-1.5">Request Reason:</p>
                                            <p className="text-sm text-slate-700 dark:text-slate-300">{request.reason}</p>
                                        </div>
                                        {request.adminComment && (
                                            <div className="bg-blue-50 dark:bg-blue-900/20 p-3 rounded-lg border border-blue-200 dark:border-blue-700">
                                                <p className="text-xs font-semibold text-blue-700 dark:text-blue-300 mb-1.5">Admin Response:</p>
                                                <p className="text-sm text-blue-600 dark:text-blue-400">{request.adminComment}</p>
                                            </div>
                                        )}
                                    </div>
                                </div>
                                <div className="flex items-center justify-between pt-3 border-t border-slate-100 dark:border-slate-700">
                                    <div className="flex items-center gap-4 text-xs text-slate-500 dark:text-slate-400">
                                        {request.resolvedAt && (
                                            <div className="flex items-center gap-1.5">
                                                <CheckCircle2 className="w-3.5 h-3.5" />
                                                <span>Resolved {new Date(request.resolvedAt).toLocaleDateString()}</span>
                                            </div>
                                        )}
                                    </div>
                                    {request.status === 'PENDING' && (
                                        <div className="flex gap-2">
                                            <button
                                                onClick={() => openCommentModal(request.requestId, 'approve')}
                                                disabled={processingId === request.requestId}
                                                className="px-4 py-2 bg-emerald-600 hover:bg-emerald-700 disabled:bg-emerald-400 text-white rounded-lg text-sm font-semibold transition-colors flex items-center gap-2 shadow-sm"
                                                aria-label={`Approve request ${request.requestId}`}
                                            >
                                                {processingId === request.requestId ? (
                                                    <Loader2 className="w-4 h-4 animate-spin" />
                                                ) : (
                                                    <CheckCheck className="w-4 h-4" />
                                                )}
                                                Approve
                                            </button>
                                            <button
                                                onClick={() => openCommentModal(request.requestId, 'reject')}
                                                disabled={processingId === request.requestId}
                                                className="px-4 py-2 bg-rose-600 hover:bg-rose-700 disabled:bg-rose-400 text-white rounded-lg text-sm font-semibold transition-colors flex items-center gap-2 shadow-sm"
                                                aria-label={`Reject request ${request.requestId}`}
                                            >
                                                {processingId === request.requestId ? (
                                                    <Loader2 className="w-4 h-4 animate-spin" />
                                                ) : (
                                                    <Ban className="w-4 h-4" />
                                                )}
                                                Reject
                                            </button>
                                        </div>
                                    )}
                                </div>
                            </motion.div>
                        ))}
                        </div>
                    </div>
                )}
            </div>

            {/* Comment Modal */}
            {commentModal && (
                <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-50 p-4">
                    <motion.div
                        initial={{ opacity: 0, scale: 0.95 }}
                        animate={{ opacity: 1, scale: 1 }}
                        role="dialog"
                        aria-modal="true"
                        aria-labelledby="request-review-title"
                        className="bg-white dark:bg-slate-800 rounded-2xl p-6 max-w-md w-full shadow-2xl border border-slate-200 dark:border-slate-700"
                    >
                        <h3 id="request-review-title" className="text-xl font-bold text-slate-900 dark:text-white mb-2">
                            {commentModal.action === 'approve' ? 'Approve Request' : 'Reject Request'}
                        </h3>
                        <p className="text-sm text-slate-600 dark:text-slate-400 mb-4">
                            {commentModal.action === 'approve'
                                ? 'Add an optional comment for the user:'
                                : 'Please provide a reason for rejection:'}
                        </p>
                        <textarea
                            value={comment}
                            onChange={(e) => setComment(e.target.value)}
                            placeholder={commentModal.action === 'reject' ? 'Reason for rejection (required)' : 'Optional comment...'}
                            className="w-full px-4 py-3 border border-slate-300 dark:border-slate-600 rounded-xl bg-white dark:bg-slate-900 text-slate-900 dark:text-white placeholder-slate-400 focus:ring-2 focus:ring-blue-500 focus:border-transparent resize-none"
                            rows={4}
                            autoFocus
                        />
                        <div className="flex gap-3 mt-5">
                            <button
                                onClick={closeCommentModal}
                                className="flex-1 px-4 py-2.5 border border-slate-300 dark:border-slate-600 text-slate-700 dark:text-slate-300 rounded-xl hover:bg-slate-50 dark:hover:bg-slate-700 transition-colors font-semibold"
                                aria-label="Cancel review"
                            >
                                Cancel
                            </button>
                            <button
                                onClick={submitWithComment}
                                disabled={commentModal.action === 'reject' && !comment.trim()}
                                className={`flex-1 px-4 py-2.5 rounded-xl text-white font-semibold transition-colors disabled:opacity-50 disabled:cursor-not-allowed shadow-sm ${
                                    commentModal.action === 'approve'
                                        ? 'bg-emerald-600 hover:bg-emerald-700'
                                        : 'bg-rose-600 hover:bg-rose-700'
                                }`}
                            >
                                {commentModal.action === 'approve' ? 'Approve' : 'Reject'}
                            </button>
                        </div>
                    </motion.div>
                </div>
            )}
        </AdminLayout>
    );
};

export default AdminRequests;
