import { useEffect, useRef } from 'react';
import MessageBubble from './MessageBubble';

function ChatBox({ messages, loading }) {
    const messagesEndRef = useRef(null);

    const scrollToBottom = () => {
        messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    };

    useEffect(() => {
        scrollToBottom();
    }, [messages]);

    return (
        <div className="chat-messages">
            {messages.length === 0 && !loading && (
                <div className="empty-chat">
                    <h2>👋 Welcome to Enterprise AI Assistant</h2>
                    <p>Start a conversation or upload a document to build your knowledge base.</p>
                    <div className="suggestions">
                        <div className="suggestion-card">
                            💡 Ask me anything
                        </div>
                        <div className="suggestion-card">
                            📚 Upload documents for context
                        </div>
                        <div className="suggestion-card">
                            🤖 Get AI-powered responses
                        </div>
                    </div>
                </div>
            )}

            {messages.map((message) => (
                <MessageBubble key={message.id} message={message} />
            ))}

            {loading && (
                <div className="message-bubble assistant">
                    <div className="typing-indicator">
                        <span></span>
                        <span></span>
                        <span></span>
                    </div>
                </div>
            )}

            <div ref={messagesEndRef} />
        </div>
    );
}

export default ChatBox;
