"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import ReactMarkdown from "react-markdown";
import {
  BarChart3,
  ChevronDown,
  FileText,
  LineChart,
  MoreHorizontal,
  Scale,
  Send,
  Sparkles,
  SquarePen,
} from "lucide-react";
import AnalysisCard from "@/component/ai/analysis-card";
import CompanyMark from "@/component/ui/company-mark";
import { Button, PageHeader, Panel } from "@/component/ui/controls";
import {
  createChatSocket,
  deleteConversation,
  getAllConversations,
  getConversation,
  renameConversation,
} from "@/utils/api";
import { cn, formatCompact, formatMoney, formatPct } from "@/utils/format";

type DemoChat = { id: string; group: string; title: string; time: string };
type RemoteChat = { session_id: string; title: string; updated_at: string; time: string; group: string };
type ThreadMessage =
  | { id: string; kind: "user"; content: string; time: string }
  | { id: string; kind: "analysis"; time: string }
  | { id: string; kind: "assistant"; content: string; time: string }
  | { id: string; kind: "status"; content: string };

const DEMO_CHATS: DemoChat[] = [
  { id: "nvda", group: "Today", title: "NVIDIA financial analysis", time: "10:24 AM" },
  { id: "compare", group: "Yesterday", title: "Compare NVDA vs. AMD", time: "4:36 PM" },
  { id: "msft", group: "Yesterday", title: "Microsoft cloud growth", time: "1:20 PM" },
  { id: "infra", group: "This Week", title: "Top AI infrastructure stocks", time: "Tue" },
  { id: "aapl", group: "This Week", title: "AAPL earnings summary", time: "Mon" },
  { id: "semi", group: "This Week", title: "Semiconductor market outlook", time: "Mon" },
  { id: "jobs", group: "Older", title: "Databricks efficiency analysis", time: "Nov 10" },
  { id: "gold", group: "Older", title: "Gold price outlook", time: "Nov 8" },
];

const NVDA_PROMPT =
  "Analyze NVIDIA (NVDA) and give me a summary of its financial performance, recent developments, and outlook. Include key metrics, trends, and cite your sources.";

const SUGGESTIONS = [
  "Compare NVDA vs. AMD",
  "Show NVDA revenue by segment",
  "What are the key risks for NVDA?",
  "Estimate NVDA's next quarter",
];

const MODELS = ["GPT-4o", "GPT-4.1", "AlphaLake Research"];

function clock() {
  return new Date().toLocaleTimeString([], { hour: "numeric", minute: "2-digit" });
}

function demoThread(chat: DemoChat): ThreadMessage[] {
  if (chat.id === "nvda") {
    return [
      { id: "user-nvda", kind: "user", content: NVDA_PROMPT, time: "10:24 AM" },
      { id: "analysis-nvda", kind: "analysis", time: "10:24 AM" },
    ];
  }
  return [
    { id: `user-${chat.id}`, kind: "user", content: chat.title, time: chat.time },
    {
      id: `note-${chat.id}`,
      kind: "assistant",
      content: `Sample thread for “${chat.title}”. A live answer appears here after the research service responds.`,
      time: chat.time,
    },
  ];
}

function groupOf(iso: string) {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return "Older";
  const today = new Date();
  const startToday = new Date(today.getFullYear(), today.getMonth(), today.getDate());
  const startYesterday = new Date(startToday);
  startYesterday.setDate(startYesterday.getDate() - 1);
  const startWeek = new Date(startToday);
  startWeek.setDate(startWeek.getDate() - 6);
  if (date >= startToday) return "Today";
  if (date >= startYesterday) return "Yesterday";
  if (date >= startWeek) return "This Week";
  return "Older";
}

function normalizeMessages(data: unknown): ThreadMessage[] {
  if (!Array.isArray(data)) return [];
  return data.flatMap((item, index) => {
    if (!item || typeof item !== "object") return [];
    const row = item as Record<string, unknown>;
    const role = String(row.role ?? row.sender ?? "");
    const content = String(row.content ?? row.message ?? row.text ?? row.answer ?? "");
    if (!content) return [];
    return [{
      id: `remote-${index}`,
      kind: role === "user" ? "user" as const : "assistant" as const,
      content,
      time: "",
    }];
  });
}

