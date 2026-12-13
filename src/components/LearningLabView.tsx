import { useEffect, useMemo, useRef, useState } from 'react';
import {
  Bold,
  BookOpen,
  CheckCircle2,
  CheckSquare,
  Code,
  Columns2,
  Eye,
  Heading1,
  Heading2,
  Italic,
  List,
  ListTodo,
  Pencil,
  Plus,
  Quote,
  Save,
  Search,
  Square,
  Trash2,
} from 'lucide-react';
import { LEARNING_CATEGORIES, MEMBER_MAP, SQUAD_MEMBERS } from '../constants/squad';
import type {
  LearningNote,
  LearningNotesData,
  MemberProgressData,
  SquadMemberId,
} from '../types';

interface LearningLabViewProps {
  learningData: LearningNotesData;
  activeMember: SquadMemberId;
  membersData: Record<SquadMemberId, MemberProgressData>;
  onSaveNote: (note: LearningNote) => Promise<void>;
  onDeleteNote: (noteId: string, title: string) => Promise<void>;
  onToggleLearned: (memberId: SquadMemberId, noteId: string) => Promise<void>;
}

function renderInlineFormatting(text: string): React.ReactNode[] {
  const parts: React.ReactNode[] = [];
  const tokenRegex = /(`[^`]+`|\*\*[^*]+\*\*|\*[^*]+\*)/g;
  let lastIndex = 0;
  let match: RegExpExecArray | null;
  let key = 0;

  while ((match = tokenRegex.exec(text)) !== null) {
    if (match.index > lastIndex) {
      parts.push(text.slice(lastIndex, match.index));
    }
    const token = match[0];
    if (token.startsWith('`') && token.endsWith('`')) {
      parts.push(
        <code
          key={key++}
          className="rounded border border-gray-200 bg-gray-100 px-1.5 py-0.5 font-mono text-[12px] text-gray-800 dark:border-gray-700 dark:bg-[#0d1117] dark:text-gray-200"
        >
          {token.slice(1, -1)}
        </code>
      );
    } else if (token.startsWith('**') && token.endsWith('**')) {
      parts.push(
        <strong key={key++} className="font-semibold text-gray-900 dark:text-white">
          {token.slice(2, -2)}
        </strong>
      );
    } else if (token.startsWith('*') && token.endsWith('*')) {
      parts.push(
        <em key={key++} className="italic text-gray-700 dark:text-gray-300">
          {token.slice(1, -1)}
        </em>
      );
    }
    lastIndex = match.index + token.length;
  }

  if (lastIndex < text.length) {
    parts.push(text.slice(lastIndex));
  }
  return parts;
}

function MarkdownPreview({
  content,
  onToggleCheckboxLine,
}: {
  content: string;
  onToggleCheckboxLine: (lineIndex: number) => void;
}) {
  const lines = content.split('\n');
  const blocks: React.ReactNode[] = [];
  let i = 0;

  while (i < lines.length) {
    const line = lines[i];

    if (line.trim().startsWith('```')) {
      const lang = line.trim().slice(3).trim();
      const codeLines: string[] = [];
      i++;
      while (i < lines.length && !lines[i].trim().startsWith('```')) {
        codeLines.push(lines[i]);
        i++;
      }
      blocks.push(
        <div key={`code-${i}`} className="my-3 overflow-hidden rounded-lg border border-gray-200 bg-gray-50 dark:border-gray-800 dark:bg-[#0d1117]">
          {lang && (
            <div className="border-b border-gray-200 bg-gray-100 px-3 py-1 font-mono text-[10px] uppercase text-gray-600 dark:border-gray-800 dark:bg-[#161b22] dark:text-gray-400">
              {lang}
            </div>
          )}
          <pre className="overflow-x-auto p-3 font-mono text-xs leading-relaxed text-gray-800 dark:text-gray-200">
            {codeLines.join('\n')}
          </pre>
        </div>
      );
      i++;
      continue;
    }

    if (line.startsWith('# ')) {
      blocks.push(
        <h1 key={`h1-${i}`} className="mb-2 mt-4 border-b border-gray-200 pb-1.5 text-xl font-bold text-gray-900 first:mt-0 dark:border-gray-800 dark:text-white">
          {renderInlineFormatting(line.slice(2))}
        </h1>
      );
    } else if (line.startsWith('## ')) {
      blocks.push(
        <h2 key={`h2-${i}`} className="mb-1.5 mt-4 text-base font-bold text-gray-900 dark:text-gray-100">
          {renderInlineFormatting(line.slice(3))}
        </h2>
      );
    } else if (line.startsWith('### ')) {
      blocks.push(
        <h3 key={`h3-${i}`} className="mb-1 mt-3 text-sm font-semibold text-gray-800 dark:text-gray-200">
          {renderInlineFormatting(line.slice(4))}
        </h3>
      );
    } else if (line.startsWith('> ')) {
      blocks.push(
        <blockquote
          key={`q-${i}`}
          className="my-2 border-l-2 border-gray-300 bg-gray-50 py-1 pl-3 text-xs italic text-gray-700 dark:border-gray-700 dark:bg-[#0d1117] dark:text-gray-300 sm:text-sm"
        >
          {renderInlineFormatting(line.slice(2))}
        </blockquote>
      );
    } else if (/^- \[( |x|X)\] /.test(line)) {
      const checked = line[3] === 'x' || line[3] === 'X';
      const lineIdx = i;
      blocks.push(
        <button
          key={`chk-${i}`}
          type="button"
          onClick={() => onToggleCheckboxLine(lineIdx)}
          className="my-1 flex w-full items-start gap-2 rounded-md px-1.5 py-1 text-left text-xs transition hover:bg-gray-100 dark:hover:bg-gray-800/60 sm:text-sm"
        >
          {checked ? (
            <CheckSquare className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600 dark:text-emerald-400" />
          ) : (
            <Square className="mt-0.5 h-4 w-4 shrink-0 text-gray-400 dark:text-gray-600" />
          )}
          <span className={checked ? 'text-gray-400 line-through dark:text-gray-500' : 'text-gray-800 dark:text-gray-200'}>
            {renderInlineFormatting(line.slice(6))}
          </span>
        </button>
      );
    } else if (/^[-*] /.test(line)) {
      blocks.push(
        <div key={`li-${i}`} className="my-1 flex items-start gap-2 pl-1 text-xs text-gray-800 dark:text-gray-200 sm:text-sm">
          <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-gray-400 dark:bg-gray-500" />
          <span>{renderInlineFormatting(line.slice(2))}</span>
        </div>
      );
    } else if (line.trim() === '') {
      blocks.push(<div key={`sp-${i}`} className="h-2" />);
    } else {
      blocks.push(
        <p key={`p-${i}`} className="my-1 text-xs leading-relaxed text-gray-700 dark:text-gray-300 sm:text-sm">
          {renderInlineFormatting(line)}
        </p>
      );
    }
    i++;
  }

  return <div>{blocks}</div>;
}

