import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { apiFetch } from "@/api/client";
import { useDashboard } from "@/context/DashboardContext";
import { cleanAiText } from "@/lib/format";

const userId = (() => {
  const stored = localStorage.getItem("ads_ai_user_id");
  if (stored) return stored;
  const id = `agency_${Date.now()}`;
  localStorage.setItem("ads_ai_user_id", id);
  return id;
})();

export function AnalysisSection({ aiText, aiMeta }) {
  const { brandKey } = useDashboard();

  // Chat
  const [chatInput, setChatInput] = useState("");
  const [chatOutput, setChatOutput] = useState("No chat yet.");
  const [chatSessionId, setChatSessionId] = useState(null);
  const [chatSessionMeta, setChatSessionMeta] = useState("Session not started.");
  const [chatLoading, setChatLoading] = useState(false);

  // Ad creation
  const [createPrompt, setCreatePrompt] = useState("");
  const [dryRun, setDryRun] = useState(true);
  const [createResult, setCreateResult] = useState("No ad creation request yet.");
  const [createLoading, setCreateLoading] = useState(false);

  // Mirrors ensureChatSession from HTML
  async function ensureSession() {
    if (chatSessionId) return chatSessionId;
    const payload = await apiFetch("/chat/session", {
      method: "POST",
      body: JSON.stringify({ userId, title: `Dashboard Copilot - ${brandKey}` }),
    });
    setChatSessionId(payload.id);
    setChatSessionMeta(`Session active: ${payload.id}`);
    return payload.id;
  }

  async function sendChat() {
    const message = chatInput.trim();
    if (!message) return;
    setChatLoading(true);
    setChatOutput("Thinking...");
    try {
      const sessionId = await ensureSession();
      const payload = await apiFetch("/chat/message", {
        method: "POST",
        body: JSON.stringify({ sessionId, userId, message: `[brand:${brandKey}] ${message}` }),
      });
      setChatOutput(payload.reply || "No reply");
      setChatInput("");
    } catch (e) {
      setChatOutput(`Error: ${e.message}`);
    } finally {
      setChatLoading(false);
    }
  }

  async function createAds() {
    const prompt = createPrompt.trim();
    if (!prompt) return;
    setCreateLoading(true);
    setCreateResult("Processing...");
    try {
      const payload = await apiFetch("/ads/create", {
        method: "POST",
        body: JSON.stringify({ prompt, dryRun, brandKey }),
      });
      setCreateResult(JSON.stringify(payload, null, 2));
    } catch (e) {
      setCreateResult(`Error: ${e.message}`);
    } finally {
      setCreateLoading(false);
    }
  }

  return (
    <div className="flex flex-col gap-4">
      {/* AI Analysis */}
      <Card>
        <CardHeader><CardTitle className="text-base">AI Strategic Analysis</CardTitle></CardHeader>
        <CardContent>
          <pre className="whitespace-pre-wrap text-sm leading-relaxed bg-[#101731] text-slate-100 rounded-lg p-4 overflow-auto max-h-96">
            {aiText || "Loading..."}
          </pre>
          <p className="text-muted-foreground text-xs mt-2">{aiMeta}</p>
        </CardContent>
      </Card>

      {/* Create New Ads */}
      <Card>
        <CardHeader><CardTitle className="text-base">Create New Ads</CardTitle></CardHeader>
        <CardContent className="flex flex-col gap-3">
          <Textarea
            rows={3}
            value={createPrompt}
            onChange={(e) => setCreatePrompt(e.target.value)}
            placeholder="Create a retargeting campaign for polo shirts"
          />
          <div className="flex items-center gap-3">
            <label className="flex items-center gap-2 text-sm text-muted-foreground cursor-pointer select-none">
              <input
                type="checkbox"
                checked={dryRun}
                onChange={(e) => setDryRun(e.target.checked)}
                className="rounded"
              />
              Dry run
            </label>
            <Button size="sm" onClick={createAds} disabled={createLoading}>
              {createLoading ? "Running…" : "Run"}
            </Button>
          </div>
          <pre className="whitespace-pre-wrap text-xs bg-slate-50 border border-border rounded-lg p-3 max-h-60 overflow-auto">
            {createResult}
          </pre>
        </CardContent>
      </Card>

      {/* AI Copilot Chat */}
      <Card>
        <CardHeader><CardTitle className="text-base">AI Automation Copilot</CardTitle></CardHeader>
        <CardContent className="flex flex-col gap-3">
          <p className="text-muted-foreground text-xs">{chatSessionMeta}</p>
          <Textarea
            rows={3}
            value={chatInput}
            onChange={(e) => setChatInput(e.target.value)}
            placeholder="Ask for campaign strategy"
            onKeyDown={(e) => {
              if (e.key === "Enter" && !e.shiftKey) {
                e.preventDefault();
                sendChat();
              }
            }}
          />
          <Button size="sm" onClick={sendChat} disabled={chatLoading}>
            {chatLoading ? "Thinking…" : "Send to Copilot"}
          </Button>
          <pre className="whitespace-pre-wrap text-xs bg-slate-50 border border-border rounded-lg p-3 max-h-60 overflow-auto">
            {chatOutput}
          </pre>
        </CardContent>
      </Card>
    </div>
  );
}
