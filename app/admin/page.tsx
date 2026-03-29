"use client";

import { useState } from "react";

type Paper = { title: string; note: string; date: string };
type Musing = { date: string; text: string };
type WorkLog = { date: string; title: string; content: string };

type Content = {
  hero: { name: string; description: string; avatarUrl: string };
  education: { period: string; name: string }[];
  recentPapers: Paper[];
  projects: { title: string; description: string }[];
  contact: { email: string };
  musings: Musing[];
  workLogs: WorkLog[];
};

export default function AdminPage() {
  const [password, setPassword] = useState("");
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [loginError, setLoginError] = useState("");
  const [content, setContent] = useState<Content | null>(null);
  const [saveStatus, setSaveStatus] = useState<"idle" | "saving" | "saved" | "error">("idle");

  async function handleLogin(e: React.FormEvent) {
    e.preventDefault();
    setLoginError("");
    const res = await fetch("/api/login", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ password }),
    });
    if (res.ok) {
      setIsLoggedIn(true);
      const r = await fetch("/api/content");
      if (r.ok) setContent(await r.json());
    } else {
      setLoginError("密码错误，请重试");
    }
  }

  async function handleSave() {
    if (!content) return;
    setSaveStatus("saving");
    const res = await fetch("/api/content", {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(content),
    });
    setSaveStatus(res.ok ? "saved" : "error");
    setTimeout(() => setSaveStatus("idle"), 2000);
  }

  const u = <T,>(fn: (c: T) => T) =>
    setContent((c) => (c ? fn(c as unknown as T) as unknown as Content : c));

  function updateHero(field: keyof Content["hero"], value: string) {
    setContent((c) => c ? { ...c, hero: { ...c.hero, [field]: value } } : c);
  }

  function updateEducation(i: number, field: "period" | "name", value: string) {
    setContent((c) => {
      if (!c) return c;
      return { ...c, education: c.education.map((it, idx) => idx === i ? { ...it, [field]: value } : it) };
    });
  }

  function updatePaper(i: number, field: keyof Paper, value: string) {
    setContent((c) => {
      if (!c) return c;
      return { ...c, recentPapers: c.recentPapers.map((p, idx) => idx === i ? { ...p, [field]: value } : p) };
    });
  }

  function updateProject(i: number, field: "title" | "description", value: string) {
    setContent((c) => {
      if (!c) return c;
      return { ...c, projects: c.projects.map((p, idx) => idx === i ? { ...p, [field]: value } : p) };
    });
  }

  function updateMusing(i: number, field: keyof Musing, value: string) {
    setContent((c) => {
      if (!c) return c;
      return { ...c, musings: c.musings.map((m, idx) => idx === i ? { ...m, [field]: value } : m) };
    });
  }

  function updateWorkLog(i: number, field: keyof WorkLog, value: string) {
    setContent((c) => {
      if (!c) return c;
      return { ...c, workLogs: c.workLogs.map((l, idx) => idx === i ? { ...l, [field]: value } : l) };
    });
  }

  if (!isLoggedIn) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-gray-50">
        <div className="w-full max-w-sm rounded-2xl border border-gray-200 bg-white p-8 shadow-sm">
          <h1 className="text-xl font-semibold text-gray-900">管理员登录</h1>
          <p className="mt-1 text-sm text-gray-500">输入密码以编辑网页内容</p>
          <form onSubmit={handleLogin} className="mt-6 space-y-4">
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="密码"
              className="w-full rounded-xl border border-gray-200 px-4 py-3 text-sm text-gray-900 outline-none focus:border-gray-400"
              autoFocus
            />
            {loginError && <p className="text-sm text-red-500">{loginError}</p>}
            <button type="submit" className="w-full rounded-xl bg-gray-900 px-4 py-3 text-sm font-medium text-white hover:bg-gray-700">
              登录
            </button>
          </form>
        </div>
      </div>
    );
  }

  if (!content) {
    return <div className="flex min-h-screen items-center justify-center text-gray-500 text-sm">加载中...</div>;
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="mx-auto max-w-4xl px-5 py-10">
        {/* Header */}
        <div className="mb-8 flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-semibold text-gray-900">内容管理</h1>
            <p className="mt-1 text-sm text-gray-500">修改后点击保存生效</p>
          </div>
          <div className="flex items-center gap-3">
            <a href="/" target="_blank" className="rounded-xl border border-gray-200 bg-white px-4 py-2 text-sm text-gray-700 hover:border-gray-300">
              查看网站 ↗
            </a>
            <button
              onClick={handleSave}
              disabled={saveStatus === "saving"}
              className="rounded-xl bg-gray-900 px-4 py-2 text-sm font-medium text-white hover:bg-gray-700 disabled:opacity-60"
            >
              {saveStatus === "saving" ? "保存中..." : saveStatus === "saved" ? "✓ 已保存" : saveStatus === "error" ? "保存失败" : "保存"}
            </button>
          </div>
        </div>

        <div className="space-y-6">
          {/* Hero */}
          <Section title="主页介绍">
            <Field label="姓名"><Input value={content.hero.name} onChange={(v) => updateHero("name", v)} /></Field>
            <Field label="简介"><Textarea value={content.hero.description} onChange={(v) => updateHero("description", v)} /></Field>
            <Field label="头像图片 URL"><Input value={content.hero.avatarUrl} onChange={(v) => updateHero("avatarUrl", v)} /></Field>
          </Section>

          {/* Contact */}
          <Section title="联系方式">
            <Field label="邮箱">
              <Input value={content.contact.email} onChange={(v) => setContent((c) => c ? { ...c, contact: { email: v } } : c)} />
            </Field>
          </Section>

          {/* Education */}
          <Section title="教育 & 工作经历">
            {content.education.map((item, i) => (
              <div key={i} className="flex items-start gap-3">
                <div className="grid flex-1 grid-cols-2 gap-3">
                  <Input placeholder="时间段" value={item.period} onChange={(v) => updateEducation(i, "period", v)} />
                  <Input placeholder="机构名称" value={item.name} onChange={(v) => updateEducation(i, "name", v)} />
                </div>
                <RemoveBtn onClick={() => setContent((c) => c ? { ...c, education: c.education.filter((_, idx) => idx !== i) } : c)} />
              </div>
            ))}
            <AddButton onClick={() => setContent((c) => c ? { ...c, education: [...c.education, { period: "", name: "" }] } : c)} label="添加经历" />
          </Section>

          {/* Papers */}
          <Section title="论文笔记">
            <p className="text-xs text-gray-500">热力图根据论文日期自动生成，无需手动填写</p>
            {content.recentPapers.map((paper, i) => (
              <div key={i} className="rounded-xl border border-gray-200 bg-white p-4">
                <div className="flex items-start justify-between gap-2">
                  <p className="text-xs font-medium text-gray-500 mb-2">论文 {i + 1}</p>
                  <RemoveBtn onClick={() => setContent((c) => c ? { ...c, recentPapers: c.recentPapers.filter((_, idx) => idx !== i) } : c)} />
                </div>
                <div className="space-y-2">
                  <Input placeholder="论文标题" value={paper.title} onChange={(v) => updatePaper(i, "title", v)} />
                  <Input placeholder="阅读日期 (YYYY-MM-DD)" value={paper.date} onChange={(v) => updatePaper(i, "date", v)} />
                  <Textarea placeholder="阅读笔记" value={paper.note} onChange={(v) => updatePaper(i, "note", v)} />
                </div>
              </div>
            ))}
            <AddButton onClick={() => setContent((c) => c ? { ...c, recentPapers: [...c.recentPapers, { title: "", note: "", date: "" }] } : c)} label="添加论文" />
          </Section>

          {/* Musings */}
          <Section title="碎碎念">
            {content.musings.map((m, i) => (
              <div key={i} className="rounded-xl border border-gray-200 bg-white p-4">
                <div className="flex items-start justify-between gap-2">
                  <p className="text-xs font-medium text-gray-500 mb-2">碎碎念 {i + 1}</p>
                  <RemoveBtn onClick={() => setContent((c) => c ? { ...c, musings: c.musings.filter((_, idx) => idx !== i) } : c)} />
                </div>
                <div className="space-y-2">
                  <Input placeholder="日期 (YYYY-MM-DD)" value={m.date} onChange={(v) => updateMusing(i, "date", v)} />
                  <Textarea placeholder="内容" value={m.text} onChange={(v) => updateMusing(i, "text", v)} />
                </div>
              </div>
            ))}
            <AddButton onClick={() => setContent((c) => c ? { ...c, musings: [...c.musings, { date: "", text: "" }] } : c)} label="添加碎碎念" />
          </Section>

          {/* Work Logs */}
          <Section title="工作日志">
            {content.workLogs.map((log, i) => (
              <div key={i} className="rounded-xl border border-gray-200 bg-white p-4">
                <div className="flex items-start justify-between gap-2">
                  <p className="text-xs font-medium text-gray-500 mb-2">日志 {i + 1}</p>
                  <RemoveBtn onClick={() => setContent((c) => c ? { ...c, workLogs: c.workLogs.filter((_, idx) => idx !== i) } : c)} />
                </div>
                <div className="space-y-2">
                  <Input placeholder="日期 (YYYY-MM-DD)" value={log.date} onChange={(v) => updateWorkLog(i, "date", v)} />
                  <Input placeholder="标题" value={log.title} onChange={(v) => updateWorkLog(i, "title", v)} />
                  <Textarea placeholder="内容" value={log.content} onChange={(v) => updateWorkLog(i, "content", v)} />
                </div>
              </div>
            ))}
            <AddButton onClick={() => setContent((c) => c ? { ...c, workLogs: [...c.workLogs, { date: "", title: "", content: "" }] } : c)} label="添加日志" />
          </Section>

          {/* Projects */}
          <Section title="项目">
            {content.projects.map((project, i) => (
              <div key={i} className="rounded-xl border border-gray-200 bg-white p-4">
                <div className="flex items-start justify-between gap-2">
                  <p className="text-xs font-medium text-gray-500 mb-2">项目 {i + 1}</p>
                  <RemoveBtn onClick={() => setContent((c) => c ? { ...c, projects: c.projects.filter((_, idx) => idx !== i) } : c)} />
                </div>
                <div className="space-y-2">
                  <Input placeholder="项目名称" value={project.title} onChange={(v) => updateProject(i, "title", v)} />
                  <Textarea placeholder="项目描述" value={project.description} onChange={(v) => updateProject(i, "description", v)} />
                </div>
              </div>
            ))}
            <AddButton onClick={() => setContent((c) => c ? { ...c, projects: [...c.projects, { title: "", description: "" }] } : c)} label="添加项目" />
          </Section>
        </div>
      </div>
    </div>
  );
}

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div className="rounded-2xl border border-gray-200 bg-white p-6">
      <h2 className="mb-5 text-base font-semibold text-gray-900">{title}</h2>
      <div className="space-y-4">{children}</div>
    </div>
  );
}

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="space-y-1.5">
      <label className="text-xs font-medium text-gray-500">{label}</label>
      {children}
    </div>
  );
}

