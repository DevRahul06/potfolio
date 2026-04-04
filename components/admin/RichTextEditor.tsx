"use client";

// components/editor/RichTextEditor.tsx
//
// Reusable rich text editor built on TipTap.
// Drop-in replacement anywhere you have a <textarea> for description/content.
//
// Usage:
//   <RichTextEditor value={content} onChange={setContent} placeholder="Write here…" />
//
// Output: HTML string — store directly in DB, render on public site with
//   <div dangerouslySetInnerHTML={{ __html: content }} className="prose-content" />

import { useEffect } from "react";
import { useEditor, EditorContent, Editor } from "@tiptap/react";
import StarterKit from "@tiptap/starter-kit";
import Underline from "@tiptap/extension-underline";
import Link from "@tiptap/extension-link";
import Image from "@tiptap/extension-image";
import Placeholder from "@tiptap/extension-placeholder";
import TextAlign from "@tiptap/extension-text-align";
import Highlight from "@tiptap/extension-highlight";
import CharacterCount from "@tiptap/extension-character-count";
import {
  Bold, Italic, Underline as UnderlineIcon, Strikethrough,
  List, ListOrdered, Quote, Code, Code2,
  AlignLeft, AlignCenter, AlignRight,
  Heading1, Heading2, Heading3,
  Minus, Undo, Redo, Link as LinkIcon,
  Highlighter, Image as ImageIcon, RemoveFormatting,
} from "lucide-react";

// ─── Toolbar Button ─────────────────────────────────────────────────────────
function ToolBtn({
  onClick, active = false, disabled = false, title, children,
}: {
  onClick: () => void;
  active?: boolean;
  disabled?: boolean;
  title: string;
  children: React.ReactNode;
}) {
  return (
    <button
      type="button"
      onMouseDown={(e) => { e.preventDefault(); onClick(); }}
      disabled={disabled}
      title={title}
      className={`
        flex h-7 w-7 items-center justify-center rounded-md text-sm transition-all duration-150
        ${active
          ? "bg-accent text-black"
          : "text-zinc-400 hover:bg-white/[0.07] hover:text-white"
        }
        disabled:cursor-not-allowed disabled:opacity-30
      `}
    >
      {children}
    </button>
  );
}

// ─── Divider ────────────────────────────────────────────────────────────────
function Divider() {
  return <span className="mx-1 h-5 w-px bg-white/8" />;
}

