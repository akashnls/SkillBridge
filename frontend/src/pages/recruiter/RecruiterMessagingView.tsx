import React, { useState, useEffect, useRef } from 'react';
import {
  Send,
  Search,
  MessageSquare,
  AlertCircle
} from 'lucide-react';
import { recruiterAPI } from '../../services/api';
import { useRouter } from '../../context/RouterContext';
import { useAuth } from '../../context/AuthContext';
import { PageHeader } from '../../components/PageHeader';

const getParticipantName = (conv: any): string =>
  conv?.other?.name || conv?.participant_name || 'Candidate';

const getParticipantId = (conv: any): string | undefined =>
  conv?.other?.id || conv?.participant_id || conv?.candidate_id;

const getParticipantAvatar = (conv: any): string | undefined =>
  conv?.other?.avatar_url;

const getLastMessageText = (conv: any): string => {
  if (!conv?.last_message) return '';
  if (typeof conv.last_message === 'string') return conv.last_message;
  if (typeof conv.last_message === 'object' && conv.last_message.body) {
    return String(conv.last_message.body);
  }
  return '';
};

const getLastMessageTime = (conv: any): string | undefined => {
  if (typeof conv?.last_message === 'object' && conv.last_message?.created_at) {
    return conv.last_message.created_at;
  }
  return conv?.last_message_at || conv?.updated_at || conv?.created_at;
};

const getMessageText = (m: any): string => {
  if (typeof m?.body === 'string') return m.body;
  if (typeof m?.content === 'string') return m.content;
  return '';
};

const formatDateShort = (value?: string): string => {
  if (!value) return '';
  const d = new Date(value);
  if (Number.isNaN(d.getTime())) return '';
  return d.toLocaleDateString([], { month: 'short', day: 'numeric' });
};

const formatTimeShort = (value?: string): string => {
  if (!value) return '';
  const d = new Date(value);
  if (Number.isNaN(d.getTime())) return '';
  return d.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
};

