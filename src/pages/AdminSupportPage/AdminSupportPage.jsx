import React, { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { mockSupportTopics } from '../../data/mockAdminSupport';
import { addLocalSupportMessage, getMockAdminSupportConversation } from '../../services/mockAdminSupportService';
import './AdminSupportPage.css';

const formatTimestamp = (timestamp) => new Date(timestamp).toLocaleString([], {
  month: 'short', day: 'numeric', hour: 'numeric', minute: '2-digit',
});

export default function AdminSupportPage() {
  const [conversation, setConversation] = useState(getMockAdminSupportConversation);
  const [topic, setTopic] = useState(mockSupportTopics[0]);
  const [draft, setDraft] = useState('');
  const [error, setError] = useState('');
  const bottomRef = useRef(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
  }, [conversation.messages.length]);

  const sendMessage = (event) => {
    event.preventDefault();
    const text = draft.trim();
    if (!text) {
      setError('Write a message before sending.');
      return;
    }
    setConversation((current) => addLocalSupportMessage(current, text, topic));
    setDraft('');
    setError('');
  };

  return (
    <main className="admin-support-page mx-auto w-full max-w-4xl px-3 py-5 sm:px-5 sm:py-8">
      <Link to="/account#support" className="support-back-link">← Back to Customer Hub</Link>
      <header className="support-page-heading">
        <div><p>Help &amp; Support</p><h1>Message Dvepo Admin</h1><span>Support conversation · demo</span></div>
        <span className="support-demo-badge">Local prototype</span>
      </header>

      <section className="support-conversation" aria-label="Mock admin support conversation">
        <header className="support-chat-header">
          <span className="support-avatar" aria-hidden="true">{conversation.recipient.initials}</span>
          <div><h2>{conversation.recipient.name}</h2><p>Sample support inbox · no real administrator is contacted</p></div>
          <span className="support-conversation-id">{conversation.id}</span>
        </header>

        <div className="support-topic-bar">
          <span>Sample support topics:</span>
          {mockSupportTopics.map((item) => <span className="support-topic-chip" key={item}>{item}</span>)}
        </div>

        <div className="support-history" aria-live="polite" aria-label="Conversation messages">
          {conversation.messages.map((message) => (
            <article className={`support-message ${message.sender === 'customer' ? 'support-message-outgoing' : ''}`} key={message.id}>
              <div className="support-message-bubble">
                <span className="support-message-topic">{message.topic}</span>
                <p>{message.text}</p>
                <div className="support-message-meta"><time dateTime={message.createdAt}>{formatTimestamp(message.createdAt)}</time>{message.sender === 'customer' && <span>{message.readStatus || 'Sent · demo'}</span>}</div>
              </div>
            </article>
          ))}
          <div ref={bottomRef} />
        </div>

        <form className="support-composer" onSubmit={sendMessage}>
          <label htmlFor="support-topic">Topic</label>
          <select id="support-topic" value={topic} onChange={(event) => setTopic(event.target.value)}>
            {mockSupportTopics.map((item) => <option key={item}>{item}</option>)}
          </select>
          <label htmlFor="support-message">Your message</label>
          <textarea id="support-message" rows="3" maxLength={1000} value={draft} onChange={(event) => { setDraft(event.target.value); if (error) setError(''); }} placeholder="Write a sample support message…" />
          {error && <p className="support-form-error" role="alert">{error}</p>}
          <div className="support-composer-footer"><span>Messages stay in this page state and are not delivered or saved.</span><button type="submit" disabled={!draft.trim()}>Send message</button></div>
        </form>
      </section>
    </main>
  );
}
