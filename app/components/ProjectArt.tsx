import {
  BookOpen,
  Bot,
  Car,
  Check,
  HeartPulse,
  Inbox,
  Mail,
  Mic,
  Pill,
  RefreshCw,
  Send,
  Share2,
  Stethoscope,
} from "lucide-react";

const n = (count: number) => Array.from({ length: count }, (_, i) => i);
const at = (i: number) => ({ "--k": i }) as React.CSSProperties;

/** Decorative miniature of what each build does, in the order of the list. */
const scenes = [
  // Dental voice assistant
  <div className="pane voice" key="voice">
    <span className="badge">
      <Mic size="1.625rem" />
    </span>
    <div className="wave">
      {n(17).map((i) => (
        <i key={i} style={at(i)} />
      ))}
    </div>
    <b className="bubble" />
  </div>,
  // Google Sheet manager
  <div className="pane sheet" key="sheet">
    <div className="cells">
      {n(20).map((i) => (
        <i key={i} style={at(i)} />
      ))}
    </div>
    <span className="badge float">
      <RefreshCw size="1.375rem" />
    </span>
  </div>,
  // Gmail manager
  <div className="pane inbox" key="inbox">
    {n(3).map((i) => (
      <div className="row" key={i} style={at(i)}>
        <Mail size="1.125rem" />
        <span />
        <em />
      </div>
    ))}
    <span className="badge float">
      <Inbox size="1.375rem" />
    </span>
  </div>,
  // Social media assistant
  <div className="pane post" key="post">
    <div className="avatar">
      <i />
      <span />
    </div>
    <div className="picture">
      <Share2 size="1.75rem" />
    </div>
    <span className="line" />
    <span className="badge float">
      <Send size="1.375rem" />
    </span>
  </div>,
  // Job search assistant
  <div className="pane jobs" key="jobs">
    {[92, 76, 61].map((score, i) => (
      <div className="row" key={score} style={at(i)}>
        <i
          className="score"
          style={{ "--score": score } as React.CSSProperties}
        />
        <span />
        {i === 0 && <Check size="1.125rem" />}
      </div>
    ))}
  </div>,
  // Car researcher agent
  <div className="pane cars" key="cars">
    <div className="bars">
      {[52, 86, 68].map((value, i) => (
        <div key={value} style={at(i)}>
          <i style={{ height: value + "%" }} />
          <Car size="1.375rem" />
        </div>
      ))}
    </div>
    <span className="budget" />
  </div>,
  // Healthcare multi-agent
  <div className="pane team" key="team">
    <svg className="wires" viewBox="0 0 200 130">
      <path d="M100 65 40 28M100 65l62-37M100 65v48" />
    </svg>
    <span className="node hub">
      <HeartPulse size="1.75rem" />
    </span>
    {[Stethoscope, Pill, Bot].map((Icon, i) => (
      <span className={"node n" + i} key={i} style={at(i)}>
        <Icon size="1.1875rem" />
      </span>
    ))}
  </div>,
  // Email agent with n8n
  <div className="pane flow" key="flow">
    <svg className="wires" viewBox="0 0 220 120">
      <path d="M40 60C80 60 70 28 110 28S140 92 180 92" />
    </svg>
    {[Mail, Bot, Send].map((Icon, i) => (
      <span className={"node s" + i} key={i} style={at(i)}>
        <Icon size="1.3125rem" />
      </span>
    ))}
  </div>,
  // Physical AI textbook
  <div className="pane book" key="book">
    <div className="pages">
      <div>
        <BookOpen size="1.75rem" />
        {n(3).map((i) => (
          <span key={i} />
        ))}
      </div>
      <div>
        <Bot size="1.75rem" />
        {n(3).map((i) => (
          <span key={i} />
        ))}
      </div>
    </div>
  </div>,
];

export default function ProjectArt({ index }: { index: number }) {
  return <div className="art">{scenes[index]}</div>;
}
