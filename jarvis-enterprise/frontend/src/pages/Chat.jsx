import { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import {
    getCurrentUser,
    getChatHistory,
    getSessionMessages,
    sendMessage,
    uploadDocument,
    removeToken,
} from '../api';
import ChatBox from '../components/ChatBox';

function Chat() {
    const [user, setUser] = useState(null);
    const [sessions, setSessions] = useState([]);
    const [currentSession, setCurrentSession] = useState(null);
    const [messages, setMessages] = useState([]);
    const [input, setInput] = useState('');
    const [loading, setLoading] = useState(false);
    const [uploadLoading, setUploadLoading] = useState(false);
    const [error, setError] = useState('');
    const fileInputRef = useRef(null);
    const navigate = useNavigate();

    // Load user and chat history on mount
    useEffect(() => {
        loadUser();
        loadChatHistory();
    }, []);

    const loadUser = async () => {
        try {
            const userData = await getCurrentUser();
            setUser(userData);
        } catch (err) {
            console.error('Error loading user:', err);
        }
    };

    const loadChatHistory = async () => {
        try {
            const history = await getChatHistory();
            setSessions(history);
        } catch (err) {
            console.error('Error loading chat history:', err);
        }
    };

    const loadSession = async (sessionId) => {
        try {
            const sessionMessages = await getSessionMessages(sessionId);
            setMessages(sessionMessages);
            setCurrentSession(sessionId);
        } catch (err) {
            console.error('Error loading session:', err);
            setError('Failed to load chat session');
        }
    };

    const handleSendMessage = async (e) => {
        e.preventDefault();
        if (!input.trim() || loading) return;

        const userMessage = input.trim();
        setInput('');
        setError('');
        setLoading(true);

        // Add user message to UI immediately
        const tempUserMsg = {
            id: Date.now(),
            role: 'user',
            content: userMessage,
            created_at: new Date().toISOString(),
        };
        setMessages((prev) => [...prev, tempUserMsg]);

        try {
            const response = await sendMessage(userMessage, currentSession);

            // Add assistant response
            const assistantMsg = {
                id: Date.now() + 1,
                role: 'assistant',
                content: response.response,
                created_at: new Date().toISOString(),
            };
            setMessages((prev) => [...prev, assistantMsg]);

            // Update current session if new
            if (!currentSession) {
                setCurrentSession(response.session_id);
                loadChatHistory(); // Refresh sidebar
            }
        } catch (err) {
            console.error('Error sending message:', err);
            setError(err.response?.data?.detail || 'Failed to send message');
            // Remove temporary user message on error
            setMessages((prev) => prev.filter((msg) => msg.id !== tempUserMsg.id));
        } finally {
            setLoading(false);
        }
    };

    const handleNewChat = () => {
        setCurrentSession(null);
        setMessages([]);
        setError('');
    };

    const handleFileUpload = async (e) => {
        const file = e.target.files?.[0];
        if (!file) return;

        setUploadLoading(true);
        setError('');

        try {
            const result = await uploadDocument(file);
            alert(`Document uploaded successfully! ${result.chunks_created} chunks created.`);
            // Reset file input
            if (fileInputRef.current) {
                fileInputRef.current.value = '';
            }
        } catch (err) {
            console.error('Error uploading document:', err);
            setError(err.response?.data?.detail || 'Failed to upload document');
        } finally {
            setUploadLoading(false);
        }
    };

    const handleLogout = () => {
        removeToken();
        navigate('/login');
    };

    return (
        <div className="chat-container">
            {/* Sidebar */}
            <div className="chat-sidebar">
                <div className="sidebar-header">
                    <h2>Jarvis AI</h2>
                    <button onClick={handleNewChat} className="btn-new-chat">
                        + New Chat
                    </button>
                </div>

                <div className="sidebar-sessions">
                    {sessions.map((session) => (
                        <div
                            key={session.id}
                            className={`session-item ${currentSession === session.id ? 'active' : ''
                                }`}
                            onClick={() => loadSession(session.id)}
                        >
                            <div className="session-title">{session.title}</div>
                            <div className="session-meta">
                                {session.message_count} messages
                            </div>
                        </div>
                    ))}
                    {sessions.length === 0 && (
                        <div className="empty-state">No chat history yet</div>
                    )}
                </div>

                <div className="sidebar-footer">
                    <div className="user-info">
                        <div className="user-name">{user?.username || 'User'}</div>
                        <div className="user-email">{user?.email}</div>
                    </div>
                    <button onClick={handleLogout} className="btn-logout">
                        Logout
                    </button>
                </div>
            </div>

            {/* Main Chat Area */}
            <div className="chat-main">
                <div className="chat-header">
                    <h1>Enterprise AI Assistant</h1>
                    <div className="header-actions">
                        <label className="btn-upload">
                            {uploadLoading ? 'Uploading...' : '📄 Upload Document'}
                            <input
                                ref={fileInputRef}
                                type="file"
                                accept=".txt,.pdf"
                                onChange={handleFileUpload}
                                disabled={uploadLoading}
                                style={{ display: 'none' }}
                            />
                        </label>
                    </div>
                </div>

                {error && <div className="error-banner">{error}</div>}

                <ChatBox messages={messages} loading={loading} />

                <div className="chat-input-container">
                    <form onSubmit={handleSendMessage} className="chat-input-form">
                        <textarea
                            value={input}
                            onChange={(e) => setInput(e.target.value)}
                            onKeyDown={(e) => {
                                if (e.key === 'Enter' && !e.shiftKey) {
                                    e.preventDefault();
                                    handleSendMessage(e);
                                }
                            }}
                            placeholder="Ask me anything..."
                            rows={1}
                            disabled={loading}
                        />
                        <button type="submit" disabled={loading || !input.trim()}>
                            {loading ? '⏳' : '➤'}
                        </button>
                    </form>
                </div>
            </div>
        </div>
    );
}

export default Chat;
