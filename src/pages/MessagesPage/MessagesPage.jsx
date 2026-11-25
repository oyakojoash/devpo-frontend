import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { customerMessagingService, createClientMessageId } from '../../services/customerMessagingService';
import './MessagesPage.css';

const PAGE_SIZE = 30;
const isConversationId = (value) => /^[a-f\d]{24}$/i.test(value);
const formatTime = (value) => value ? new Date(value).toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' }) : '';

function errorMessage(error, fallback) {
  return error?.response?.data?.message || error?.message || fallback;
}

function mapConversation(value, previous) {
  const merchantId = String(value.merchantId || '');
  const suffix = merchantId.slice(-6);
  const customerUnreadCount = value.customerUnreadCount ?? value.unreadCount ?? previous?.unreadCount ?? 0;
  return {
    ...previous,
    id: String(value.id),
    merchantId,
    merchant: {
      id: merchantId,
      name: suffix ? `Merchant ${suffix}` : 'Merchant',
      initials: 'M',
      color: '#64748b',
    },
    lastMessage: value.lastMessage || '',
    lastMessageAt: value.lastMessageAt || null,
    unreadCount: Number(customerUnreadCount) || 0,
    updatedAt: value.updatedAt,
    createdAt: value.createdAt,
    messages: value.messages || previous?.messages || [],
  };
}

function mapMessage(message) {
  return {
    ...message,
    sender: message.senderType,
    status: message.readAt ? 'read' : 'sent',
  };
}

function mergeMessages(existing, incoming) {
  const byId = new Map((existing || []).map((message) => [message.id, message]));
  for (const message of incoming || []) byId.set(message.id, mapMessage(message));
  return [...byId.values()].sort((first, second) => (
    new Date(first.createdAt) - new Date(second.createdAt) || first.id.localeCompare(second.id)
  ));
}

function mergeConversationPage(current, incoming) {
  const byId = new Map(current.map((conversation) => [conversation.id, conversation]));
  for (const value of incoming) {
    const previous = byId.get(String(value.id));
    byId.set(String(value.id), mapConversation(value, previous));
  }
  return [...byId.values()].sort((first, second) => (
    new Date(second.updatedAt) - new Date(first.updatedAt) || second.id.localeCompare(first.id)
  ));
}

