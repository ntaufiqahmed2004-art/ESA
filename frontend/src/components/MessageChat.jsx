import React, { useState, useEffect, useRef } from 'react';
import axios from 'axios';
import '../styles/MessageChat.css';

export default function MessageChat({ projectId, currentUserId, otherUserId, currentUserRole }) {
  const [messages, setMessages] = useState([]);
  const [messageText, setMessageText] = useState('');
  const [loading, setLoading] = useState(true);
  const [sending, setSending] = useState(false);
  const messagesEndRef = useRef(null);

  // Determine company and student IDs based on role
  const companyId = currentUserRole === 'COMPANY' ? currentUserId : otherUserId;
  const studentId = currentUserRole === 'COMPANY' ? otherUserId : currentUserId;

  useEffect(() => {
    fetchMessages();
    // Poll for new messages every 2 seconds
    const interval = setInterval(fetchMessages, 2000);
    return () => clearInterval(interval);
  }, [projectId, companyId, studentId]);

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  const fetchMessages = async () => {
    try {
      const res = await axios.get('http://localhost:8080/api/messages/conversation', {
        params: {
          projectId,
          companyId,
          studentId
        }
      });
      setMessages(res.data || []);
      setLoading(false);
    } catch (e) {
      console.error('Error fetching messages:', e);
      setLoading(false);
    }
  };

  const handleDeleteMessage = async (messageId) => {
    if (window.confirm('Delete this message?')) {
      try {
        await axios.delete(`http://localhost:8080/api/messages/${messageId}`);
        setMessages(prev => prev.filter(msg => msg.id !== messageId));
      } catch (e) {
        console.error('Error deleting message:', e);
        alert('Failed to delete message');
      }
    }
  };

  const handleSendMessage = async () => {
    if (!messageText.trim()) return;

    setSending(true);
    try {
      const isCompany = currentUserRole === 'COMPANY';
      await axios.post('http://localhost:8080/api/messages/send', null, {
        params: {
          projectId,
          senderId: currentUserId,
          receiverId: otherUserId,
          messageText: messageText.trim(),
          isCompany
        }
      });

      setMessageText('');
      await fetchMessages();
    } catch (e) {
      console.error('Error sending message:', e);
    } finally {
      setSending(false);
    }
  };

  return (
    <div className="message-chat-container">
      <div className="messages-list">
        {loading ? (
          <div className="loading-spinner">Loading messages...</div>
        ) : messages.length === 0 ? (
          <div className="no-messages">
            <div className="no-messages-icon">💬</div>
            <p>No messages yet. Start the conversation!</p>
          </div>
        ) : (
          messages.map((msg) => (
            <div
              key={msg.id}
              className={`message-item ${
                msg.senderId === currentUserId ? 'sent' : 'received'
              } ${msg.isInvestmentNotification ? 'investment-notification' : ''}`}
            >
              <div className="message-content">
                <div className="message-text">
                  {msg.isInvestmentNotification ? (
                    <>
                      <span className="investment-icon">🎉</span>
                      {msg.messageText}
                    </>
                  ) : (
                    msg.messageText
                  )}
                </div>
                <div className="message-time">
                  {new Date(msg.createdAt).toLocaleTimeString([], {
                    hour: '2-digit',
                    minute: '2-digit'
                  })}
                </div>
              </div>
              <div className="message-actions">
                <button
                  className="delete-message-btn"
                  onClick={() => handleDeleteMessage(msg.id)}
                  title="Delete message"
                >
                  🗑️
                </button>
              </div>
            </div>
          ))
        )}
        <div ref={messagesEndRef} />
      </div>

      <div className="message-input-area">
        <input
          type="text"
          placeholder="Type your message..."
          value={messageText}
          onChange={(e) => setMessageText(e.target.value)}
          onKeyPress={(e) => e.key === 'Enter' && handleSendMessage()}
          disabled={sending}
          className="message-input"
        />
        <button
          onClick={handleSendMessage}
          disabled={sending || !messageText.trim()}
          className="send-button"
        >
          {sending ? '⏳' : '📤'}
        </button>
      </div>
    </div>
  );
}
