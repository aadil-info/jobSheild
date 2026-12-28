import {
  AlertCircle,
  Loader2,
  MessageSquare,
  Plus,
  Send,
  Sparkles,
  Trash2,
} from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import ChatMessageBubble from '../components/features/career/ChatMessageBubble.jsx';
import ClearConversationModal from '../components/features/career/ClearConversationModal.jsx';
import Button from '../components/ui/Button.jsx';
import { getApiErrorMessage } from '../services/apiClient.js';
import {
  deleteConversationRequest,
  getConversationByIdRequest,
  getConversationsRequest,
  sendCareerMessageRequest,
} from '../services/careerService.js';

const MAX_MESSAGE_LENGTH = 2000;

const SUGGESTED_PROMPTS = [
  'Create a learning roadmap for my target job.',
  'What skills should I learn to become a Java Full Stack Developer?',
  'Help me prepare for a technical interview.',
  'Analyze my career growth opportunities.',
  'How can I improve my resume?',
];

function formatDate(iso) {
  if (!iso) return '';
  return new Date(iso).toLocaleDateString(undefined, {
    month: 'short',
    day: 'numeric',
  });
}

export default function CareerAssistantPage() {
  const [conversations, setConversations] = useState([]);
  const [activeConversation, setActiveConversation] = useState(null);
  const [inputValue, setInputValue] = useState('');
  const [includeContext, setIncludeContext] = useState(true);
  const [isLoadingList, setIsLoadingList] = useState(true);
  const [isLoadingThread, setIsLoadingThread] = useState(false);
  const [isSending, setIsSending] = useState(false);
  const [listError, setListError] = useState('');
  const [chatError, setChatError] = useState('');
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [isDeleting, setIsDeleting] = useState(false);

  const messagesEndRef = useRef(null);
  const textareaRef = useRef(null);

  useEffect(() => {
    let active = true;

    async function loadConversations() {
      try {
        const result = await getConversationsRequest({ limit: 30 });
        if (active) {
          setConversations(result?.data?.conversations || []);
        }
      } catch (error) {
        if (active) {
          setListError(getApiErrorMessage(error, 'Unable to load conversation history.'));
        }
      } finally {
        if (active) {
          setIsLoadingList(false);
        }
      }
    }

    loadConversations();
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [activeConversation?.messages?.length, isSending]);

  function startNewConversation() {
    setActiveConversation(null);
    setChatError('');
    setInputValue('');
    textareaRef.current?.focus();
  }

  async function selectConversation(id) {
    setIsLoadingThread(true);
    setChatError('');
    try {
      const result = await getConversationByIdRequest(id);
      if (result?.data?.conversation) {
        setActiveConversation(result.data.conversation);
      }
    } catch (error) {
      setChatError(getApiErrorMessage(error, 'Unable to open this conversation.'));
    } finally {
      setIsLoadingThread(false);
    }
  }

  async function handleSendMessage(rawMessage) {
    const trimmed = String(rawMessage ?? inputValue).trim();
    setChatError('');

    if (!trimmed) {
      setChatError('Please enter a question before sending.');
      return;
    }

    if (trimmed.length > MAX_MESSAGE_LENGTH) {
      setChatError(`Message must be at most ${MAX_MESSAGE_LENGTH} characters.`);
      return;
    }

    setIsSending(true);
    const previousConversation = activeConversation;
    const optimisticMessage = {
      role: 'user',
      content: trimmed,
      timestamp: new Date().toISOString(),
    };

    setActiveConversation((prev) =>
      prev
        ? { ...prev, messages: [...prev.messages, optimisticMessage] }
        : { id: '', title: trimmed.slice(0, 60), messages: [optimisticMessage] },
    );
    setInputValue('');

    try {
      const result = await sendCareerMessageRequest({
        message: trimmed,
        conversationId: previousConversation?.id || '',
        includeContext,
      });

      const savedConversation = result?.data?.conversation;
      if (savedConversation) {
        setActiveConversation(savedConversation);
        setConversations((prev) => {
          const summary = {
            id: savedConversation.id,
            title: savedConversation.title,
            messageCount: savedConversation.messages.length,
            createdAt: savedConversation.createdAt,
            updatedAt: savedConversation.updatedAt,
          };
          return [summary, ...prev.filter((item) => item.id !== summary.id)];
        });
      }
    } catch (error) {
      // Restore previous conversation state if sending fails.
      setActiveConversation(previousConversation);
      setInputValue(trimmed);
      setChatError(getApiErrorMessage(error, 'Unable to get a response right now.'));
    } finally {
      setIsSending(false);
    }
  }

  async function handleConfirmDelete() {
    if (!deleteTarget) return;
    setIsDeleting(true);
    try {
      await deleteConversationRequest(deleteTarget.id);
      setConversations((prev) => prev.filter((item) => item.id !== deleteTarget.id));
      if (activeConversation?.id === deleteTarget.id) {
        setActiveConversation(null);
      }
      setDeleteTarget(null);
    } catch (error) {
      setChatError(getApiErrorMessage(error, 'Failed to delete conversation.'));
      setDeleteTarget(null);
    } finally {
      setIsDeleting(false);
    }
  }

  function handleKeyDown(event) {
    if (event.key === 'Enter' && !event.shiftKey) {
      event.preventDefault();
      if (!isSending) {
        handleSendMessage();
      }
    }
  }

  const messages = activeConversation?.messages || [];

  return (
    <div className="space-y-6">
      <section className="flex flex-col justify-between gap-3 sm:flex-row sm:items-end">
        <div>
          <h2 className="text-2xl font-semibold tracking-tight text-[#000000]">
            AI Career Assistant
          </h2>
          <p className="mt-1 text-sm text-neutral-600">
            Ask for learning roadmaps, skill-gap guidance, interview preparation, and resume tips.
          </p>
        </div>

        <Button variant="primary" size="sm" onClick={startNewConversation}>
          <Plus className="h-4 w-4" />
          New Conversation
        </Button>
      </section>

      <div className="grid gap-5 lg:grid-cols-12">
        {/* Conversation History Sidebar */}
        <aside className="flex max-h-[420px] flex-col overflow-hidden rounded-xl border border-[#E5E5E5] bg-[#FFFFFF] lg:col-span-4 lg:h-[640px] lg:max-h-none">
          <div className="flex items-center justify-between border-b border-[#E5E5E5] px-4 py-3">
            <h3 className="text-xs font-semibold uppercase tracking-wider text-[#000000]">
              History
            </h3>
            <span className="font-mono text-[11px] tabular-nums text-neutral-500">
              {conversations.length}
            </span>
          </div>

          <div className="flex-1 overflow-y-auto p-2">
            {isLoadingList ? (
              <div className="flex items-center justify-center gap-2 py-8 text-xs text-neutral-500">
                <Loader2 className="h-3.5 w-3.5 animate-spin text-[#000000]" />
                <span>Loading history...</span>
              </div>
            ) : listError ? (
              <div className="m-2 rounded-md border border-[#E5E5E5] bg-[#F5F5F5] p-3 text-xs text-neutral-700">
                {listError}
              </div>
            ) : conversations.length === 0 ? (
              <div className="px-4 py-10 text-center">
                <MessageSquare className="mx-auto h-5 w-5 text-neutral-400" strokeWidth={1.75} />
                <p className="mt-2.5 text-xs font-medium text-[#000000]">No conversations yet</p>
                <p className="mt-1 text-[11px] text-neutral-500">
                  Start a chat to save your career guidance history.
                </p>
              </div>
            ) : (
              <ul className="space-y-1">
                {conversations.map((item) => {
                  const isActive = activeConversation?.id === item.id;
                  return (
                    <li
                      key={item.id}
                      className={`group flex items-center justify-between gap-2 rounded-md px-3 py-2.5 transition-colors ${
                        isActive
                          ? 'bg-[#000000] text-[#FFFFFF]'
                          : 'text-neutral-700 hover:bg-[#F5F5F5]'
                      }`}
                    >
                      <button
                        type="button"
                        onClick={() => selectConversation(item.id)}
                        className="min-w-0 flex-1 cursor-pointer text-left"
                      >
                        <p className="truncate text-xs font-medium">{item.title}</p>
                        <p
                          className={`mt-0.5 font-mono text-[10px] ${
                            isActive ? 'text-neutral-300' : 'text-neutral-500'
                          }`}
                        >
                          {item.messageCount} msgs · {formatDate(item.updatedAt)}
                        </p>
                      </button>

                      <button
                        type="button"
                        onClick={() => setDeleteTarget(item)}
                        aria-label={`Delete conversation ${item.title}`}
                        className={`inline-flex h-7 w-7 shrink-0 cursor-pointer items-center justify-center rounded transition-colors ${
                          isActive
                            ? 'text-neutral-300 hover:text-[#FFFFFF]'
                            : 'text-neutral-400 hover:text-[#000000]'
                        }`}
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </li>
                  );
                })}
              </ul>
            )}
          </div>
        </aside>

        {/* Active Chat Panel */}
        <section className="flex h-[640px] flex-col overflow-hidden rounded-xl border border-[#E5E5E5] bg-[#FFFFFF] lg:col-span-8">
          {/* Chat Header */}
          <div className="flex items-center justify-between gap-3 border-b border-[#E5E5E5] px-5 py-3">
            <div className="min-w-0">
              <p className="truncate text-sm font-semibold text-[#000000]">
                {activeConversation?.title || 'New Career Conversation'}
              </p>
              <p className="text-[11px] text-neutral-500">
                Guidance is AI-generated; no salary or employment outcomes are guaranteed.
              </p>
            </div>

            {activeConversation?.id && (
              <button
                type="button"
                onClick={() => setDeleteTarget(activeConversation)}
                className="inline-flex shrink-0 cursor-pointer items-center gap-1.5 rounded-md border border-[#E5E5E5] px-2.5 py-1.5 text-xs font-medium text-neutral-700 transition-colors hover:border-[#000000] hover:text-[#000000]"
              >
                <Trash2 className="h-3.5 w-3.5" />
                Clear
              </button>
            )}
          </div>

          {/* Messages area */}
          <div className="flex-1 overflow-y-auto px-5 py-5">
            {isLoadingThread ? (
              <div className="flex h-full items-center justify-center gap-2 text-sm text-neutral-500">
                <Loader2 className="h-4 w-4 animate-spin text-[#000000]" />
                <span>Loading conversation...</span>
              </div>
            ) : messages.length === 0 ? (
              <div className="flex h-full flex-col items-center justify-center text-center">
                <span className="flex h-11 w-11 items-center justify-center rounded-lg border border-[#E5E5E5] bg-[#F5F5F5] text-[#000000]">
                  <Sparkles className="h-5 w-5" strokeWidth={1.75} />
                </span>
                <h3 className="mt-4 text-base font-semibold text-[#000000]">
                  How can I help with your career today?
                </h3>
                <p className="mt-1.5 max-w-md text-xs leading-relaxed text-neutral-600">
                  Pick a suggested prompt below or ask your own question. Saved resume and
                  application context can be included optionally.
                </p>

                <div className="mt-6 grid w-full max-w-xl gap-2 sm:grid-cols-2">
                  {SUGGESTED_PROMPTS.map((prompt) => (
                    <button
                      key={prompt}
                      type="button"
                      disabled={isSending}
                      onClick={() => handleSendMessage(prompt)}
                      className="cursor-pointer rounded-lg border border-[#E5E5E5] bg-[#FAFAFA] px-3.5 py-2.5 text-left text-xs leading-snug text-neutral-800 transition-colors hover:border-[#000000] hover:bg-[#FFFFFF] disabled:opacity-50"
                    >
                      {prompt}
                    </button>
                  ))}
                </div>
              </div>
            ) : (
              <div className="space-y-5">
                {messages.map((message, index) => (
                  <ChatMessageBubble key={`${index}-${message.timestamp}`} message={message} />
                ))}

                {isSending && (
                  <div className="flex items-center gap-2.5 pl-11 text-xs text-neutral-500">
                    <Loader2 className="h-3.5 w-3.5 animate-spin text-[#000000]" />
                    <span>Thinking...</span>
                  </div>
                )}

                <div ref={messagesEndRef} />
              </div>
            )}
          </div>

          {/* Composer */}
          <div className="border-t border-[#E5E5E5] bg-[#FAFAFA] px-4 py-3 sm:px-5">
            {chatError && (
              <div
                role="alert"
                className="mb-3 flex items-start gap-2 rounded-md border border-[#000000] bg-[#FFFFFF] px-3 py-2 text-xs text-[#000000]"
              >
                <AlertCircle className="mt-0.5 h-3.5 w-3.5 shrink-0" />
                <span>{chatError}</span>
              </div>
            )}

            <form
              onSubmit={(e) => {
                e.preventDefault();
                handleSendMessage();
              }}
              className="space-y-2.5"
            >
              <div className="flex items-end gap-2.5">
                <textarea
                  ref={textareaRef}
                  rows={2}
                  value={inputValue}
                  onChange={(e) => setInputValue(e.target.value)}
                  onKeyDown={handleKeyDown}
                  maxLength={MAX_MESSAGE_LENGTH}
                  disabled={isSending}
                  placeholder="Ask about roadmaps, interviews, skills, or resume edits..."
                  aria-label="Career question"
                  className="flex-1 resize-none rounded-lg border border-[#E5E5E5] bg-[#FFFFFF] px-3.5 py-2.5 text-sm text-[#000000] placeholder:text-neutral-400 focus:border-[#000000] focus:outline-none disabled:opacity-50"
                />

                <Button
                  type="submit"
                  variant="primary"
                  disabled={isSending || !inputValue.trim()}
                  aria-label="Send message"
                  className="h-[46px] shrink-0 px-4"
                >
                  {isSending ? (
                    <Loader2 className="h-4 w-4 animate-spin" />
                  ) : (
                    <>
                      <Send className="h-4 w-4" />
                      <span className="hidden sm:inline">Send</span>
                    </>
                  )}
                </Button>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] text-neutral-500">
                <label className="inline-flex cursor-pointer items-center gap-2">
                  <input
                    type="checkbox"
                    checked={includeContext}
                    onChange={(e) => setIncludeContext(e.target.checked)}
                    className="h-3.5 w-3.5 accent-[#000000]"
                  />
                  <span>Use my saved resume &amp; applications as context</span>
                </label>

                <span className="font-mono tabular-nums">
                  {inputValue.length} / {MAX_MESSAGE_LENGTH}
                </span>
              </div>
            </form>
          </div>
        </section>
      </div>

      <ClearConversationModal
        isOpen={Boolean(deleteTarget)}
        title={deleteTarget?.title}
        onCancel={() => setDeleteTarget(null)}
        onConfirm={handleConfirmDelete}
        isDeleting={isDeleting}
      />
    </div>
  );
}
