import { useState, useEffect, useRef, useCallback } from 'react';
import { useSocket } from '../context/SocketContext';

const EMOJIS = ['👍','❤️','😂','🔥','😮','😢'];

export default function ChatArea({ channelId, channelName, currentUser }) {
  const { socket } = useSocket();
  const [messages, setMessages] = useState([]);
  const [text, setText] = useState('');
  const [typingUsers, setTypingUsers] = useState([]);
  const bottomRef = useRef(null);
  const typingTimeoutRef = useRef(null);

  useEffect(() => {
    if (!socket) return;

    const onHistory = ({ channelId: cid, messages }) => {
      if (cid === channelId) setMessages(messages);
    };
    const onNew = (msg) => {
      if (msg.channel === channelId) setMessages(prev => [...prev, msg]);
    };
    const onUpdated = (msg) => {
      if (msg.channel === channelId) setMessages(prev => prev.map(m => m._id === msg._id ? msg : m));
    };
    const onTyping = ({ userId, username }) => {
      if (userId !== currentUser._id) setTypingUsers(prev => prev.includes(username) ? prev : [...prev, username]);
    };
    const onStopTyping = ({ userId }) => {
      setTypingUsers(prev => prev.filter(u => u !== userId));
    };

    socket.on('channel_history', onHistory);
    socket.on('new_message', onNew);
    socket.on('message_updated', onUpdated);
    socket.on('user_typing', onTyping);
    socket.on('user_stopped_typing', onStopTyping);

    return () => {
      socket.off('channel_history', onHistory);
      socket.off('new_message', onNew);
      socket.off('message_updated', onUpdated);
      socket.off('user_typing', onTyping);
      socket.off('user_stopped_typing', onStopTyping);
    };
  }, [socket, channelId, currentUser._id]);

  // Reset messages when channel changes
  useEffect(() => { setMessages([]); setTypingUsers([]); }, [channelId]);

  useEffect(() => { bottomRef.current?.scrollIntoView({ behavior: 'smooth' }); }, [messages]);

  const sendMessage = () => {
    if (!text.trim() || !socket) return;
    socket.emit('send_message', { channelId, text: text.trim() });
    setText('');
    socket.emit('typing_stop', { channelId });
  };

  const onInput = (e) => {
    setText(e.target.value);
    if (!socket) return;
    socket.emit('typing_start', { channelId });
    clearTimeout(typingTimeoutRef.current);
    typingTimeoutRef.current = setTimeout(() => socket.emit('typing_stop', { channelId }), 2000);
  };

  const addReaction = (messageId, emoji) => {
    if (socket) socket.emit('add_reaction', { messageId, emoji });
  };

  const escHtml = (t) => t.replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;');

  return (
    <div className="main-area">
      <div className="messages-area">
        {messages.map((msg, i) => {
          const isOwn = msg.sender?._id === currentUser._id;
          const time = new Date(msg.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
          return (
            <div key={msg._id} className={`msg-group ${isOwn ? 'own' : ''}`}>
              <div className="msg-avatar" style={{ background: msg.sender?.avatarColor }}>
                {msg.sender?.initials}
              </div>
              <div className="msg-body">
                <div className="msg-header">
                  <span className="msg-username" style={{ color: isOwn ? 'var(--c-accent-hover)' : 'var(--c-text-0)' }}>{msg.sender?.username}</span>
                  <span className="msg-time">{time}</span>
                </div>
                <div className="msg-text">{msg.text}</div>
                {msg.reactions?.length > 0 && (
                  <div className="reactions">
                    {msg.reactions.map(r => (
                      <span
                        key={r.emoji}
                        className={`reaction-pill ${r.users.includes(currentUser._id) ? 'mine' : ''}`}
                        onClick={() => addReaction(msg._id, r.emoji)}
                      >
                        {r.emoji} {r.users.length}
                      </span>
                    ))}
                  </div>
                )}
              </div>
              <div className="reaction-toolbar">
                {EMOJIS.map(e => (
                  <button key={e} className="reaction-btn" onClick={() => addReaction(msg._id, e)}>{e}</button>
                ))}
              </div>
            </div>
          );
        })}
        <div ref={bottomRef} />
      </div>
      <div className="typing-indicator">
        {typingUsers.length > 0 && `${typingUsers.join(', ')} ${typingUsers.length === 1 ? 'is' : 'are'} typing...`}
      </div>
      <div className="input-area">
        <div className="input-box">
          <input
            value={text}
            onChange={onInput}
            onKeyDown={e => e.key === 'Enter' && !e.shiftKey && (e.preventDefault(), sendMessage())}
            placeholder={`Message #${channelName || 'channel'}`}
          />
          <button className="send-btn" onClick={sendMessage}>Send</button>
        </div>
      </div>
    </div>
  );
}