export const RecruiterMessagingView: React.FC = () => {
  const { params, queryParams } = useRouter();
  const { user } = useAuth();
  const queryCandidateId = params?.candidateId || queryParams?.candidateId || queryParams?.candidate;

  const [conversations, setConversations] = useState<any[]>([]);
  const [activeConversation, setActiveConversation] = useState<any | null>(null);
  const [messages, setMessages] = useState<any[]>([]);
  const [inputText, setInputText] = useState('');
  const [searchQuery, setSearchQuery] = useState('');
  const [loading, setLoading] = useState(true);
  const [sending, setSending] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    loadConversations();
  }, [queryCandidateId]);

  const loadConversations = async () => {
    try {
      setLoading(true);
      setError(null);
      const res = await recruiterAPI.getConversations();
      const list = Array.isArray(res.data?.conversations) ? res.data.conversations : [];
      setConversations(list);

      if (queryCandidateId) {
        const found = list.find(
          (c: any) => String(getParticipantId(c)) === String(queryCandidateId)
        );
        if (found) {
          selectConversation(found);
        } else {
          const fallback = {
            id: 'new',
            participant_id: String(queryCandidateId),
            other: {
              id: String(queryCandidateId),
              name: `Candidate #${queryCandidateId}`,
              role: 'job_seeker'
            },
            last_message: null
          };
          setActiveConversation(fallback);
          setMessages([]);
        }
      } else if (list.length > 0) {
        selectConversation(list[0]);
      } else {
        setActiveConversation(null);
        setMessages([]);
      }
    } catch (err: any) {
      console.error('Failed to load conversations:', err);
      setError(err.response?.data?.message || 'Failed to load conversations. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const selectConversation = async (conv: any) => {
    setActiveConversation(conv);
    setError(null);
    if (!conv || conv.id === 'new') {
      setMessages([]);
      return;
    }
    try {
      const res = await recruiterAPI.getMessages(conv.id);
      const msgs = Array.isArray(res.data?.messages) ? res.data.messages : [];
      setMessages(msgs);
      scrollToBottom();
    } catch (err: any) {
      console.error('Failed to load conversation messages:', err);
      setError(err.response?.data?.message || 'Failed to load messages for this conversation.');
    }
  };

  const scrollToBottom = () => {
    setTimeout(() => {
      messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    }, 100);
  };

  const handleSendMessage = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!inputText.trim() || !activeConversation) return;

    const textToSend = inputText.trim();
    const recipientId = getParticipantId(activeConversation);
    setInputText('');
    setSending(true);
    setError(null);

    try {
      const res = await recruiterAPI.sendMessage({
        conversation_id: activeConversation.id !== 'new' ? activeConversation.id : undefined,
        recipient_id: recipientId,
        body: textToSend
      });

      const serverMsg = res.data?.message;
      const resolvedConvoId = res.data?.conversation_id || activeConversation.id;
      const newMsg = serverMsg || {
        id: res.data?.message_id || String(Date.now()),
        conversation_id: resolvedConvoId,
        sender_id: user?.id || 'me',
        body: textToSend,
        created_at: new Date().toISOString()
      };

      setMessages(prev => [...prev, newMsg]);
      if (activeConversation.id === 'new' && resolvedConvoId !== 'new') {
        setActiveConversation((prev: any) => (prev ? { ...prev, id: resolvedConvoId } : prev));
      }
      scrollToBottom();

      // Refresh conversations list
      const convRes = await recruiterAPI.getConversations();
      const updatedList = Array.isArray(convRes.data?.conversations) ? convRes.data.conversations : [];
      setConversations(updatedList);
    } catch (err: any) {
      setInputText(textToSend);
      setError(err.response?.data?.message || 'Failed to send message');
    } finally {
      setSending(false);
    }
  };

  const filteredConversations = conversations.filter(conv => {
    if (!searchQuery.trim()) return true;
    const q = searchQuery.toLowerCase();
    const name = getParticipantName(conv).toLowerCase();
    const preview = getLastMessageText(conv).toLowerCase();
    return name.includes(q) || preview.includes(q);
  });

  const activeName = activeConversation ? getParticipantName(activeConversation) : '';
  const activeAvatar = activeConversation ? getParticipantAvatar(activeConversation) : undefined;

  return (
    <div className="space-y-6">
      <PageHeader
        badge={
          <>
            <MessageSquare className="w-3.5 h-3.5" />
            <span>Direct Messaging</span>
          </>
        }
        title="Direct Candidate Messaging"
        subtitle="Coordinate interviews, answer candidate questions, and discuss compensation offers."
      />

      {error && (
        <div className="p-3.5 rounded-xl bg-rose-500/14 border border-rose-300/35 text-xs text-rose-100 flex items-center gap-2.5">
          <AlertCircle className="w-4 h-4 shrink-0 text-rose-300" />
          <span>{error}</span>
        </div>
      )}

      <div className="bg-[#1B1736]/90 rounded-2xl border border-[#C9C7FF]/16 shadow-[0_18px_42px_rgba(6,4,18,0.4)] overflow-hidden flex flex-col md:flex-row min-h-[580px] max-h-[750px] backdrop-blur-xl">
        {/* Left: Conversations Sidebar */}
        <div className="w-full md:w-80 border-b md:border-b-0 md:border-r border-[#C9C7FF]/14 flex flex-col bg-[#141129]/80">
          <div className="p-4 border-b border-[#C9C7FF]/12">
            <div className="relative">
              <Search className="w-4 h-4 text-[#A9A6CE] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="text"
                value={searchQuery}
                onChange={e => setSearchQuery(e.target.value)}
                placeholder="Search candidates..."
                className="w-full pl-9 pr-3 py-2 rounded-xl text-xs text-white"
              />
            </div>
          </div>

          <div className="flex-1 overflow-y-auto divide-y divide-[#C9C7FF]/10">
            {loading ? (
              <div className="p-8 text-center text-xs text-[#A9A6CE] flex flex-col items-center gap-2">
                <div className="h-5 w-5 rounded-full border-2 border-[#A7A5F0]/25 border-t-[#A7A5F0] animate-spin" />
                <span>Loading chats...</span>
              </div>
            ) : filteredConversations.length === 0 ? (
              <div className="p-8 text-center space-y-2.5">
                <div className="w-11 h-11 rounded-2xl bg-[#A7A5F0]/14 border border-[#A7A5F0]/28 flex items-center justify-center mx-auto">
                  <MessageSquare className="w-5 h-5 text-[#C9C7FF]" />
                </div>
                <p className="text-xs text-white font-semibold">
                  {conversations.length === 0 ? 'No active chats yet' : 'No matching conversations'}
                </p>
                <p className="text-[11px] text-[#A9A6CE] leading-relaxed">
                  {conversations.length === 0
                    ? 'Select a candidate from the talent pool to message them.'
                    : 'Try searching with a different name or keyword.'}
                </p>
              </div>
            ) : (
              filteredConversations.map(conv => {
                const name = getParticipantName(conv);
                const avatar = getParticipantAvatar(conv);
                const preview = getLastMessageText(conv);
                const timeLabel = formatDateShort(getLastMessageTime(conv));
                const isSelected = activeConversation?.id === conv.id;

                return (
                  <div
                    key={conv.id}
                    onClick={() => selectConversation(conv)}
                    className={`p-4 cursor-pointer transition flex items-center gap-3 ${
                      isSelected
                        ? 'bg-gradient-to-r from-[#3E3786]/65 to-[#5A51A2]/35 border-l-4 border-[#A7A5F0]'
                        : 'hover:bg-[#A7A5F0]/8 border-l-4 border-transparent'
                    }`}
                  >
                    {avatar ? (
                      <img
                        src={avatar}
                        alt={name}
                        className="w-10 h-10 rounded-full object-cover ring-1 ring-[#A7A5F0]/45 shrink-0"
                      />
                    ) : (
                      <div className="w-10 h-10 rounded-full bg-gradient-to-br from-[#5A51A2] to-[#26215E] border border-[#C9C7FF]/28 text-white font-bold flex items-center justify-center text-sm shrink-0">
                        {name[0]?.toUpperCase() || 'C'}
                      </div>
                    )}
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center justify-between gap-2">
                        <h4 className="text-xs font-bold text-white truncate">
                          {name}
                        </h4>
                        {timeLabel && (
                          <span className="text-[10px] text-[#A9A6CE] shrink-0">
                            {timeLabel}
                          </span>
                        )}
                      </div>
                      <p className="text-[11px] text-[#A9A6CE] truncate mt-0.5">
                        {preview || 'Click to open conversation'}
                      </p>
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </div>

        {/* Right: Active Chat View */}
        <div className="flex-1 flex flex-col justify-between bg-[#1B1736]/60 min-w-0">
          {activeConversation ? (
            <>
              {/* Chat Header */}
              <div className="p-4 bg-[#181433]/90 border-b border-[#C9C7FF]/12 flex items-center justify-between">
                <div className="flex items-center gap-3">
                  {activeAvatar ? (
                    <img
                      src={activeAvatar}
                      alt={activeName}
                      className="w-9 h-9 rounded-full object-cover ring-1 ring-[#A7A5F0]/55"
                    />
                  ) : (
                    <div className="w-9 h-9 rounded-full bg-gradient-to-br from-[#A7A5F0] to-[#3E3786] text-white font-bold flex items-center justify-center text-xs border border-[#C9C7FF]/30">
                      {activeName[0]?.toUpperCase() || 'C'}
                    </div>
                  )}
                  <div>
                    <h3 className="text-sm font-bold text-white">
                      {activeName}
                    </h3>
                    <span className="text-[11px] text-emerald-300 flex items-center gap-1.5 font-medium">
                      <span className="w-1.5 h-1.5 rounded-full bg-emerald-400"></span>
                      Verified Job Seeker
                    </span>
                  </div>
                </div>
              </div>

              {/* Chat Messages */}
              <div className="flex-1 p-6 overflow-y-auto space-y-4">
                {messages.length === 0 ? (
                  <div className="h-full flex flex-col items-center justify-center text-center space-y-2.5 text-[#A9A6CE]">
                    <div className="w-12 h-12 rounded-2xl bg-[#A7A5F0]/14 border border-[#A7A5F0]/28 flex items-center justify-center">
                      <MessageSquare className="w-6 h-6 text-[#C9C7FF]" />
                    </div>
                    <p className="text-xs font-semibold text-white">Say hello to {activeName}!</p>
                    <p className="text-[11px] max-w-xs text-[#A9A6CE]">
                      Ask questions about their availability, portfolio, or schedule a technical call.
                    </p>
                  </div>
                ) : (
                  messages.map((m, idx) => {
                    const isMe =
                      m.sender_id === 'me' ||
                      (Boolean(user?.id) && String(m.sender_id) === String(user?.id)) ||
                      m.sender_role === 'employer' ||
                      m.sender_role === 'recruiter';
                    return (
                      <div
                        key={m.id || idx}
                        className={`flex flex-col ${isMe ? 'items-end' : 'items-start'}`}
                      >
                        <div
                          className={`max-w-md px-4 py-2.5 rounded-2xl text-xs leading-relaxed break-words ${
                            isMe
                              ? 'bg-gradient-to-br from-[#5A51A2] to-[#3E3786] text-white rounded-br-sm border border-[#C9C7FF]/25 shadow-md'
                              : 'bg-[#141129] text-[#EAE8FF] rounded-bl-sm border border-[#C9C7FF]/16 shadow-sm'
                          }`}
                        >
                          {getMessageText(m)}
                        </div>
                        <span className="text-[10px] text-[#8885B3] mt-1 px-1">
                          {formatTimeShort(m.created_at)}
                        </span>
                      </div>
                    );
                  })
                )}
                <div ref={messagesEndRef} />
              </div>

              {/* Message Input Box */}
              <form
                onSubmit={handleSendMessage}
                className="p-4 bg-[#141129]/85 border-t border-[#C9C7FF]/12 flex items-center gap-3"
              >
                <input
                  type="text"
                  value={inputText}
                  onChange={e => setInputText(e.target.value)}
                  placeholder={`Message ${activeName}...`}
                  className="flex-1 px-4 py-2.5 rounded-xl text-xs text-white"
                />
                <button
                  type="submit"
                  disabled={sending || !inputText.trim()}
                  className="sb-btn-primary px-5 py-2.5 min-h-[40px] text-xs font-bold flex items-center gap-1.5 shrink-0"
                >
                  <Send className="w-3.5 h-3.5 text-[#C9C7FF]" />
                  <span>{sending ? 'Sending...' : 'Send'}</span>
                </button>
              </form>
            </>
          ) : (
            <div className="flex-1 flex flex-col items-center justify-center text-center p-8 text-[#A9A6CE] space-y-2.5">
              <div className="w-12 h-12 rounded-2xl bg-[#A7A5F0]/14 border border-[#A7A5F0]/28 flex items-center justify-center">
                <MessageSquare className="w-6 h-6 text-[#C9C7FF]" />
              </div>
              <p className="text-sm font-bold text-white">Select a conversation</p>
              <p className="text-xs max-w-sm text-[#A9A6CE]">
                Choose a candidate from the left sidebar to start messaging.
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
export default RecruiterMessagingView;
