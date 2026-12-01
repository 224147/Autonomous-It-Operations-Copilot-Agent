import { useState } from 'react';
import { useLocation } from 'react-router-dom';

import {
  Bot,
  Sparkles,
  ArrowRight,
  UserRound,
  Paperclip,
  Send,
} from 'lucide-react';

type ChatMessage = {
  role: 'user' | 'assistant';
  text: string;
};

type ChatNavigationState = {
  message?: string;
};

function Chat() {
  const location = useLocation();

  // Read the message passed from the Home page
  const navigationState =
    location.state as ChatNavigationState | null;

  const [text, setText] = useState(
    navigationState?.message ?? ''
  );

  const [msgs, setMsgs] = useState<ChatMessage[]>([]);

  // Send a message and receive the demo assistant response
  const send = (value: string = text) => {
    if (!value.trim()) return;

    setMsgs((previousMessages) => [
      ...previousMessages,
      { role: 'user', text: value },
      {
        role: 'assistant',
        text: 'I can help investigate this. Which application or service is affected, and when did you first notice the issue? You can also attach logs, metrics or traces.',
      },
    ]);

    setText('');
  };

  const suggestions = [
    'My application is running slowly',
    'CPU usage is unusually high',
    'A service keeps restarting',
    'I am seeing unexpected errors',
  ];

  return (
    <div className="chat">
      <div className="chathead">
        <div className="boticon">
          <Bot />
        </div>

        <div>
          <h1>Chat Assistant</h1>
          <p>
            Describe the problem and I'll guide you through the
            investigation.
          </p>
        </div>

        <span className="ready">● Ready</span>
      </div>

      <div className="chatbody">
        {msgs.length === 0 ? (
          <div className="chatwelcome">
            <div className="boticon big">
              <Sparkles />
            </div>

            <h2>What are you experiencing?</h2>

            <p>
              Tell me what isn't working. I'll ask for the details
              and evidence needed to investigate.
            </p>

            <div className="suggestions">
              {suggestions.map((suggestion) => (
                <button
                  key={suggestion}
                  onClick={() => send(suggestion)}
                >
                  {suggestion}
                  <ArrowRight />
                </button>
              ))}
            </div>
          </div>
        ) : (
          msgs.map((message, index) => (
            <div
              key={`${message.role}-${index}`}
              className={`msg ${message.role}`}
            >
              <div className="msgicon">
                {message.role === 'assistant' ? (
                  <Bot />
                ) : (
                  <UserRound />
                )}
              </div>

              <div>
                <b>
                  {message.role === 'assistant'
                    ? 'TroubleshootAI'
                    : 'You'}
                </b>

                <p>{message.text}</p>
              </div>
            </div>
          ))
        )}
      </div>

      <form
        className="composer"
        onSubmit={(event) => {
          event.preventDefault();
          send();
        }}
      >
        <textarea
          value={text}
          onChange={(event) => setText(event.target.value)}
          placeholder="Describe the issue or answer the assistant's question..."
        />

        <div>
          <span>
            <Paperclip /> Attach evidence
          </span>

          <button className="primary" type="submit">
            <Send /> Send
          </button>
        </div>
      </form>

      <p className="footnote">
        AI-generated findings should be reviewed against source
        evidence before taking action.
      </p>
    </div>
  );
}

export default Chat;