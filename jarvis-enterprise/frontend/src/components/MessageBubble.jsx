import ReactMarkdown from 'react-markdown';
import { format } from 'date-fns';

function MessageBubble({ message }) {
    const isUser = message.role === 'user';
    const timestamp = format(new Date(message.created_at), 'h:mm a');

    return (
        <div className={`message-bubble ${isUser ? 'user' : 'assistant'}`}>
            <div className="message-content">
                {isUser ? (
                    <p>{message.content}</p>
                ) : (
                    <ReactMarkdown>{message.content}</ReactMarkdown>
                )}
            </div>
            <div className="message-timestamp">{timestamp}</div>
        </div>
    );
}

export default MessageBubble;