export default function AssistantWorkspace() {
  const [demos, setDemos] = useState(DEMO_CHATS);
  const [remote, setRemote] = useState<RemoteChat[] | null>(null);
  const [activeDemo, setActiveDemo] = useState("nvda");
  const [activeRemote, setActiveRemote] = useState<string | null>(null);
  const [messages, setMessages] = useState<ThreadMessage[]>(() => demoThread(DEMO_CHATS[0]));
  const [draft, setDraft] = useState("");
  const [model, setModel] = useState(MODELS[0]);
  const [pending, setPending] = useState(false);
  const [menuId, setMenuId] = useState<string | null>(null);
  const [renameId, setRenameId] = useState<string | null>(null);
  const [renameValue, setRenameValue] = useState("");
  const socketRef = useRef<WebSocket | null>(null);
  const sessionRef = useRef("");
  const bottomRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    sessionRef.current = crypto.randomUUID();
    const socket = createChatSocket();
    socket.onmessage = (event) => {
      let answer = "";
      try {
        const data = JSON.parse(event.data) as { answer?: string };
        answer = data.answer ?? "";
      } catch {
        answer = "";
      }
      setPending(false);
      setMessages((current) => [
        ...current,
        answer
          ? { id: crypto.randomUUID(), kind: "assistant", content: answer, time: clock() }
          : { id: crypto.randomUUID(), kind: "status", content: "The assistant returned an empty response." },
      ]);
    };
    socket.onerror = () => {
      setPending(false);
      setMessages((current) => [
        ...current,
        { id: crypto.randomUUID(), kind: "status", content: "Unable to reach AlphaLake. Check that the API is running." },
      ]);
    };
    socketRef.current = socket;
    return () => socket.close();
  }, []);

  useEffect(() => {
    let cancelled = false;
    void (async () => {
      const response = await getAllConversations();
      if (!response?.ok || cancelled) return;
      const data: unknown = await response.json();
      if (!Array.isArray(data) || !data.length || cancelled) return;
      const chats: RemoteChat[] = data.flatMap((item) => {
        if (!item || typeof item !== "object") return [];
        const row = item as Record<string, unknown>;
        const session_id = String(row.session_id ?? row.id ?? "");
        if (!session_id) return [];
        const updated_at = String(row.updated_at ?? row.created_at ?? "");
        const stamp = new Date(updated_at);
        return [{
          session_id,
          title: String(row.title ?? "Untitled chat"),
          updated_at,
          time: Number.isNaN(stamp.getTime()) ? "" : stamp.toLocaleString(),
          group: groupOf(updated_at),
        }];
      });
      if (!chats.length || cancelled) return;
      setRemote(chats);
      setActiveRemote(chats[0].session_id);
      sessionRef.current = chats[0].session_id;
      const history = await getConversation(chats[0].session_id);
      if (!history?.ok || cancelled) return;
      setMessages(normalizeMessages(await history.json()));
    })();
    return () => {
      cancelled = true;
    };
  }, []);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, pending]);

  const history = remote ?? demos;
  const groups = useMemo(() => {
    const order = ["Today", "Yesterday", "This Week", "Older"];
    return order
      .map((label) => ({ label, items: history.filter((item) => item.group === label) }))
      .filter((group) => group.items.length);
  }, [history]);

  function openDemo(chat: DemoChat) {
    setActiveDemo(chat.id);
    setActiveRemote(null);
    setMessages(demoThread(chat));
    setMenuId(null);
  }

  async function openRemote(chat: RemoteChat) {
    setActiveRemote(chat.session_id);
    sessionRef.current = chat.session_id;
    setMenuId(null);
    setMessages([{ id: "loading", kind: "status", content: "Loading conversation..." }]);
    const response = await getConversation(chat.session_id);
    if (!response?.ok) {
      setMessages([{ id: "error", kind: "status", content: "This conversation could not be loaded." }]);
      return;
    }
    setMessages(normalizeMessages(await response.json()));
  }

  function newChat() {
    const id = crypto.randomUUID();
    sessionRef.current = id;
    setActiveRemote(null);
    setActiveDemo("");
    setMessages([]);
    if (!remote) {
      const chat = { id, group: "Today", title: "New chat", time: clock() };
      setDemos((current) => [chat, ...current]);
      setActiveDemo(id);
    }
  }

  function send(text?: string) {
    const message = (text ?? draft).trim();
    if (!message || pending) return;
    setDraft("");
    setMessages((current) => [...current, { id: crypto.randomUUID(), kind: "user", content: message, time: clock() }]);
    const socket = socketRef.current;
    if (!socket || socket.readyState !== WebSocket.OPEN) {
      setMessages((current) => [
        ...current,
        { id: crypto.randomUUID(), kind: "status", content: "Unable to reach AlphaLake. Check that the API is running." },
      ]);
      return;
    }
    setPending(true);
    socket.send(JSON.stringify({ session_id: sessionRef.current || crypto.randomUUID(), message }));
  }

  async function removeChat(id: string) {
    if (remote) {
      await deleteConversation(id);
      setRemote((current) => current?.filter((chat) => chat.session_id !== id) ?? null);
      if (activeRemote === id) {
        setActiveRemote(null);
        setMessages([]);
      }
    } else {
      setDemos((current) => current.filter((chat) => chat.id !== id));
      if (activeDemo === id) {
        setActiveDemo("");
        setMessages([]);
      }
    }
    setMenuId(null);
  }

  async function commitRename(id: string) {
    const title = renameValue.trim();
    if (!title) {
      setRenameId(null);
      return;
    }
    if (remote) {
      await renameConversation(id, title);
      setRemote((current) => current?.map((chat) => (chat.session_id === id ? { ...chat, title } : chat)) ?? null);
    } else {
      setDemos((current) => current.map((chat) => (chat.id === id ? { ...chat, title } : chat)));
    }
    setRenameId(null);
  }

  return (
    <main className="flex flex-col gap-4 p-4 md:p-5 xl:h-full">
      <PageHeader
        icon={<Sparkles size={26} />}
        title="AI Assistant"
        description="Financial research copilot. Ask questions, analyze companies, compare investments, and get data-driven insights."
      />
      <div className="grid flex-1 gap-4 xl:min-h-0 xl:grid-cols-[260px_minmax(0,1fr)_300px]">
        <Panel className="flex max-h-[460px] flex-col xl:max-h-none xl:min-h-0">
          <div className="flex items-center justify-between border-b border-border px-3 py-3">
            <h2 className="text-sm font-semibold">Chat History</h2>
            <SquarePen size={15} className="text-text-secondary" />
          </div>
          <div className="p-3">
            <Button className="w-full" onClick={newChat}>
              <SquarePen size={15} /> New Chat
            </Button>
          </div>
          <div className="min-h-0 flex-1 space-y-4 overflow-y-auto px-2 pb-3">
            {groups.map((group) => (
              <section key={group.label}>
                <h3 className="px-2 pb-1 text-[11px] font-semibold tracking-wide text-text-secondary uppercase">{group.label}</h3>
                <ul>
                  {group.items.map((item) => {
                    const id = "session_id" in item ? item.session_id : item.id;
                    const active = remote ? activeRemote === id : activeDemo === id;
                    return (
                      <li key={id} className="relative">
                        {renameId === id ? (
                          <input
                            autoFocus
                            value={renameValue}
                            onChange={(event) => setRenameValue(event.target.value)}
                            onBlur={() => void commitRename(id)}
                            onKeyDown={(event) => {
                              if (event.key === "Enter") void commitRename(id);
                            }}
                            className="m-1 w-[calc(100%-0.5rem)] rounded-lg border border-primary bg-transparent px-2 py-2 text-sm"
                          />
                        ) : (
                          <button
                            type="button"
                            onClick={() => ("session_id" in item ? void openRemote(item) : openDemo(item))}
                            className={cn(
                              "flex w-full items-start justify-between gap-2 rounded-lg px-2 py-2 text-left hover:bg-white/5",
                              active && "bg-primary/20",
                            )}
                          >
                            <span>
                              <span className="block text-sm text-white">{item.title}</span>
                              <span className="text-[11px] text-text-secondary">{item.time}</span>
                            </span>
                            <span
                              role="button"
                              tabIndex={0}
                              aria-label={`Actions for ${item.title}`}
                              className="mt-0.5 text-text-secondary"
                              onClick={(event) => {
                                event.stopPropagation();
                                setMenuId((current) => (current === id ? null : id));
                              }}
                              onKeyDown={(event) => {
                                if (event.key === "Enter") {
                                  event.stopPropagation();
                                  setMenuId((current) => (current === id ? null : id));
                                }
                              }}
                            >
                              <MoreHorizontal size={14} />
                            </span>
                          </button>
                        )}
                        {menuId === id ? (
                          <div className="absolute right-2 z-10 w-32 rounded-lg border border-border bg-[#0B1C33] p-1 shadow-xl">
                            <button
                              type="button"
                              className="w-full rounded-md px-2 py-1.5 text-left text-xs hover:bg-card-hover"
                              onClick={() => {
                                setRenameId(id);
                                setRenameValue(item.title);
                                setMenuId(null);
                              }}
                            >
                              Rename
                            </button>
                            <button type="button" className="w-full rounded-md px-2 py-1.5 text-left text-xs text-loss hover:bg-card-hover" onClick={() => void removeChat(id)}>
                              Delete
                            </button>
                          </div>
                        ) : null}
                      </li>
                    );
                  })}
                </ul>
              </section>
            ))}
          </div>
        </Panel>

        <Panel className="flex min-h-[560px] flex-col xl:min-h-0">
          <div className="min-h-0 flex-1 space-y-4 overflow-y-auto p-4">
            {messages.length === 0 ? (
              <div className="flex h-full flex-col items-center justify-center text-center">
                <Sparkles className="text-primary" />
                <p className="mt-3 text-sm text-text-secondary">Ask a question about a company, filing, or portfolio.</p>
              </div>
            ) : null}
            {messages.map((message) => {
              if (message.kind === "status") {
                return <p key={message.id} className="text-center text-xs text-text-secondary">{message.content}</p>;
              }
              if (message.kind === "user") {
                return (
                  <div key={message.id} className="ml-auto max-w-[90%] rounded-xl border border-[#1d4e89] bg-[#123056] px-4 py-3 text-sm leading-6">
                    <p>{message.content}</p>
                    {message.time ? <p className="mt-2 text-right text-[11px] text-text-secondary">{message.time}</p> : null}
                  </div>
                );
              }
              return (
                <div key={message.id}>
                  <div className="mb-2 flex items-center gap-2 text-sm">
                    <span className="inline-flex h-7 w-7 items-center justify-center rounded-full bg-primary text-xs font-semibold">N</span>
                    <span className="font-medium">AlphaLake AI</span>
                    <span className="rounded-full border border-border px-2 py-0.5 text-[11px] text-accent">Research Analysis</span>
                    {message.time ? <span className="ml-auto text-[11px] text-text-secondary">{message.time}</span> : null}
                  </div>
                  {message.kind === "analysis" ? (
                    <div>
                      <p className="mb-3 text-sm text-text-secondary">
                        Here&apos;s a comprehensive analysis of NVIDIA (NVDA), including its recent financial performance, key developments, and outlook.
                      </p>
                      <AnalysisCard />
                    </div>
                  ) : (
                    <div className="chat-markdown rounded-xl border border-border bg-[#071426] px-4 py-3 text-sm text-text-secondary">
                      <ReactMarkdown>{message.content}</ReactMarkdown>
                    </div>
                  )}
                </div>
              );
            })}
            {pending ? <p className="text-xs text-text-secondary">AlphaLake is thinking...</p> : null}
            <div ref={bottomRef} />
          </div>
          <div className="border-t border-border p-3">
            <div className="mb-3 flex gap-2 overflow-x-auto">
              {SUGGESTIONS.map((prompt) => (
                <button
                  key={prompt}
                  type="button"
                  onClick={() => setDraft(prompt)}
                  className="shrink-0 rounded-full border border-border px-3 py-1.5 text-xs text-text-secondary hover:text-white"
                >
                  {prompt}
                </button>
              ))}
            </div>
            <form
              className="flex items-center gap-2 rounded-full border border-border bg-[#071426] px-3 py-1.5"
              onSubmit={(event) => {
                event.preventDefault();
                send();
              }}
            >
              <input
                value={draft}
                onChange={(event) => setDraft(event.target.value)}
                placeholder="Ask a follow-up question..."
                aria-label="Ask a follow-up question"
                className="min-w-0 flex-1 bg-transparent py-2 text-sm outline-none placeholder:text-text-secondary"
              />
              <label className="relative inline-flex items-center text-xs text-text-secondary">
                <span className="sr-only">Model</span>
                <select
                  value={model}
                  onChange={(event) => setModel(event.target.value)}
                  className="appearance-none bg-transparent pr-5 outline-none"
                >
                  {MODELS.map((option) => <option key={option}>{option}</option>)}
                </select>
                <ChevronDown size={12} className="pointer-events-none absolute right-0" />
              </label>
              <button
                type="submit"
                disabled={!draft.trim() || pending}
                aria-label="Send message"
                className="inline-flex h-9 w-9 items-center justify-center rounded-full bg-primary text-white disabled:opacity-40"
              >
                <Send size={15} />
              </button>
            </form>
          </div>
        </Panel>

        <Panel className="h-fit space-y-4 p-4 xl:h-auto xl:overflow-y-auto">
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-semibold">Company Context</h2>
            <button type="button" className="text-xs text-accent">View Company</button>
          </div>
          <div className="flex items-center gap-3">
            <CompanyMark ticker="NVDA" size={36} />
            <div>
              <div className="font-semibold">NVIDIA (NVDA)</div>
              <div className="text-xs text-text-secondary">NVIDIA Corporation</div>
            </div>
          </div>
          <p className="text-sm leading-6 text-text-secondary">
            Leader in GPUs and AI computing, serving data centers, gaming, professional visualization, and automotive markets.
          </p>
          <div>
            <h3 className="text-xs font-semibold tracking-wide text-text-secondary uppercase">Key Metrics (FY2025 Q3)</h3>
            <dl className="mt-2 space-y-2 text-sm">
              <div className="flex justify-between"><dt>Price</dt><dd>{formatMoney(496.56)} <span className="text-gain">{formatPct(1.5)}</span></dd></div>
              <div className="flex justify-between"><dt>Market Cap</dt><dd>{formatCompact(1.22e12)}</dd></div>
              <div className="flex justify-between"><dt>P/E (TTM)</dt><dd>42.1</dd></div>
              <div className="flex justify-between"><dt>Revenue (TTM)</dt><dd>$118.7B <span className="text-gain">+125.9%</span></dd></div>
              <div className="flex justify-between"><dt>Net Income (TTM)</dt><dd>$62.8B <span className="text-gain">+129.0%</span></dd></div>
              <div className="flex justify-between"><dt>Gross Margin (TTM)</dt><dd>75.0%</dd></div>
            </dl>
          </div>
          <div>
            <h3 className="text-xs font-semibold tracking-wide text-text-secondary uppercase">Related Resources</h3>
            <div className="mt-2 space-y-2">
              {[
                ["Latest Earnings Release (Q3 FY2025)", "Summarize the latest NVIDIA earnings release"],
                ["SEC Filings (10-Q, 10-K)", "List the key items in NVIDIA's latest 10-Q"],
                ["Investor Presentation", "Summarize NVIDIA's latest investor presentation"],
                ["Analyst Reports", "What are analysts saying about NVIDIA?"],
              ].map(([label, prompt]) => (
                <button key={label} type="button" onClick={() => setDraft(prompt)} className="flex w-full items-center gap-2 rounded-lg px-1 py-1 text-left text-sm text-text-secondary hover:text-white">
                  <FileText size={14} className="text-accent" /> {label}
                </button>
              ))}
            </div>
          </div>
          <div>
            <h3 className="text-xs font-semibold tracking-wide text-text-secondary uppercase">Analysis Tools</h3>
            <div className="mt-2 space-y-2">
              {[
                [BarChart3, "Financial Statements", "Show NVIDIA financial statements"],
                [LineChart, "Build a Chart", "Build a revenue chart for NVIDIA"],
                [Scale, "Run Peer Comparison", "Compare NVDA vs. AMD"],
                [Sparkles, "Analyze with Custom Data", "Analyze NVIDIA with the metrics on screen"],
              ].map(([Icon, label, prompt]) => {
                const ToolIcon = Icon as typeof BarChart3;
                return (
                  <button key={label as string} type="button" onClick={() => setDraft(prompt as string)} className="flex w-full items-center gap-2 rounded-lg px-1 py-1 text-left text-sm text-text-secondary hover:text-white">
                    <ToolIcon size={14} className="text-accent" /> {label as string}
                  </button>
                );
              })}
            </div>
          </div>
        </Panel>
      </div>
    </main>
  );
}