export default function MessagesPage() {
  const { conversationId } = useParams();
  const navigate = useNavigate();
  const [conversations, setConversations] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [loadingMoreConversations, setLoadingMoreConversations] = useState(false);
  const [historyLoading, setHistoryLoading] = useState(false);
  const [loadingOlderMessages, setLoadingOlderMessages] = useState(false);
  const [sending, setSending] = useState(false);
  const [inboxError, setInboxError] = useState('');
  const [historyError, setHistoryError] = useState('');
  const [readError, setReadError] = useState('');
  const [sendError, setSendError] = useState('');
  const [unreadCount, setUnreadCount] = useState(0);
  const [query, setQuery] = useState('');
  const [filter, setFilter] = useState('all');
  const [draft, setDraft] = useState('');
  const [conversationCursor, setConversationCursor] = useState(null);
  const [hasMoreConversations, setHasMoreConversations] = useState(false);
  const [messageCursor, setMessageCursor] = useState(null);
  const [hasMoreMessages, setHasMoreMessages] = useState(false);

  const bottomRef = useRef(null);
  const activeSelection = useRef(0);
  const pendingSendIds = useRef(new Map());
  const retryInbox = useRef(false);

  const selected = conversations.find((conversation) => conversation.id === conversationId) || null;

  const loadInbox = useCallback(async ({ initial = false } = {}) => {
    if (initial) setLoading(true);
    else setRefreshing(true);
    setInboxError('');

    try {
      const [pageResult, unreadResult] = await Promise.allSettled([
        customerMessagingService.getConversations({ limit: PAGE_SIZE }),
        customerMessagingService.getUnreadCount(),
      ]);

      if (pageResult.status === 'rejected') throw pageResult.reason;
      const page = pageResult.value;
      setConversations((current) => mergeConversationPage(current, page.conversations || []));
      setConversationCursor(page.nextCursor || null);
      setHasMoreConversations(Boolean(page.hasMore));

      if (unreadResult.status === 'fulfilled') setUnreadCount(Number(unreadResult.value) || 0);
      else setInboxError(`Unread count could not be refreshed. ${errorMessage(unreadResult.reason, 'Try again.')}`);
    } catch (error) {
      setInboxError(errorMessage(error, 'Unable to load your conversations.'));
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    loadInbox({ initial: true });
  }, [loadInbox]);

  const openConversation = useCallback(async (id) => {
    const selection = ++activeSelection.current;
    setHistoryLoading(false);
    setHistoryError('');
    setReadError('');
    setSendError('');
    setLoadingOlderMessages(false);
    setMessageCursor(null);
    setHasMoreMessages(false);
    if (!isConversationId(id)) {
      setHistoryError('This conversation link is invalid or unavailable. Return to your inbox and select a conversation.');
      return;
    }

    setHistoryLoading(true);

    let markedRead = false;
    try {
      await customerMessagingService.markConversationAsRead(id);
      markedRead = true;
    } catch (error) {
      if (selection === activeSelection.current) {
        setReadError(errorMessage(error, 'Messages could not be marked as read.'));
      }
    }

    try {
      const [conversation, page] = await Promise.all([
        customerMessagingService.getConversation(id),
        customerMessagingService.getMessages(id, { limit: PAGE_SIZE }),
      ]);
      if (selection !== activeSelection.current) return;

      setConversations((current) => {
        const previous = current.find((item) => item.id === id);
        const mapped = mapConversation(conversation, previous);
        mapped.messages = mergeMessages([], page.messages);
        if (markedRead) mapped.unreadCount = 0;
        return mergeConversationPage(current, [mapped]);
      });
      setMessageCursor(page.nextCursor || null);
      setHasMoreMessages(Boolean(page.hasMore));

      try {
        const count = await customerMessagingService.getUnreadCount();
        if (selection === activeSelection.current) setUnreadCount(Number(count) || 0);
      } catch (error) {
        if (selection === activeSelection.current) {
          setReadError((current) => current || `Unread count could not be refreshed. ${errorMessage(error, 'Try again.')}`);
        }
      }
    } catch (error) {
      if (selection === activeSelection.current) {
        setHistoryError(errorMessage(error, 'Unable to load this conversation.'));
      }
    } finally {
      if (selection === activeSelection.current) setHistoryLoading(false);
    }
  }, []);

  useEffect(() => {
    if (conversationId) {
      openConversation(conversationId);
    } else {
      activeSelection.current += 1;
      setHistoryLoading(false);
    }
    return () => { activeSelection.current += 1; };
  }, [conversationId, openConversation]);

  useEffect(() => {
    bottomRef.current?.scrollIntoView?.({ behavior: 'smooth', block: 'nearest' });
  }, [selected?.messages.length]);

  const loadMoreConversations = async () => {
    if (!hasMoreConversations || !conversationCursor || loadingMoreConversations) return;
    setLoadingMoreConversations(true);
    setInboxError('');
    try {
      const page = await customerMessagingService.getConversations({ limit: PAGE_SIZE, before: conversationCursor });
      setConversations((current) => mergeConversationPage(current, page.conversations || []));
      setConversationCursor(page.nextCursor || null);
      setHasMoreConversations(Boolean(page.hasMore));
    } catch (error) {
      setInboxError(errorMessage(error, 'Unable to load more conversations.'));
    } finally {
      setLoadingMoreConversations(false);
    }
  };

  const loadOlderMessages = async () => {
    if (!conversationId || !isConversationId(conversationId) || !hasMoreMessages || !messageCursor || loadingOlderMessages) return;
    const selection = activeSelection.current;
    setLoadingOlderMessages(true);
    setHistoryError('');
    try {
      const page = await customerMessagingService.getMessages(conversationId, {
        limit: PAGE_SIZE,
        before: messageCursor,
      });
      if (selection !== activeSelection.current) return;
      setConversations((current) => current.map((conversation) => (
        conversation.id === conversationId
          ? { ...conversation, messages: mergeMessages(conversation.messages, page.messages) }
          : conversation
      )));
      setMessageCursor(page.nextCursor || null);
      setHasMoreMessages(Boolean(page.hasMore));
    } catch (error) {
      if (selection === activeSelection.current) {
        setHistoryError(errorMessage(error, 'Unable to load older messages.'));
      }
    } finally {
      if (selection === activeSelection.current) setLoadingOlderMessages(false);
    }
  };

  const sendMessage = async (event) => {
    event.preventDefault();
    const text = draft.trim();
    if (!text || !conversationId || !isConversationId(conversationId) || !selected || sending) return;

    const pendingKey = `${conversationId}\u0000${text}`;
    let clientMessageId = pendingSendIds.current.get(pendingKey);
    if (!clientMessageId) {
      clientMessageId = createClientMessageId();
      pendingSendIds.current.set(pendingKey, clientMessageId);
    }

    setSending(true);
    setSendError('');
    try {
      const result = await customerMessagingService.sendMessage(conversationId, text, clientMessageId);
      pendingSendIds.current.delete(pendingKey);
      const message = mapMessage(result.message);
      setConversations((current) => current.map((conversation) => (
        conversation.id === conversationId
          ? {
              ...conversation,
              lastMessage: message.text,
              lastMessageAt: message.createdAt,
              updatedAt: message.createdAt,
              messages: mergeMessages(conversation.messages, [message]),
            }
          : conversation
      )).sort((first, second) => new Date(second.updatedAt) - new Date(first.updatedAt)));
      setDraft('');
    } catch (error) {
      setSendError(errorMessage(error, 'Unable to send your message. Retry to try again safely.'));
    } finally {
      setSending(false);
    }
  };

  const filtered = useMemo(() => conversations
    .filter((conversation) => conversation.merchant.name.toLowerCase().includes(query.trim().toLowerCase()))
    .filter((conversation) => filter !== 'unread' || conversation.unreadCount > 0),
  [conversations, filter, query]);

  const selectConversation = (id) => {
    if (id === conversationId) openConversation(id);
    else navigate(`/messages/${encodeURIComponent(id)}`);
  };

  const backToInbox = () => navigate('/messages');

  return (
    <main className="mx-auto w-full max-w-6xl px-3 py-5 sm:px-5 sm:py-8">
      <div className="mb-4 flex flex-wrap items-end justify-between gap-2">
        <div><p className="mb-1 text-xs font-bold uppercase tracking-wider text-orange-700">Customer space</p><h1 className="text-2xl font-bold text-gray-900">Messages</h1></div>
        <span className="rounded-full bg-amber-50 px-3 py-1 text-xs font-medium text-amber-800" aria-live="polite">
          {unreadCount} unread {unreadCount === 1 ? 'message' : 'messages'}
        </span>
      </div>
      <section className="messages-shell" aria-label="Customer message inbox">
        <aside className={`messages-inbox ${selected || conversationId ? 'messages-inbox-hidden-mobile' : ''}`} aria-label="Conversation list">
          <div className="messages-inbox-title">
            <h2>Inbox</h2>
            <div className="messages-inbox-actions">
              <span aria-label={`${conversations.length} conversations`}>{conversations.length}</span>
              <button type="button" onClick={() => loadInbox()} disabled={refreshing} aria-label="Refresh conversations">
                {refreshing ? 'Refreshing…' : 'Refresh'}
              </button>
            </div>
          </div>
          <label className="sr-only" htmlFor="message-search">Search conversations</label>
          <input id="message-search" className="messages-search" type="search" placeholder="Search merchants" value={query} onChange={(event) => setQuery(event.target.value)} />
          <div className="messages-filters" aria-label="Filter conversations">
            <button type="button" className={filter === 'all' ? 'selected' : ''} onClick={() => setFilter('all')}>All</button>
            <button type="button" className={filter === 'unread' ? 'selected' : ''} onClick={() => setFilter('unread')}>Unread</button>
          </div>
          {inboxError && <div className="messages-empty" role="alert"><p>{inboxError}</p><button className="messages-retry" type="button" onClick={() => loadInbox({ initial: loading })}>Try again</button></div>}
          {loading ? <p className="messages-empty" role="status">Loading your conversations…</p> : filtered.length === 0 ? (
            <p className="messages-empty">{filter === 'unread' ? 'No unread conversations.' : 'No conversations yet.'}</p>
          ) : (
            <ul className="conversation-list">
              {filtered.map((conversation) => (
                <li key={conversation.id}>
                  <button type="button" className={`conversation-item ${conversationId === conversation.id ? 'active' : ''}`} onClick={() => selectConversation(conversation.id)}>
                    <span className="merchant-avatar" style={{ backgroundColor: conversation.merchant.color }} aria-hidden="true">{conversation.merchant.initials}</span>
                    <span className="conversation-copy"><strong>{conversation.merchant.name}</strong><span>{conversation.lastMessage || 'No messages yet'}</span></span>
                    <span className="conversation-meta"><time>{formatTime(conversation.lastMessageAt || conversation.updatedAt)}</time>{conversation.unreadCount > 0 && <b aria-label={`${conversation.unreadCount} unread messages`}>{conversation.unreadCount}</b>}</span>
                  </button>
                </li>
              ))}
            </ul>
          )}
          {hasMoreConversations && <button className="messages-load-more" type="button" onClick={loadMoreConversations} disabled={loadingMoreConversations}>{loadingMoreConversations ? 'Loading…' : 'Load more conversations'}</button>}
        </aside>

        <section className={`messages-chat ${selected || conversationId ? 'messages-chat-active-mobile' : ''}`} aria-label="Conversation">
          {!conversationId ? <div className="messages-welcome"><span aria-hidden="true">✉</span><h2>Your conversations</h2><p>Select a conversation to view its message history.</p></div> : historyLoading ? <p className="messages-empty" role="status">Loading conversation…</p> : historyError && !selected ? (
            <div className="messages-empty" role="alert"><p>{historyError}</p><button className="messages-retry" type="button" onClick={() => openConversation(conversationId)}>Try again</button><button className="messages-retry" type="button" onClick={backToInbox}>Back to inbox</button></div>
          ) : selected ? <>
            <header className="chat-header"><button className="chat-back" type="button" onClick={backToInbox} aria-label="Back to inbox">‹</button><span className="merchant-avatar" style={{ backgroundColor: selected.merchant.color }} aria-hidden="true">{selected.merchant.initials}</span><div><h2>{selected.merchant.name}</h2><p>Merchant conversation</p></div></header>
            <div className="chat-messages" aria-live="polite">
              {historyError && <p className="messages-inline-error" role="alert">{historyError}</p>}
              {readError && <p className="messages-inline-error" role="status">{readError}</p>}
              {hasMoreMessages && <button className="messages-load-more" type="button" onClick={loadOlderMessages} disabled={loadingOlderMessages}>{loadingOlderMessages ? 'Loading…' : 'Load older messages'}</button>}
              {selected.messages.length === 0 && <p className="messages-empty">No messages in this conversation yet.</p>}
              {selected.messages.map((message) => <div key={message.id} className={`chat-message-row ${message.sender === 'customer' ? 'outgoing' : ''}`}>
                <div className="chat-bubble"><p>{message.text}</p><span>{formatTime(message.createdAt)}{message.sender === 'customer' && <span className="read-status"> · {message.readAt ? 'Read' : 'Sent'}</span>}</span></div>
              </div>)}
              <div ref={bottomRef} />
            </div>
            {sendError && <p className="messages-inline-error" role="alert">{sendError}</p>}
            <form className="chat-composer" onSubmit={sendMessage}><label className="sr-only" htmlFor="message-draft">Write a message</label><input id="message-draft" value={draft} onChange={(event) => setDraft(event.target.value)} placeholder="Write a message…" maxLength={2000} /><button type="submit" disabled={!draft.trim() || sending}>{sending ? 'Sending…' : 'Send'}</button></form>
          </> : <div className="messages-empty" role="status">Loading conversation…</div>}
        </section>
      </section>
    </main>
  );
}
