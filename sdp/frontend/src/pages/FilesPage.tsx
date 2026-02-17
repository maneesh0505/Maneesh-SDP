import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import {
    FileText,
    Download,
    Trash2,
    Share2,
    Clock,
    Shield,
    CheckCircle2,
    XCircle,
    Search,
    Filter,
    MoreVertical,
    ExternalLink,
    Loader2,
    MessageSquare,
    Send,
    Inbox,
    List
} from 'lucide-react';
import { useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import RequestModal from '../components/RequestModal';
import MyRequests from '../components/MyRequests';

const FilesPage = () => {
    const navigate = useNavigate();
    const location = useLocation();
    const { user, token } = useAuth();

    useEffect(() => {
        if (user?.role === 'admin') {
            navigate('/admin/dashboard', { replace: true });
        }
    }, [user, navigate]);

    const [filter, setFilter] = useState<'sent' | 'received'>('sent');
    const [search, setSearch] = useState('');
    const [files, setFiles] = useState<any[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    const [showRequestModal, setShowRequestModal] = useState(false);
    const [activeTab, setActiveTab] = useState<'files' | 'requests'>('files');

    // Handle URL query parameters for filtering
    useEffect(() => {
        const params = new URLSearchParams(location.search);
        const filterParam = params.get('filter');
        if (filterParam === 'sent' || filterParam === 'received') {
            setFilter(filterParam);
            setActiveTab('files');
        }
    }, [location.search]);

    const fetchFiles = async () => {
        if (!token) return;
        setIsLoading(true);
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

    useEffect(() => {
        fetchFiles();
    }, [token]);

    const filteredFiles = files.filter(f => {
        const matchesFilter = f.type === filter;
        const matchesSearch = f.name.toLowerCase().includes(search.toLowerCase());
        return matchesFilter && matchesSearch;
    });

    const sentCount = files.filter(f => f.type === 'sent').length;
    const receivedCount = files.filter(f => f.type === 'received').length;

    const handleDownload = async (file: any) => {
        // file object now only contains metadata, no keys.

        const toastId = `download-${file.fileId}`;
        setIsLoading(true);

        try {
            console.log(`Requesting access for ${file.name}...`);

            // 1. Request Access (Fetch Key & Token)
            const accessResponse = await fetch(`/api/files/${file.fileId}/access`, {
                method: 'POST',
                headers: { 'Authorization': `Bearer ${token}` }
            });

            if (!accessResponse.ok) {
                const errorData = await accessResponse.json();
                throw new Error(errorData.message || 'Access denied');
            }

            const accessData = await accessResponse.json();
            const { wrappedKey, ivs, ipfsCID } = accessData;

            if (!wrappedKey) throw new Error('No decryption key returned from server.');

            console.log(`Downloading encrypted blob from IPFS...`);

            // 2. Fetch encrypted blob from IPFS (via backend proxy to avoid CORS)
            const ipfsUrl = `/api/files/ipfs/${ipfsCID}`;
            const response = await fetch(ipfsUrl, {
                headers: { 'Authorization': `Bearer ${token}` }
            });
            if (!response.ok) {
                const errData = await response.json().catch(() => ({}));
                throw new Error(errData.message || 'Failed to fetch file from IPFS proxy');
            }
            const encryptedBlob = await response.blob();

            // 3. Decrypt
            const { reconstructFile } = await import('../utils/crypto');
            console.log('Decrypting...');
            const decryptedBlob = await reconstructFile(
                encryptedBlob,
                wrappedKey,
                ivs,
                (p) => console.log(`Decryption progress: ${p}%`)
            );

            // 4. Trigger Download
            console.log(`✅ Decrypted Blob Size: ${decryptedBlob.size} bytes`);

            if (decryptedBlob.size === 0) {
                alert('Decryption resulted in an empty file. Please check the integrity of the upload.');
                return;
            }

            const url = window.URL.createObjectURL(decryptedBlob);
            const a = document.createElement('a');
            a.href = url;
            a.download = file.name.replace(/\.enc$/i, '');
            document.body.appendChild(a);
            a.click();

            setTimeout(() => {
                window.URL.revokeObjectURL(url);
                document.body.removeChild(a);
            }, 100);

            // Note: Access log is now handled by the /access endpoint on backend

        } catch (error: any) {
            console.error('Download failed:', error);
            alert(`Download/Decryption failed: ${error.message}`);
        } finally {
            setIsLoading(false);
            // Refresh file list to update access counts
            fetchFiles();
        }
    };

    return (
        <div className="min-h-screen bg-white dark:bg-dark-900 transition-colors duration-300 py-12 px-4">
            <div className="max-w-7xl mx-auto">
                {/* Header */}
                <div className="flex flex-col md:flex-row md:items-center justify-between mb-8 gap-4">
                    <div>
                        <h1 className="text-3xl font-display font-bold text-dark-900 dark:text-dark-50">My Files</h1>
                        <p className="text-dark-500 dark:text-dark-400">Manage your secure transfers and access history.</p>
                    </div>
                    <div className="flex gap-3">
                        <button
                            onClick={() => setShowRequestModal(true)}
                            className="btn-outline flex items-center space-x-2"
                        >
                            <MessageSquare className="w-5 h-5" />
                            <span>Request Change</span>
                        </button>
                        <button
                            onClick={() => navigate('/upload')}
                            className="btn-primary flex items-center space-x-2"
                        >
                            <Share2 className="w-5 h-5" />
                            <span>New Transfer</span>
                        </button>
                    </div>
                </div>

                {/* Tab Switcher */}
                <div className="bg-white dark:bg-dark-800 rounded-xl p-1.5 mb-8 inline-flex gap-1 shadow-sm border border-dark-200 dark:border-dark-700">
                    <button
                        onClick={() => setActiveTab('files')}
                        className={`px-6 py-2.5 rounded-lg font-semibold transition-all text-sm ${activeTab === 'files'
                            ? 'bg-primary-600 text-white shadow-sm'
                            : 'text-dark-600 dark:text-dark-400 hover:text-dark-700 dark:hover:text-dark-300 hover:bg-dark-50 dark:hover:bg-dark-700'
                            }`}
                    >
                        My Files
                    </button>
                    <button
                        onClick={() => setActiveTab('requests')}
                        className={`px-6 py-2.5 rounded-lg font-semibold transition-all text-sm ${activeTab === 'requests'
                            ? 'bg-primary-600 text-white shadow-sm'
                            : 'text-dark-600 dark:text-dark-400 hover:text-dark-700 dark:hover:text-dark-300 hover:bg-dark-50 dark:hover:bg-dark-700'
                            }`}
                    >
                        My Requests
                    </button>
                </div>

                {activeTab === 'files' ? (
                    <>
                        {/* Toolbar - Filter Pills with Icons and Counts */}
                        <div className="mb-8">
                            <div className="flex flex-wrap items-center gap-3 mb-4">
                                <button
                                    onClick={() => setFilter('sent')}
                                    aria-label="Show sent files"
                                    className={`flex items-center gap-2 px-5 py-3 rounded-xl font-semibold transition-all border-2 ${
                                        filter === 'sent'
                                            ? 'bg-blue-600 text-white border-blue-600 shadow-md'
                                            : 'bg-white dark:bg-dark-800 text-dark-600 dark:text-dark-400 border-dark-200 dark:border-dark-700 hover:border-blue-400 dark:hover:border-blue-600'
                                    }`}
                                >
                                    <Send className="w-5 h-5" />
                                    <span>Files Sent</span>
                                    <span className={`px-2 py-0.5 rounded-full text-xs font-bold ${
                                        filter === 'sent' 
                                            ? 'bg-white/20 text-white' 
                                            : 'bg-blue-100 dark:bg-blue-900/30 text-blue-600 dark:text-blue-400'
                                    }`}>
                                        {sentCount}
                                    </span>
                                </button>
                                <button
                                    onClick={() => setFilter('received')}
                                    aria-label="Show received files"
                                    className={`flex items-center gap-2 px-5 py-3 rounded-xl font-semibold transition-all border-2 ${
                                        filter === 'received'
                                            ? 'bg-purple-600 text-white border-purple-600 shadow-md'
                                            : 'bg-white dark:bg-dark-800 text-dark-600 dark:text-dark-400 border-dark-200 dark:border-dark-700 hover:border-purple-400 dark:hover:border-purple-600'
                                    }`}
                                >
                                    <Inbox className="w-5 h-5" />
                                    <span>Files Received</span>
                                    <span className={`px-2 py-0.5 rounded-full text-xs font-bold ${
                                        filter === 'received' 
                                            ? 'bg-white/20 text-white' 
                                            : 'bg-purple-100 dark:bg-purple-900/30 text-purple-600 dark:text-purple-400'
                                    }`}>
                                        {receivedCount}
                                    </span>
                                </button>
                            </div>
                            
                            {/* Helper Text */}
                            {filter === 'sent' && (
                                <div className="bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-800 rounded-xl p-3 flex items-start gap-2">
                                    <Send className="w-4 h-4 text-blue-600 dark:text-blue-400 mt-0.5" />
                                    <p className="text-sm text-blue-700 dark:text-blue-300">
                                        <strong>Files Sent:</strong> These are files you uploaded and shared with receivers. You can manage expiry, access limits, and revoke access.
                                    </p>
                                </div>
                            )}
                            {filter === 'received' && (
                                <div className="bg-purple-50 dark:bg-purple-900/20 border border-purple-200 dark:border-purple-800 rounded-xl p-3 flex items-start gap-2">
                                    <Inbox className="w-4 h-4 text-purple-600 dark:text-purple-400 mt-0.5" />
                                    <p className="text-sm text-purple-700 dark:text-purple-300">
                                        <strong>Files Received:</strong> These are files shared with you. Download them before they expire or reach the access limit.
                                    </p>
                                </div>
                            )}
                        </div>

                        {/* Search Bar */}
                        <div className="card-glass p-4 mb-8 flex items-center gap-4">
                            <div className="relative flex-1">
                                <Search className="w-5 h-5 absolute left-3 top-1/2 -translate-y-1/2 text-dark-400" />
                                <input
                                    type="text"
                                    placeholder="Search by name..."
                                    value={search}
                                    onChange={(e) => setSearch(e.target.value)}
                                    aria-label="Search files by name"
                                    className="w-full pl-10 pr-4 py-2 rounded-xl bg-dark-100 dark:bg-dark-800 border-none focus:ring-2 focus:ring-primary-500 text-sm"
                                />
                            </div>
                        </div>

                {/* Files Grid */}
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                    {isLoading ? (
                        <div className="col-span-full grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6" aria-label="Loading files">
                            {Array.from({ length: 6 }).map((_, i) => (
                                <div key={i} className="card p-5 space-y-4">
                                    <div className="flex items-center justify-between">
                                        <div className="skeleton h-12 w-12 rounded-xl" />
                                        <div className="skeleton h-6 w-20 rounded-full" />
                                    </div>
                                    <div className="space-y-2">
                                        <div className="skeleton h-5 w-2/3" />
                                        <div className="skeleton h-4 w-1/2" />
                                    </div>
                                    <div className="skeleton h-px w-full" />
                                    <div className="skeleton h-9 w-full rounded-lg" />
                                </div>
                            ))}
                        </div>
                    ) : (
                        filteredFiles.map((file, index) => (
                            <motion.div
                                key={file.fileId}
                                initial={{ opacity: 0, y: 20 }}
                                animate={{ opacity: 1, y: 0 }}
                                transition={{ delay: index * 0.05 }}
                                className="card group"
                            >
                                <div className="flex justify-between items-start mb-4">
                                    <div className={`p-3 rounded-xl ${file.type === 'sent'
                                        ? 'bg-blue-100 dark:bg-blue-900/30 text-blue-600'
                                        : 'bg-purple-100 dark:bg-purple-900/30 text-purple-600'
                                        }`}>
                                        <FileText className="w-6 h-6" />
                                    </div>
                                    <div className="flex items-center space-x-2">
                                        <span className={`status-badge status-${file.status === 'active' ? 'encrypted' : 'expired'}`}>
                                            {file.status === 'active' ? 'Protected' : 'Revoked'}
                                        </span>
                                                <button className="p-1 rounded-lg hover:bg-dark-100 dark:hover:bg-dark-800 text-dark-400" aria-label="More file actions">
                                            <MoreVertical className="w-5 h-5" />
                                        </button>
                                    </div>
                                </div>

                                <h3 className="text-lg font-bold text-dark-900 dark:text-dark-50 mb-1 truncate">
                                    {file.name}
                                </h3>
                                <div className="text-sm text-dark-500 mb-6 flex items-center space-x-2">
                                    <span>{(file.size / 1024 / 1024).toFixed(2)} MB</span>
                                    <span>•</span>
                                    <span className="capitalize">{file.type}</span>
                                </div>

                                <div className="space-y-4 pt-4 border-t border-dark-100 dark:border-dark-700">
                                    <div className="flex items-center justify-between text-sm">
                                        <div className="flex items-center space-x-2 text-dark-600 dark:text-dark-400">
                                            <Clock className="w-4 h-4" />
                                            <span>Expires: {file.expiry}</span>
                                        </div>
                                        <div className="flex items-center space-x-2 text-dark-600 dark:text-dark-400">
                                            <Download className="w-4 h-4" />
                                            <span>{file.downloads}</span>
                                        </div>
                                    </div>

                                    <div className="flex gap-3">
                                        {file.status === 'active' ? (
                                            <>
                                                <button
                                                    onClick={() => handleDownload(file)}
                                                    className="flex-1 btn-primary py-2 text-sm flex items-center justify-center space-x-2"
                                                    aria-label={`Download ${file.name}`}
                                                >
                                                    <Download className="w-4 h-4" />
                                                    <span>Download</span>
                                                </button>
                                                <button className="p-2 rounded-lg border-2 border-dark-200 dark:border-dark-700 text-dark-500 hover:text-primary-600 hover:border-primary-600 transition-all" aria-label={`Share ${file.name}`}>
                                                    <Share2 className="w-5 h-5" />
                                                </button>
                                            </>
                                        ) : (
                                            <button className="w-full bg-dark-100 dark:bg-dark-800 text-dark-500 py-2 rounded-lg text-sm font-semibold cursor-not-allowed">
                                                Access Revoked
                                            </button>
                                        )}
                                    </div>
                                </div>

                                {/* CID Footer */}
                                <div className="mt-4 pt-4 border-t border-dark-100 dark:border-dark-700 flex items-center justify-between">
                                    <div className="flex items-center space-x-1 text-[10px] font-mono text-dark-400">
                                        <Shield className="w-3 h-3" />
                                        <span>CID: {file.cid}</span>
                                    </div>
                                    <a
                                        href={`https://gateway.pinata.cloud/ipfs/${file.cid}`}
                                        target="_blank"
                                        rel="noreferrer"
                                        className="text-dark-400 hover:text-primary-600"
                                    >
                                        <ExternalLink className="w-3 h-3" />
                                    </a>
                                </div>
                            </motion.div>
                        ))
                    )}
                </div>

                {!isLoading && filteredFiles.length === 0 && (
                    <div className="text-center py-20 px-4">
                        <div className="w-20 h-20 bg-dark-100 dark:bg-dark-800 rounded-full flex items-center justify-center mx-auto mb-6 text-dark-400">
                            <FileText className="w-10 h-10" />
                        </div>
                        <h2 className="text-2xl font-bold text-dark-900 dark:text-dark-50 mb-2">No files found</h2>
                        <p className="text-dark-500 mb-8 max-w-sm mx-auto">
                            We couldn't find any files matching your search or filters. Try adjusting them.
                        </p>
                        <button
                            onClick={() => { setSearch(''); setFilter('sent'); }}
                            className="btn-outline"
                        >
                            Clear all filters
                        </button>
                    </div>
                )}
                </>
                ) : (
                    <div className="bg-white dark:bg-dark-800 rounded-xl shadow-sm border border-dark-200 dark:border-dark-700 p-6">
                        <div className="flex items-center gap-3 mb-6">
                            <div className="p-2 bg-purple-100 dark:bg-purple-900/30 rounded-xl">
                                <MessageSquare className="w-5 h-5 text-purple-600 dark:text-purple-400" />
                            </div>
                            <div>
                                <h2 className="text-xl font-bold text-dark-900 dark:text-white">My Requests</h2>
                                <p className="text-sm text-dark-500 dark:text-dark-400">Track your submitted requests to admin</p>
                            </div>
                        </div>
                        <MyRequests />
                    </div>
                )}
            </div>

            {showRequestModal && (
                <RequestModal
                    onClose={() => setShowRequestModal(false)}
                    onSuccess={() => {
                        setShowRequestModal(false);
                        // Switch to requests tab to show the newly created request
                        setActiveTab('requests');
                    }}
                />
            )}
        </div>
    );
};

export default FilesPage;
