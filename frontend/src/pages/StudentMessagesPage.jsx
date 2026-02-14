import React, { useState, useEffect } from 'react';
import axios from 'axios';
import '../styles/MessagesPage.css';
import MessageChat from '../components/MessageChat';

export default function StudentMessagesPage({ currentUserId }) {
  const [conversations, setConversations] = useState([]);
  const [selectedConversation, setSelectedConversation] = useState(null);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');

  useEffect(() => {
    fetchConversations();
    // Poll for new messages every 3 seconds
    const interval = setInterval(fetchConversations, 3000);
    return () => clearInterval(interval);
  }, [currentUserId]);

  const fetchConversations = async () => {
    try {
      const res = await axios.get('http://localhost:8080/api/messages/student-conversations', {
        params: { studentId: currentUserId }
      });
      setConversations(res.data || []);
      setLoading(false);
    } catch (e) {
      console.error('Error fetching conversations:', e);
      setLoading(false);
    }
  };

  const handleDeleteConversation = async (projectId, companyId) => {
    if (window.confirm('Delete this entire conversation? This cannot be undone.')) {
      try {
        await axios.delete('http://localhost:8080/api/messages/conversation', {
          params: {
            projectId,
            companyId,
            studentId: currentUserId
          }
        });
        setConversations(prev => 
          prev.filter(c => !(c.project.id === projectId && c.company.id === companyId))
        );
        setSelectedConversation(null);
      } catch (e) {
        console.error('Error deleting conversation:', e);
      }
    }
  };

  const filteredConversations = conversations.filter(c => {
    const projectName = c.project?.projectName?.toLowerCase() || '';
    const companyName = c.company?.companyName?.toLowerCase() || '';
    const search = searchTerm.toLowerCase();
    return projectName.includes(search) || companyName.includes(search);
  });

  return (
    <div className="messages-page">
      {/* Conversations List */}
      <div className="conversations-sidebar">
        <div className="messages-header">
          <h2>💬 Messages</h2>
          <button 
            className="back-to-dashboard"
            onClick={() => window.history.back()}
            title="Back to Dashboard"
          >
            ← Back
          </button>
        </div>

        <div className="search-messages">
          <input
            type="text"
            placeholder="🔍 Search projects or companies..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="search-input"
          />
        </div>

        <div className="conversations-list">
          {loading ? (
            <div className="loading-state">Loading conversations...</div>
          ) : filteredConversations.length === 0 ? (
            <div className="empty-state">
              <div className="empty-icon">💌</div>
              <p>No messages yet</p>
              <small>Companies will message you once they invest in your projects</small>
            </div>
          ) : (
            filteredConversations.map(conv => (
              <div
                key={`${conv.project.id}_${conv.company.id}`}
                className={`conversation-item ${
                  selectedConversation?.project.id === conv.project.id &&
                  selectedConversation?.company.id === conv.company.id
                    ? 'active'
                    : ''
                }`}
                onClick={() => setSelectedConversation(conv)}
              >
                <div className="conversation-avatar">
                  {conv.company?.companyName ? conv.company.companyName[0] : 'C'}
                </div>
                <div className="conversation-content">
                  <div className="conversation-top">
                    <p className="conversation-project">
                      {conv.project?.projectName || 'Project'}
                    </p>
                    <span className="conversation-time">
                      {new Date(conv.createdAt).toLocaleDateString()}
                    </span>
                  </div>
                  <p className="conversation-student">
                    🏢 {conv.company?.companyName || 'Company'}
                  </p>
                  <p className="conversation-preview">
                    {conv.messageText?.length > 50
                      ? conv.messageText.slice(0, 50) + '...'
                      : conv.messageText}
                  </p>
                </div>
                <button
                  className="delete-conversation"
                  onClick={(e) => {
                    e.stopPropagation();
                    handleDeleteConversation(conv.project.id, conv.company.id);
                  }}
                  title="Delete conversation"
                >
                  🗑️
                </button>
              </div>
            ))
          )}
        </div>
      </div>

      {/* Chat Area */}
      <div className="chat-area">
        {selectedConversation ? (
          <>
            <div className="chat-header">
              <div className="chat-info">
                <h3>{selectedConversation.project?.projectName}</h3>
                <p>
                  Chatting with {selectedConversation.company?.companyName}
                </p>
              </div>
            </div>
            <MessageChat
              projectId={selectedConversation.project.id}
              currentUserId={currentUserId}
              otherUserId={selectedConversation.company.id}
              currentUserRole="STUDENT"
            />
          </>
        ) : (
          <div className="no-selection">
            <div className="no-selection-icon">👈</div>
            <p>Select a conversation to start chatting</p>
          </div>
        )}
      </div>
    </div>
  );
}