function Input({ value, onChange, placeholder }: { value: string; onChange: (v: string) => void; placeholder?: string }) {
  return (
    <input
      type="text"
      value={value}
      placeholder={placeholder}
      onChange={(e) => onChange(e.target.value)}
      className="w-full rounded-xl border border-gray-200 px-4 py-2.5 text-sm text-gray-900 outline-none focus:border-gray-400"
    />
  );
}

function Textarea({ value, onChange, placeholder }: { value: string; onChange: (v: string) => void; placeholder?: string }) {
  return (
    <textarea
      value={value}
      placeholder={placeholder}
      rows={3}
      onChange={(e) => onChange(e.target.value)}
      className="w-full rounded-xl border border-gray-200 px-4 py-2.5 text-sm text-gray-900 outline-none focus:border-gray-400 resize-none"
    />
  );
}

function AddButton({ onClick, label }: { onClick: () => void; label: string }) {
  return (
    <button
      onClick={onClick}
      className="w-full rounded-xl border border-dashed border-gray-300 py-2.5 text-sm text-gray-500 hover:border-gray-400 hover:text-gray-700"
    >
      + {label}
    </button>
  );
}

function RemoveBtn({ onClick }: { onClick: () => void }) {
  return (
    <button onClick={onClick} className="text-gray-400 hover:text-red-500 text-xs">✕</button>
  );
}