// ─── Toolbar ────────────────────────────────────────────────────────────────
function Toolbar({ editor }: { editor: Editor }) {
  const addLink = () => {
    const url = window.prompt("Enter URL:");
    if (!url) return;
    if (url === "") {
      editor.chain().focus().unsetLink().run();
    } else {
      editor.chain().focus().setLink({ href: url, target: "_blank" }).run();
    }
  };

  const addImage = () => {
    const url = window.prompt("Image URL:");
    if (url) editor.chain().focus().setImage({ src: url }).run();
  };

  return (
    <div className="flex flex-wrap items-center gap-0.5 border-b border-white/[0.07] bg-white/[0.02] px-3 py-2">

      {/* Headings */}
      <ToolBtn title="Heading 1" onClick={() => editor.chain().focus().toggleHeading({ level: 1 }).run()}
        active={editor.isActive("heading", { level: 1 })}>
        <Heading1 className="h-3.5 w-3.5" />
      </ToolBtn>
      <ToolBtn title="Heading 2" onClick={() => editor.chain().focus().toggleHeading({ level: 2 }).run()}
        active={editor.isActive("heading", { level: 2 })}>
        <Heading2 className="h-3.5 w-3.5" />
      </ToolBtn>
      <ToolBtn title="Heading 3" onClick={() => editor.chain().focus().toggleHeading({ level: 3 }).run()}
        active={editor.isActive("heading", { level: 3 })}>
        <Heading3 className="h-3.5 w-3.5" />
      </ToolBtn>

      <Divider />

      {/* Inline marks */}
      <ToolBtn title="Bold (Ctrl+B)" onClick={() => editor.chain().focus().toggleBold().run()}
        active={editor.isActive("bold")}>
        <Bold className="h-3.5 w-3.5" />
      </ToolBtn>
      <ToolBtn title="Italic (Ctrl+I)" onClick={() => editor.chain().focus().toggleItalic().run()}
        active={editor.isActive("italic")}>
        <Italic className="h-3.5 w-3.5" />
      </ToolBtn>
      <ToolBtn title="Underline (Ctrl+U)" onClick={() => editor.chain().focus().toggleUnderline().run()}
        active={editor.isActive("underline")}>
        <UnderlineIcon className="h-3.5 w-3.5" />
      </ToolBtn>
      <ToolBtn title="Strikethrough" onClick={() => editor.chain().focus().toggleStrike().run()}
        active={editor.isActive("strike")}>
        <Strikethrough className="h-3.5 w-3.5" />
      </ToolBtn>
      <ToolBtn title="Highlight" onClick={() => editor.chain().focus().toggleHighlight().run()}
        active={editor.isActive("highlight")}>
        <Highlighter className="h-3.5 w-3.5" />
      </ToolBtn>
      <ToolBtn title="Inline code" onClick={() => editor.chain().focus().toggleCode().run()}
        active={editor.isActive("code")}>
        <Code className="h-3.5 w-3.5" />
      </ToolBtn>

      <Divider />

      {/* Alignment */}
      <ToolBtn title="Align left" onClick={() => editor.chain().focus().setTextAlign("left").run()}
        active={editor.isActive({ textAlign: "left" })}>
        <AlignLeft className="h-3.5 w-3.5" />
      </ToolBtn>
      <ToolBtn title="Align center" onClick={() => editor.chain().focus().setTextAlign("center").run()}
        active={editor.isActive({ textAlign: "center" })}>
        <AlignCenter className="h-3.5 w-3.5" />
      </ToolBtn>
      <ToolBtn title="Align right" onClick={() => editor.chain().focus().setTextAlign("right").run()}
        active={editor.isActive({ textAlign: "right" })}>
        <AlignRight className="h-3.5 w-3.5" />
      </ToolBtn>

      <Divider />

      {/* Lists */}
      <ToolBtn title="Bullet list" onClick={() => editor.chain().focus().toggleBulletList().run()}
        active={editor.isActive("bulletList")}>
        <List className="h-3.5 w-3.5" />
      </ToolBtn>
      <ToolBtn title="Ordered list" onClick={() => editor.chain().focus().toggleOrderedList().run()}
        active={editor.isActive("orderedList")}>
        <ListOrdered className="h-3.5 w-3.5" />
      </ToolBtn>
      <ToolBtn title="Blockquote" onClick={() => editor.chain().focus().toggleBlockquote().run()}
        active={editor.isActive("blockquote")}>
        <Quote className="h-3.5 w-3.5" />
      </ToolBtn>
      <ToolBtn title="Code block" onClick={() => editor.chain().focus().toggleCodeBlock().run()}
        active={editor.isActive("codeBlock")}>
        <Code2 className="h-3.5 w-3.5" />
      </ToolBtn>
      <ToolBtn title="Horizontal rule" onClick={() => editor.chain().focus().setHorizontalRule().run()}>
        <Minus className="h-3.5 w-3.5" />
      </ToolBtn>

      <Divider />

      {/* Link + Image */}
      <ToolBtn title="Insert link" onClick={addLink} active={editor.isActive("link")}>
        <LinkIcon className="h-3.5 w-3.5" />
      </ToolBtn>
      <ToolBtn title="Insert image by URL" onClick={addImage}>
        <ImageIcon className="h-3.5 w-3.5" />
      </ToolBtn>

      <Divider />

      {/* Clear + History */}
      <ToolBtn title="Clear formatting" onClick={() => editor.chain().focus().clearNodes().unsetAllMarks().run()}>
        <RemoveFormatting className="h-3.5 w-3.5" />
      </ToolBtn>
      <ToolBtn title="Undo (Ctrl+Z)" onClick={() => editor.chain().focus().undo().run()}
        disabled={!editor.can().undo()}>
        <Undo className="h-3.5 w-3.5" />
      </ToolBtn>
      <ToolBtn title="Redo (Ctrl+Y)" onClick={() => editor.chain().focus().redo().run()}
        disabled={!editor.can().redo()}>
        <Redo className="h-3.5 w-3.5" />
      </ToolBtn>
    </div>
  );
}