export function LearningLabView({
  learningData,
  activeMember,
  membersData,
  onSaveNote,
  onDeleteNote,
  onToggleLearned,
}: LearningLabViewProps) {
  const [selectedId, setSelectedId] = useState<string | null>(
    () => learningData.notes[0]?.id ?? null
  );
  const [search, setSearch] = useState('');
  const [catFilter, setCatFilter] = useState<string>('All');
  const [editorMode, setEditorMode] = useState<'write' | 'split' | 'preview'>('split');

  const [draftTitle, setDraftTitle] = useState('');
  const [draftCategory, setDraftCategory] = useState('AI & LLM');
  const [draftContent, setDraftContent] = useState('');
  const [dirty, setDirty] = useState(false);
  const [saving, setSaving] = useState(false);

  const textareaRef = useRef<HTMLTextAreaElement | null>(null);

  const categories = useMemo(() => {
    const set = new Set<string>(['All', ...LEARNING_CATEGORIES]);
    for (const n of learningData.notes) {
      if (n.category.trim()) set.add(n.category.trim());
    }
    return [...set];
  }, [learningData.notes]);

  const filteredNotes = useMemo(() => {
    const q = search.trim().toLowerCase();
    return learningData.notes.filter((n) => {
      if (catFilter !== 'All' && n.category !== catFilter) return false;
      if (q) {
        return (
          n.title.toLowerCase().includes(q) ||
          n.content.toLowerCase().includes(q) ||
          n.category.toLowerCase().includes(q)
        );
      }
      return true;
    });
  }, [learningData.notes, catFilter, search]);

  const selectedNote = useMemo(
    () => learningData.notes.find((n) => n.id === selectedId) ?? learningData.notes[0] ?? null,
    [learningData.notes, selectedId]
  );

  useEffect(() => {
    if (!selectedNote) {
      setDraftTitle('');
      setDraftCategory('AI & LLM');
      setDraftContent('');
      setDirty(false);
      return;
    }
    setSelectedId(selectedNote.id);
    setDraftTitle(selectedNote.title);
    setDraftCategory(selectedNote.category);
    setDraftContent(selectedNote.content);
    setDirty(false);
  }, [selectedNote?.id]);

  const handleCreateNote = async () => {
    const newNote: LearningNote = {
      id: `note-${Date.now().toString(36)}`,
      title: 'Untitled Topic',
      category: catFilter !== 'All' ? catFilter : 'AI & LLM',
      content: '# Untitled Topic\n\nWrite concepts, terminologies, and resources to learn:\n\n- [ ] ',
      author: activeMember,
      updatedBy: activeMember,
      updatedAt: new Date().toISOString(),
    };
    setSelectedId(newNote.id);
    setDraftTitle(newNote.title);
    setDraftCategory(newNote.category);
    setDraftContent(newNote.content);
    setDirty(false);
    await onSaveNote(newNote);
  };

  const handleSave = async () => {
    if (!selectedNote) return;
    setSaving(true);
    try {
      await onSaveNote({
        ...selectedNote,
        title: draftTitle.trim() || 'Untitled Topic',
        category: draftCategory.trim() || 'General',
        content: draftContent,
      });
      setDirty(false);
    } finally {
      setSaving(false);
    }
  };

  const insertFormatting = (prefix: string, suffix = '', fallback = 'text') => {
    const el = textareaRef.current;
    if (!el) return;
    const start = el.selectionStart;
    const end = el.selectionEnd;
    const selected = draftContent.slice(start, end) || fallback;
    const next =
      draftContent.slice(0, start) + prefix + selected + suffix + draftContent.slice(end);
    setDraftContent(next);
    setDirty(true);
    window.requestAnimationFrame(() => {
      el.focus();
      el.setSelectionRange(start + prefix.length, start + prefix.length + selected.length);
    });
  };

  const handleToggleCheckboxLine = (lineIdx: number) => {
    const lines = draftContent.split('\n');
    const line = lines[lineIdx];
    if (!line) return;
    if (line.startsWith('- [ ] ')) {
      lines[lineIdx] = '- [x] ' + line.slice(6);
    } else if (/^- \[(x|X)\] /.test(line)) {
      lines[lineIdx] = '- [ ] ' + line.slice(6);
    }
    setDraftContent(lines.join('\n'));
    setDirty(true);
  };

  const learnedByMembers = selectedNote
    ? SQUAD_MEMBERS.filter((m) =>
        (membersData[m.id]?.learnedNoteIds ?? []).includes(selectedNote.id)
      )
    : [];
  const activeLearned = selectedNote
    ? (membersData[activeMember]?.learnedNoteIds ?? []).includes(selectedNote.id)
    : false;

  return (
    <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
      {/* Left Topic List Sidebar */}
      <aside className="flex flex-col rounded-xl border border-gray-200 bg-white p-4 shadow-xs dark:border-gray-800 dark:bg-[#161b22] lg:col-span-4 xl:col-span-3">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <BookOpen className="h-4 w-4 text-gray-700 dark:text-gray-300" />
            <h2 className="text-sm font-bold text-gray-900 dark:text-gray-100">Learning Notes</h2>
          </div>
          <button
            type="button"
            onClick={() => void handleCreateNote()}
            className="inline-flex h-8 items-center gap-1 rounded-lg bg-gray-900 px-2.5 text-xs font-semibold text-white transition hover:bg-gray-800 dark:bg-gray-100 dark:text-gray-900 dark:hover:bg-white"
          >
            <Plus className="h-3.5 w-3.5" />
            New Topic
          </button>
        </div>

        <p className="mt-1 text-[11px] text-gray-500 dark:text-gray-400">
          Manually add AI, LLM, OS, DBMS, and terminologies we need to learn.
        </p>

        <div className="relative mt-3">
          <Search className="pointer-events-none absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-gray-400 dark:text-gray-500" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search topics or notes..."
            className="h-8 w-full rounded-lg border border-gray-300 bg-white pl-8 pr-2.5 text-xs text-gray-900 placeholder:text-gray-400 outline-none focus:border-blue-500 dark:border-gray-700 dark:bg-[#0d1117] dark:text-gray-100 dark:placeholder:text-gray-500"
          />
        </div>

        <div className="mt-2.5 flex flex-wrap gap-1.5">
          {categories.map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => setCatFilter(cat)}
              className={`rounded-md border px-2 py-0.5 text-[11px] font-medium transition ${
                catFilter === cat
                  ? 'border-gray-900 bg-gray-900 text-white dark:border-gray-100 dark:bg-gray-100 dark:text-gray-900'
                  : 'border-gray-200 bg-gray-50 text-gray-600 hover:text-gray-900 dark:border-gray-700 dark:bg-[#0d1117] dark:text-gray-400 dark:hover:text-gray-100'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>

        <div className="mt-3 max-h-[520px] flex-1 space-y-1.5 overflow-y-auto pr-1">
          {filteredNotes.length === 0 ? (
            <div className="rounded-lg border border-dashed border-gray-300 p-4 text-center text-xs text-gray-500 dark:border-gray-700 dark:text-gray-400">
              No topics match. Click &ldquo;New Topic&rdquo; to add one.
            </div>
          ) : (
            filteredNotes.map((note) => {
              const isSelected = selectedNote?.id === note.id;
              const learnedCount = SQUAD_MEMBERS.filter((m) =>
                (membersData[m.id]?.learnedNoteIds ?? []).includes(note.id)
              ).length;

              return (
                <button
                  key={note.id}
                  type="button"
                  onClick={() => setSelectedId(note.id)}
                  className={`w-full rounded-lg border p-3 text-left transition ${
                    isSelected
                      ? 'border-blue-300 bg-blue-50/70 dark:border-blue-500/40 dark:bg-blue-500/10'
                      : 'border-gray-200 bg-white hover:border-gray-300 dark:border-gray-800 dark:bg-[#0d1117]/60 dark:hover:border-gray-700'
                  }`}
                >
                  <div className="flex items-start justify-between gap-2">
                    <span className="line-clamp-1 text-xs font-semibold text-gray-900 dark:text-gray-100">
                      {note.title}
                    </span>
                    <span className="shrink-0 rounded bg-gray-100 px-1.5 py-0.5 font-mono text-[10px] text-gray-700 dark:bg-gray-800 dark:text-gray-300">
                      {learnedCount}/{SQUAD_MEMBERS.length}
                    </span>
                  </div>
                  <div className="mt-1.5 flex items-center justify-between text-[10px] text-gray-500 dark:text-gray-400">
                    <span className="rounded border border-gray-200 bg-gray-50 px-1.5 py-0.5 dark:border-gray-700 dark:bg-[#161b22]">
                      {note.category}
                    </span>
                    <span>by {MEMBER_MAP[note.updatedBy]?.name ?? note.updatedBy}</span>
                  </div>
                </button>
              );
            })
          )}
        </div>
      </aside>

      {/* Main Text Editor */}
      <section className="flex flex-col rounded-xl border border-gray-200 bg-white shadow-xs dark:border-gray-800 dark:bg-[#161b22] lg:col-span-8 xl:col-span-9">
        {!selectedNote ? (
          <div className="flex flex-1 flex-col items-center justify-center p-12 text-center">
            <BookOpen className="h-9 w-9 text-gray-400 dark:text-gray-500" />
            <h3 className="mt-3 text-base font-bold text-gray-900 dark:text-gray-100">
              Start Your Learning Notes
            </h3>
            <p className="mt-1 max-w-md text-xs text-gray-500 dark:text-gray-400">
              Create your first topic for AI/LLM, OS, DBMS, or terminologies and save directly to
              GitHub.
            </p>
            <button
              type="button"
              onClick={() => void handleCreateNote()}
              className="mt-4 inline-flex h-9 items-center gap-1.5 rounded-lg bg-gray-900 px-4 text-xs font-semibold text-white hover:bg-gray-800 dark:bg-gray-100 dark:text-gray-900 dark:hover:bg-white"
            >
              <Plus className="h-4 w-4" />
              Create First Topic
            </button>
          </div>
        ) : (
          <>
            {/* Top Editor Meta Header */}
            <div className="space-y-3 border-b border-gray-200 p-4 dark:border-gray-800 sm:p-5">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <input
                  type="text"
                  value={draftTitle}
                  onChange={(e) => {
                    setDraftTitle(e.target.value);
                    setDirty(true);
                  }}
                  placeholder="Topic Title (e.g. Transformer Self-Attention)"
                  className="min-w-[220px] flex-1 bg-transparent text-lg font-bold text-gray-900 placeholder:text-gray-400 outline-none dark:text-gray-100 dark:placeholder:text-gray-600"
                />

                <div className="flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    onClick={() => void onToggleLearned(activeMember, selectedNote.id)}
                    className={`inline-flex h-8 items-center gap-1.5 rounded-lg border px-2.5 text-xs font-semibold transition ${
                      activeLearned
                        ? 'border-emerald-300 bg-emerald-50 text-emerald-700 dark:border-emerald-500/40 dark:bg-emerald-500/15 dark:text-emerald-300'
                        : 'border-gray-300 bg-white text-gray-700 hover:bg-gray-50 dark:border-gray-700 dark:bg-[#0d1117] dark:text-gray-200 dark:hover:bg-gray-800'
                    }`}
                  >
                    <CheckCircle2 className="h-3.5 w-3.5" />
                    {activeLearned ? 'Learned' : 'Mark Learned'}
                  </button>

                  <button
                    type="button"
                    disabled={saving}
                    onClick={() => void handleSave()}
                    className={`inline-flex h-8 items-center gap-1.5 rounded-lg px-3.5 text-xs font-semibold transition ${
                      dirty
                        ? 'bg-gray-900 text-white hover:bg-gray-800 dark:bg-gray-100 dark:text-gray-900 dark:hover:bg-white'
                        : 'border border-gray-300 bg-white text-gray-700 hover:bg-gray-50 dark:border-gray-700 dark:bg-[#0d1117] dark:text-gray-200 dark:hover:bg-gray-800'
                    }`}
                  >
                    <Save className="h-3.5 w-3.5" />
                    {saving ? 'Syncing...' : dirty ? 'Save & Sync*' : 'Saved'}
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      if (window.confirm(`Delete "${selectedNote.title}"?`)) {
                        void onDeleteNote(selectedNote.id, selectedNote.title);
                      }
                    }}
                    title="Delete topic"
                    className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-gray-200 bg-white text-gray-500 transition hover:border-rose-300 hover:text-rose-600 dark:border-gray-700 dark:bg-[#0d1117] dark:text-gray-400 dark:hover:border-rose-500/40 dark:hover:text-rose-400"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="text-[11px] text-gray-500 dark:text-gray-400">Subject:</span>
                  <input
                    list="learning-cat-suggestions"
                    value={draftCategory}
                    onChange={(e) => {
                      setDraftCategory(e.target.value);
                      setDirty(true);
                    }}
                    className="h-7 w-40 rounded-lg border border-gray-300 bg-white px-2.5 text-xs text-gray-800 outline-none focus:border-blue-500 dark:border-gray-700 dark:bg-[#0d1117] dark:text-gray-200"
                  />
                  <datalist id="learning-cat-suggestions">
                    {LEARNING_CATEGORIES.map((c) => (
                      <option key={c} value={c} />
                    ))}
                  </datalist>

                  {learnedByMembers.length > 0 && (
                    <div className="flex items-center gap-1 pl-1">
                      <span className="text-[11px] text-gray-500 dark:text-gray-400">Learned by:</span>
                      {learnedByMembers.map((m) => (
                        <span
                          key={m.id}
                          className={`rounded-md border px-1.5 py-0.5 text-[10px] font-semibold ${m.accentBg} ${m.accentText} ${m.accentBorder}`}
                        >
                          {m.name}
                        </span>
                      ))}
                    </div>
                  )}
                </div>

                <div className="flex items-center gap-1 rounded-lg border border-gray-200 bg-gray-100 p-0.5 dark:border-gray-800 dark:bg-[#0d1117]">
                  <button
                    type="button"
                    onClick={() => setEditorMode('write')}
                    className={`inline-flex items-center gap-1 rounded-md px-2.5 py-1 text-[11px] font-medium transition ${
                      editorMode === 'write'
                        ? 'bg-white text-gray-900 shadow-xs dark:bg-[#1c2128] dark:text-white'
                        : 'text-gray-600 hover:text-gray-900 dark:text-gray-400 dark:hover:text-gray-100'
                    }`}
                  >
                    <Pencil className="h-3 w-3" /> Write
                  </button>
                  <button
                    type="button"
                    onClick={() => setEditorMode('split')}
                    className={`hidden items-center gap-1 rounded-md px-2.5 py-1 text-[11px] font-medium transition md:inline-flex ${
                      editorMode === 'split'
                        ? 'bg-white text-gray-900 shadow-xs dark:bg-[#1c2128] dark:text-white'
                        : 'text-gray-600 hover:text-gray-900 dark:text-gray-400 dark:hover:text-gray-100'
                    }`}
                  >
                    <Columns2 className="h-3 w-3" /> Split
                  </button>
                  <button
                    type="button"
                    onClick={() => setEditorMode('preview')}
                    className={`inline-flex items-center gap-1 rounded-md px-2.5 py-1 text-[11px] font-medium transition ${
                      editorMode === 'preview'
                        ? 'bg-white text-gray-900 shadow-xs dark:bg-[#1c2128] dark:text-white'
                        : 'text-gray-600 hover:text-gray-900 dark:text-gray-400 dark:hover:text-gray-100'
                    }`}
                  >
                    <Eye className="h-3 w-3" /> Read
                  </button>
                </div>
              </div>

              {/* Formatting Toolbar */}
              {editorMode !== 'preview' && (
                <div className="flex flex-wrap items-center gap-1 rounded-lg border border-gray-200 bg-gray-50 p-1.5 dark:border-gray-800 dark:bg-[#0d1117]">
                  <button
                    type="button"
                    onClick={() => insertFormatting('# ', '', 'Heading')}
                    title="Heading 1"
                    className="rounded p-1.5 text-gray-600 hover:bg-gray-200 hover:text-gray-900 dark:text-gray-400 dark:hover:bg-gray-800 dark:hover:text-gray-100"
                  >
                    <Heading1 className="h-3.5 w-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => insertFormatting('## ', '', 'Subheading')}
                    title="Heading 2"
                    className="rounded p-1.5 text-gray-600 hover:bg-gray-200 hover:text-gray-900 dark:text-gray-400 dark:hover:bg-gray-800 dark:hover:text-gray-100"
                  >
                    <Heading2 className="h-3.5 w-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => insertFormatting('**', '**', 'bold')}
                    title="Bold"
                    className="rounded p-1.5 text-gray-600 hover:bg-gray-200 hover:text-gray-900 dark:text-gray-400 dark:hover:bg-gray-800 dark:hover:text-gray-100"
                  >
                    <Bold className="h-3.5 w-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => insertFormatting('*', '*', 'italic')}
                    title="Italic"
                    className="rounded p-1.5 text-gray-600 hover:bg-gray-200 hover:text-gray-900 dark:text-gray-400 dark:hover:bg-gray-800 dark:hover:text-gray-100"
                  >
                    <Italic className="h-3.5 w-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => insertFormatting('`', '`', 'term')}
                    title="Inline Code / Term"
                    className="rounded p-1.5 text-gray-600 hover:bg-gray-200 hover:text-gray-900 dark:text-gray-400 dark:hover:bg-gray-800 dark:hover:text-gray-100"
                  >
                    <Code className="h-3.5 w-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => insertFormatting('```python\n', '\n```', '# example')}
                    title="Code Block"
                    className="rounded px-2 py-1 font-mono text-[11px] text-gray-600 hover:bg-gray-200 hover:text-gray-900 dark:text-gray-400 dark:hover:bg-gray-800 dark:hover:text-gray-100"
                  >
                    {'</>'}
                  </button>
                  <button
                    type="button"
                    onClick={() => insertFormatting('- ', '', 'Bullet point')}
                    title="Bullet List"
                    className="rounded p-1.5 text-gray-600 hover:bg-gray-200 hover:text-gray-900 dark:text-gray-400 dark:hover:bg-gray-800 dark:hover:text-gray-100"
                  >
                    <List className="h-3.5 w-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => insertFormatting('- [ ] ', '', 'Topic to learn')}
                    title="Checklist Item"
                    className="rounded p-1.5 text-gray-600 hover:bg-gray-200 hover:text-gray-900 dark:text-gray-400 dark:hover:bg-gray-800 dark:hover:text-gray-100"
                  >
                    <ListTodo className="h-3.5 w-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => insertFormatting('> ', '', 'Key takeaway')}
                    title="Quote / Takeaway"
                    className="rounded p-1.5 text-gray-600 hover:bg-gray-200 hover:text-gray-900 dark:text-gray-400 dark:hover:bg-gray-800 dark:hover:text-gray-100"
                  >
                    <Quote className="h-3.5 w-3.5" />
                  </button>
                  <span className="ml-auto hidden pr-2 text-[10px] text-gray-400 dark:text-gray-500 sm:inline">
                    Ctrl/Cmd + S to save
                  </span>
                </div>
              )}
            </div>

            {/* Editor / Preview Panes */}
            <div
              className={`grid min-h-[460px] flex-1 ${
                editorMode === 'split'
                  ? 'grid-cols-1 md:grid-cols-2 md:divide-x md:divide-gray-200 dark:md:divide-gray-800'
                  : 'grid-cols-1'
              }`}
            >
              {editorMode !== 'preview' && (
                <textarea
                  ref={textareaRef}
                  value={draftContent}
                  onChange={(e) => {
                    setDraftContent(e.target.value);
                    setDirty(true);
                  }}
                  onKeyDown={(e) => {
                    if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 's') {
                      e.preventDefault();
                      void handleSave();
                    }
                  }}
                  placeholder="Write anything you have to learn here — AI/LLM concepts, OS, DBMS, terminologies..."
                  className="h-full min-h-[460px] w-full resize-none rounded-bl-xl bg-white p-5 font-mono text-xs leading-relaxed text-gray-900 placeholder:text-gray-400 outline-none dark:bg-[#0d1117] dark:text-gray-100 dark:placeholder:text-gray-600 sm:text-sm"
                />
              )}

              {editorMode !== 'write' && (
                <div className="min-h-[460px] overflow-y-auto rounded-br-xl bg-gray-50/50 p-5 dark:bg-[#161b22]">
                  <MarkdownPreview
                    content={draftContent}
                    onToggleCheckboxLine={handleToggleCheckboxLine}
                  />
                </div>
              )}
            </div>
          </>
        )}
      </section>
    </div>
  );
}
