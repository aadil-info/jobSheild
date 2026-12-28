import { Bot, User } from 'lucide-react';

function formatTime(iso) {
  if (!iso) return '';
  return new Date(iso).toLocaleTimeString(undefined, {
    hour: '2-digit',
    minute: '2-digit',
  });
}

// Safely render simple plain-text paragraphs and bullet lines without dangerouslySetInnerHTML.
function MessageText({ content }) {
  const lines = String(content || '').split('\n');

  return (
    <div className="space-y-1.5 text-sm leading-relaxed">
      {lines.map((rawLine, index) => {
        const line = rawLine.trim();
        if (!line) {
          return <div key={index} className="h-1.5" />;
        }

        const isBullet = /^[-*•]\s+/.test(line);
        const displayText = isBullet ? line.replace(/^[-*•]\s+/, '') : line;

        if (isBullet) {
          return (
            <div key={index} className="flex items-start gap-2 pl-1">
              <span className="mt-2 h-1 w-1 shrink-0 rounded-full bg-current opacity-70" />
              <span className="whitespace-pre-wrap break-words">{displayText}</span>
            </div>
          );
        }

        return (
          <p key={index} className="whitespace-pre-wrap break-words">
            {displayText}
          </p>
        );
      })}
    </div>
  );
}

export default function ChatMessageBubble({ message }) {
  const isUser = message.role === 'user';

  return (
    <div className={`flex items-start gap-3 ${isUser ? 'flex-row-reverse' : 'flex-row'}`}>
      <span
        className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-md border ${
          isUser
            ? 'border-[#000000] bg-[#000000] text-[#FFFFFF]'
            : 'border-[#E5E5E5] bg-[#FFFFFF] text-[#000000]'
        }`}
        aria-hidden="true"
      >
        {isUser ? <User className="h-4 w-4" strokeWidth={1.75} /> : <Bot className="h-4 w-4" strokeWidth={1.75} />}
      </span>

      <div className={`max-w-[85%] sm:max-w-[78%] ${isUser ? 'items-end' : 'items-start'} flex flex-col`}>
        <div
          className={`rounded-xl px-4 py-3 ${
            isUser
              ? 'bg-[#000000] text-[#FFFFFF]'
              : 'border border-[#E5E5E5] bg-[#F5F5F5] text-[#000000]'
          }`}
        >
          <MessageText content={message.content} />
        </div>
        {message.timestamp && (
          <span className="mt-1 px-1 font-mono text-[10px] text-neutral-500">
            {isUser ? 'You' : 'JobShield AI'} · {formatTime(message.timestamp)}
          </span>
        )}
      </div>
    </div>
  );
}