// ─── Main Editor Component ───────────────────────────────────────────────────
interface RichTextEditorProps {
  value: string;
  onChange: (html: string) => void;
  placeholder?: string;
  minHeight?: number;    // px, default 240
  maxHeight?: number;    // px, optional — enables scroll inside editor
  showWordCount?: boolean;
  disabled?: boolean;
  className?: string;
}

export function RichTextEditor({
  value,
  onChange,
  placeholder = "Start writing…",
  minHeight = 240,
  maxHeight,
  showWordCount = true,
  disabled = false,
  className = "",
}: RichTextEditorProps) {
  const editor = useEditor({
    extensions: [
      StarterKit.configure({
        heading: { levels: [1, 2, 3] },
      }),
      Underline,
      Link.configure({
        openOnClick: false,
        HTMLAttributes: { class: "text-[var(--accent)] underline underline-offset-2" },
      }),
      Image.configure({
        HTMLAttributes: { class: "rounded-xl max-w-full" },
      }),
      Placeholder.configure({
        placeholder,
        emptyEditorClass: "is-editor-empty",
      }),
      TextAlign.configure({ types: ["heading", "paragraph"] }),
      Highlight.configure({ HTMLAttributes: { class: "bg-[var(--accent)]/20 text-[var(--accent)] px-0.5 rounded" } }),
      CharacterCount,
    ],
    content: value,
    editable: !disabled,
    onUpdate: ({ editor }) => {
      onChange(editor.getHTML());
    },
    editorProps: {
      attributes: {
        class: "outline-none prose-editor",
        spellcheck: "true",
      },
    },
    immediatelyRender: false, // prevents SSR hydration mismatch in Next.js
  });

  // Sync external value changes (e.g. when editing loads data from API)
  useEffect(() => {
    if (!editor) return;
    const current = editor.getHTML();
    // Only update if content actually differs to avoid cursor jumping
    if (value !== current && value !== "<p></p>") {
      editor.commands.setContent(value, { emitUpdate: false });
    }
  }, [value, editor]);

  // Update editable state
  useEffect(() => {
    editor?.setEditable(!disabled);
  }, [disabled, editor]);

  const wordCount = editor?.storage.characterCount?.words() ?? 0;
  const charCount = editor?.storage.characterCount?.characters() ?? 0;

  return (
    <div
      className={`
        overflow-hidden rounded-2xl border border-white/[0.08] bg-white/[0.02]
        transition-colors focus-within:border-white/20
        ${disabled ? "opacity-60 cursor-not-allowed" : ""}
        ${className}
      `}
    >
      {/* Toolbar — hidden when disabled */}
      {!disabled && editor && <Toolbar editor={editor} />}

      {/* Editor content area */}
      <div
        className="editor-scroll-area"
        style={{
          minHeight: `${minHeight}px`,
          maxHeight: maxHeight ? `${maxHeight}px` : undefined,
          overflowY: maxHeight ? "auto" : undefined,
        }}
      >
        <EditorContent
          editor={editor}
          className="px-5 py-4 text-sm text-zinc-200"
        />
      </div>

      {/* Footer — word / char count */}
      {showWordCount && editor && (
        <div className="flex items-center justify-end gap-4 border-t border-white/[0.06] bg-white/[0.01] px-4 py-2">
          <span className="font-mono text-[10px] text-zinc-700">
            {wordCount} {wordCount === 1 ? "word" : "words"}
          </span>
          <span className="font-mono text-[10px] text-zinc-700">
            {charCount} {charCount === 1 ? "char" : "chars"}
          </span>
        </div>
      )}
    </div>
  );
}