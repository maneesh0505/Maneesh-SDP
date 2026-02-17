import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
    Send,
    File,
    Clock,
    TrendingUp,
    RefreshCw,
    AlertCircle,
    CheckCircle2,
    Loader2,
    X,
    MessageSquare
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';

interface RequestModalProps {
    onClose: () => void;
    onSuccess: () => void;
}

const RequestModal: React.FC<RequestModalProps> = ({ onClose, onSuccess }) => {
    const { token } = useAuth();
    const [requestType, setRequestType] = useState('');
    const [files, setFiles] = useState<any[]>([]);
    const [selectedFile, setSelectedFile] = useState('');
    const [requestedValue, setRequestedValue] = useState('');
    const [reason, setReason] = useState('');
    const [isLoading, setIsLoading] = useState(false);
    const [isLoadingFiles, setIsLoadingFiles] = useState(false);
    const [error, setError] = useState<string | null>(null);

    const requestTypes = [
        { value: 'EXTEND_EXPIRY', label: 'Extend File Expiry', icon: <Clock />, needsFile: true, needsValue: true, valuePlaceholder: 'Days to extend' },
        { value: 'INCREASE_LIMIT', label: 'Increase Download Limit', icon: <TrendingUp />, needsFile: true, needsValue: true, valuePlaceholder: 'New download limit' },
        { value: 'RESTORE_ACCESS', label: 'Restore File Access', icon: <RefreshCw />, needsFile: true, needsValue: false },
        { value: 'GENERAL', label: 'General Request', icon: <MessageSquare />, needsFile: false, needsValue: false },
    ];

    const selectedRequestType = requestTypes.find(t => t.value === requestType);

    useEffect(() => {
        if (selectedRequestType?.needsFile) {
            fetchFiles();
        }
    }, [requestType]);

    const fetchFiles = async () => {
        setIsLoadingFiles(true);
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
            setIsLoadingFiles(false);
        }
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setError(null);
        setIsLoading(true);

        try {
            const payload: any = {
                requestType,
                reason
            };

            if (selectedRequestType?.needsFile && selectedFile) {
                payload.fileId = selectedFile;
            }

            if (selectedRequestType?.needsValue && requestedValue) {
                payload.requestedValue = requestedValue;
            }

            const response = await fetch('/api/requests', {
                method: 'POST',
                headers: {
                    'Authorization': `Bearer ${token}`,
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify(payload)
            });

            const data = await response.json();

            if (!response.ok) {
                throw new Error(data.message || 'Failed to submit request');
            }

            onSuccess();
            resetForm();
            onClose();
        } catch (err: any) {
            setError(err.message || 'Failed to submit request');
        } finally {
            setIsLoading(false);
        }
    };

    const resetForm = () => {
        setRequestType('');
        setSelectedFile('');
        setRequestedValue('');
        setReason('');
        setError(null);
    };

    return (
        <AnimatePresence>
            <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
                <motion.div
                    initial={{ opacity: 0, scale: 0.96 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0, scale: 0.96 }}
                    transition={{ type: "spring", damping: 25, stiffness: 300 }}
                    role="dialog"
                    aria-modal="true"
                    aria-labelledby="request-modal-title"
                    className="bg-white dark:bg-slate-800 rounded-2xl shadow-2xl max-w-2xl w-full max-h-[90vh] overflow-y-auto border border-slate-200 dark:border-slate-700"
                >
                    {/* Header */}
                    <div className="border-b border-slate-200 dark:border-slate-700 p-6 flex items-center justify-between sticky top-0 bg-white dark:bg-slate-800 z-10">
                        <div className="flex items-center gap-3">
                            <div className="p-2 bg-blue-100 dark:bg-blue-900/30 rounded-xl">
                                <Send className="w-5 h-5 text-blue-600 dark:text-blue-400" />
                            </div>
                            <div>
                                <h2 id="request-modal-title" className="text-xl font-bold text-slate-900 dark:text-white">Request Admin Change</h2>
                                <p className="text-xs text-slate-500 dark:text-slate-400">Submit a request for file modifications</p>
                            </div>
                        </div>
                        <button
                            onClick={onClose}
                            className="p-2 hover:bg-slate-100 dark:hover:bg-slate-700 rounded-xl transition-colors"
                            aria-label="Close request modal"
                        >
                            <X className="w-5 h-5 text-slate-600 dark:text-slate-400" />
                        </button>
                    </div>

                    {/* Form */}
                    <form onSubmit={handleSubmit} className="p-6 space-y-5">
                        {error && (
                            <motion.div 
                                initial={{ opacity: 0, y: -10 }}
                                animate={{ opacity: 1, y: 0 }}
                                className="p-4 bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-xl flex items-start gap-3"
                            >
                                <AlertCircle className="w-5 h-5 text-red-600 dark:text-red-400 flex-shrink-0 mt-0.5" />
                                <p className="text-red-700 dark:text-red-300 text-sm font-medium">{error}</p>
                            </motion.div>
                        )}

                        {/* Request Type */}
                        <div>
                            <label className="block text-sm font-semibold mb-3 text-slate-700 dark:text-slate-200" htmlFor="request-type-grid">
                                Request Type <span className="text-red-500">*</span>
                            </label>
                            <div id="request-type-grid" className="grid grid-cols-1 md:grid-cols-2 gap-3">
                                {requestTypes.map((type) => (
                                    <button
                                        key={type.value}
                                        type="button"
                                        onClick={() => {
                                            setRequestType(type.value);
                                            setSelectedFile('');
                                            setRequestedValue('');
                                        }}
                                        aria-pressed={requestType === type.value}
                                        aria-label={`Select request type ${type.label}`}
                                        className={`p-4 rounded-xl border-2 text-left transition-all ${
                                            requestType === type.value
                                                ? 'border-blue-600 bg-blue-50 dark:bg-blue-900/20 shadow-sm'
                                                : 'border-slate-200 dark:border-slate-700 hover:border-slate-300 dark:hover:border-slate-600 hover:shadow-sm'
                                        }`}
                                    >
                                        <div className="flex items-center gap-3">
                                            <div className={`p-2 rounded-lg transition-colors ${
                                                requestType === type.value
                                                    ? 'bg-blue-600 text-white'
                                                    : 'bg-slate-100 dark:bg-slate-700 text-slate-600 dark:text-slate-400'
                                            }`}>
                                                {type.icon}
                                            </div>
                                            <span className="font-semibold text-sm text-slate-900 dark:text-white">{type.label}</span>
                                        </div>
                                    </button>
                                ))}
                            </div>
                        </div>

                        {/* File Selection */}
                        {selectedRequestType?.needsFile && (
                            <motion.div
                                initial={{ opacity: 0, height: 0 }}
                                animate={{ opacity: 1, height: 'auto' }}
                                exit={{ opacity: 0, height: 0 }}
                            >
                                <label className="block text-sm font-semibold mb-3 text-slate-700 dark:text-slate-200">
                                    Select File <span className="text-red-500">*</span>
                                </label>
                                {isLoadingFiles ? (
                                    <div className="flex items-center justify-center p-8 bg-slate-50 dark:bg-slate-900/50 rounded-xl">
                                        <Loader2 className="w-6 h-6 animate-spin text-blue-600" />
                                    </div>
                                ) : files.length === 0 ? (
                                    <div className="p-4 bg-amber-50 dark:bg-amber-900/20 border border-amber-200 dark:border-amber-800 rounded-xl">
                                        <p className="text-sm text-amber-700 dark:text-amber-300">No files available. Upload or receive a file first to submit a request.</p>
                                    </div>
                                ) : (
                                    <>
                                        <select
                                            value={selectedFile}
                                            onChange={(e) => setSelectedFile(e.target.value)}
                                            required
                                            aria-label="Select file for request"
                                            className="w-full px-4 py-3 rounded-xl border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-900 text-slate-900 dark:text-white focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-shadow"
                                        >
                                            <option value="">Choose a file...</option>
                                            {files.map((file) => {
                                                const isSent = file.type === 'sent';
                                                const statusEmoji = file.status === 'active' ? '🟢' : file.status === 'expired' ? '🟠' : '🔴';
                                                const sizeInMB = (file.size / 1024 / 1024).toFixed(2);
                                                return (
                                                    <option key={file.fileId} value={file.fileId}>
                                                        {statusEmoji} {file.name} ({sizeInMB}MB) • {isSent ? 'Sent' : 'Received'} • {file.status}
                                                    </option>
                                                );
                                            })}
                                        </select>
                                        <p className="text-xs text-slate-500 dark:text-slate-400 mt-2">
                                            🟢 Active  |  🟠 Expired  |  🔴 Revoked
                                        </p>
                                    </>
                                )}
                            </motion.div>
                        )}

                        {/* Requested Value */}
                        {selectedRequestType?.needsValue && (
                            <motion.div
                                initial={{ opacity: 0, height: 0 }}
                                animate={{ opacity: 1, height: 'auto' }}
                                exit={{ opacity: 0, height: 0 }}
                            >
                                <label className="block text-sm font-semibold mb-3 text-slate-700 dark:text-slate-200">
                                    {selectedRequestType.valuePlaceholder} <span className="text-red-500">*</span>
                                </label>
                                <input
                                    type="number"
                                    value={requestedValue}
                                    onChange={(e) => setRequestedValue(e.target.value)}
                                    placeholder={selectedRequestType.valuePlaceholder}
                                    required
                                    min="1"
                                    aria-label={selectedRequestType.valuePlaceholder}
                                    aria-describedby="request-value-help"
                                    className="w-full px-4 py-3 rounded-xl border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-900 text-slate-900 dark:text-white focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-shadow"
                                />
                                <p id="request-value-help" className="mt-2 text-xs text-slate-500 dark:text-slate-400">Enter a positive number only.</p>
                            </motion.div>
                        )}

                        {/* Reason */}
                        <div>
                            <label className="block text-sm font-semibold mb-3 text-slate-700 dark:text-slate-200" htmlFor="reason-input">
                                Reason / Justification <span className="text-red-500">*</span>
                            </label>
                            <textarea
                                id="reason-input"
                                value={reason}
                                onChange={(e) => setReason(e.target.value)}
                                placeholder="Please explain why you need this change..."
                                required
                                rows={4}
                                aria-label="Request reason or justification"
                                className="w-full px-4 py-3 rounded-xl border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-900 text-slate-900 dark:text-white focus:ring-2 focus:ring-blue-500 focus:border-transparent resize-none transition-shadow"
                            />
                        </div>

                        {/* Info */}
                        <div className="bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-700 rounded-xl p-4">
                            <div className="flex items-start gap-3">
                                <AlertCircle className="w-5 h-5 text-blue-600 dark:text-blue-400 flex-shrink-0 mt-0.5" />
                                <div className="text-sm text-blue-700 dark:text-blue-300">
                                    <p className="font-semibold mb-1.5">Before you submit:</p>
                                    <ul className="list-disc list-inside space-y-1 text-xs">
                                        <li>Your request will be reviewed by an admin</li>
                                        <li>You'll be notified when a decision is made</li>
                                        <li>Track status in "My Requests" tab</li>
                                    </ul>
                                </div>
                            </div>
                        </div>

                        {/* Actions */}
                        <div className="flex gap-3 pt-2">
                            <button
                                type="button"
                                onClick={() => {
                                    resetForm();
                                    onClose();
                                }}
                                className="flex-1 px-6 py-3 border-2 border-slate-300 dark:border-slate-600 text-slate-700 dark:text-slate-300 font-semibold rounded-xl hover:bg-slate-50 dark:hover:bg-slate-700/50 transition-colors focus:ring-2 focus:ring-offset-2 focus:ring-slate-500 dark:focus:ring-offset-slate-800"
                                aria-label="Cancel request"
                            >
                                Cancel
                            </button>
                            <button
                                type="submit"
                                disabled={isLoading || !requestType || !reason}
                                className="flex-1 px-6 py-3 bg-blue-600 hover:bg-blue-700 disabled:bg-slate-300 dark:disabled:bg-slate-700 disabled:cursor-not-allowed text-white font-semibold rounded-xl transition-all shadow-sm hover:shadow-md focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 dark:focus:ring-offset-slate-800 flex items-center justify-center gap-2"
                                aria-label={isLoading ? "Submitting request" : "Submit request"}
                            >
                                {isLoading ? (
                                    <>
                                        <Loader2 className="w-5 h-5 animate-spin" />
                                        <span>Submitting...</span>
                                    </>
                                ) : (
                                    <>
                                        <Send className="w-5 h-5" />
                                        <span>Submit Request</span>
                                    </>
                                )}
                            </button>
                        </div>
                    </form>
                </motion.div>
            </div>
        </AnimatePresence>
    );
};

export default RequestModal;
