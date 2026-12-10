import { html } from '@codemirror/lang-html';
import { DragHandle as DragHandleComponent } from '@tiptap/extension-drag-handle-react';
import HorizontalRule from '@tiptap/extension-horizontal-rule';
import Link from '@tiptap/extension-link';
import Subscript from '@tiptap/extension-subscript';
import TableCell from '@tiptap/extension-table-cell';
import TableHeader from '@tiptap/extension-table-header';
import TableRow from '@tiptap/extension-table-row';
import TextAlign from '@tiptap/extension-text-align';
import { Color, TextStyle } from '@tiptap/extension-text-style';
import Underline from '@tiptap/extension-underline';
import { EditorContent, useEditor } from '@tiptap/react';
import StarterKit from '@tiptap/starter-kit';
import { dracula } from '@uiw/codemirror-theme-dracula';
import CodeMirror from '@uiw/react-codemirror';
import clsx from 'clsx';
import {
  forwardRef,
  useEffect,
  useImperativeHandle,
  useLayoutEffect,
  useRef,
  useState,
} from 'react';
import { createPortal } from 'react-dom';
import { Button } from '../button';
import { FormField } from '../form';
import { Icon } from '../icons';
import { lockBodyScroll, unlockBodyScroll } from '../modal/scroll-lock';
import { getRKitMessages } from '../../lib/locale';
import ButtonNode from './extension/button-node';
import HighlightMark from './extension/highlight-mark';
import HtmlBlockNode from './extension/html-block-node';
import DivNode from './extension/div-node';
import { FontSize } from './extension/font-size';
import ImageNode from './extension/image-node';
import { Indent } from './extension/indent';
import LineHeight from './extension/line-height';
import { PreserveAttributes } from './extension/preserve-attributes';
import TableNode from './extension/table-node';
import YoutubeNode from './extension/youtube-node';
import formatHtml from './helpers/format-html';
import { wrapLooseStyles } from './helpers/html-block-content';
import AdvanceGroup from './partials/advance-group';
import AlignmentGroup from './partials/alignment-group';
import FormattingGroup from './partials/formatting-group';
import HistoryGroup from './partials/history-group';
import IndentGroup from './partials/indent-group';
import { InsertGroup } from './partials/insert-group';
import TableGroup from './partials/table-group';
import type { TextEditorProps, TextEditorRef } from './type';

const TextEditor = forwardRef<TextEditorRef, TextEditorProps>(
  function TextEditor(
    {
      ui,
      field,
      toolbar,
      editor: editorProps,
      onDownload,
      description,
      errorMessages,
      disabled,
      hint,
      label,
      onChange,
      onCreate,
      placeholder,
      required,
      value,
      size,
      height = 350,
      toolbarCollapsible = true,
      fullscreen = true,
      onFullscreenChange,
      plugins,
      language,
    },
    ref
  ) {
    const t = getRKitMessages(language).textEditor;
    // props
    const {
      disabled: uiDisabled = false,
      className,
      size: uiSize,
      toolbarClassName,
      dragHandleClassName,
      textEditorClassName,
    } = ui ?? {};

    const {
      value: editorValue,
      onChange: editorOnChange,
      placeholder: editorPlaceholder,
      dragHandleProps,
      attachmentField,
    } = editorProps ?? {};

    const {
      description: fieldDescription,
      errorMessages: fieldErrorMessages,
      required: fieldRequired,
      hint: fieldHint,
      label: fieldLabel,
    } = field ?? {};

    const {
      formatting: toolbarFormatting,
      alignment: toolbarAlignment,
      list: toolbarList,
      insert: toolbarInsert,
      table: toolbarTable,
      indent: toolbarIndent,
      advance: toolbarAdvance,
    } = toolbar ?? {};

    // resolved props
    const resolvedLabel = label ?? fieldLabel;
    const resolvedDescription = description ?? fieldDescription;
    const resolvedErrorMessages = errorMessages ?? fieldErrorMessages;
    const resolvedHint = hint ?? fieldHint;
    const resolvedRequired = required ?? fieldRequired;
    const resolvedValue = value ?? editorValue;
    const resolvedOnChange = onChange ?? editorOnChange;
    const resolvedPlaceholder = placeholder ?? editorPlaceholder;
    const resolvedSize = size ?? uiSize;
    const resolvedDisabled = disabled ?? uiDisabled;

    // `showToolbar: false` mematikan semua grup, termasuk prop `toolbar` lama
    const showToolbar = plugins?.showToolbar;
    const isToolbarOff = showToolbar === false;
    const pluginToolbar = showToolbar === false ? undefined : showToolbar;
    const contentGroups = {
      formatting: pluginToolbar?.formatting ?? toolbarFormatting ?? true,
      alignment: pluginToolbar?.alignment ?? toolbarAlignment ?? true,
      list: pluginToolbar?.list ?? toolbarList ?? true,
      insert: pluginToolbar?.insert ?? toolbarInsert ?? true,
      table: pluginToolbar?.table ?? toolbarTable ?? true,
      indent: pluginToolbar?.indent ?? toolbarIndent ?? true,
      advance: pluginToolbar?.advance ?? toolbarAdvance ?? false,
    };
    const toolbarLabels = plugins?.toolbarLabels;
    // Undo/redo baru ditambahkan belakangan: consumer yang mematikan semua
    // grup lain untuk menyembunyikan toolbar tidak boleh tiba-tiba melihat
    // toolbar berisi undo/redo saja, kecuali `history: true` diminta eksplisit.
    const resolvedToolbar = {
      history:
        pluginToolbar?.history ?? Object.values(contentGroups).some(Boolean),
      ...contentGroups,
    };
    // Tanpa grup apa pun, batang toolbar (dan spacer pengimbang margin-nya)
    // tidak di-render sama sekali, bukan cuma jadi strip kosong.
    const hasToolbar =
      !isToolbarOff && Object.values(resolvedToolbar).some(Boolean);

    // local state
    const [isHtmlMode, setIsHtmlMode] = useState(false);
    const [isFullscreen, setIsFullscreen] = useState(false);
    const onFullscreenChangeRef = useRef(onFullscreenChange);
    onFullscreenChangeRef.current = onFullscreenChange;
    const [htmlValue, setHtmlValue] = useState('');

    // State callback ref, bukan useRef: elemen toolbar baru ada setelah
    // instance editor siap (di Next/SSR editor null di render pertama), jadi
    // effect pengukur harus jalan ulang begitu elemennya terpasang
    const [toolbarGroupsEl, setToolbarGroupsEl] =
      useState<HTMLDivElement | null>(null);
    const [isToolbarExpanded, setIsToolbarExpanded] = useState(false);
    const [toolbarRowHeight, setToolbarRowHeight] = useState<number>();
    // jumlah tombol di luar baris pertama; 0 = semua muat satu baris dan
    // tombol More/Less tidak ditampilkan
    const [hiddenToolCount, setHiddenToolCount] = useState(0);
    // posisi garis horizontal di antara baris toolbar yang turun (px dari
    // atas baris toolbar)
    const [toolbarRowLines, setToolbarRowLines] = useState<number[]>([]);
    const isToolbarCollapsed = toolbarCollapsible && !isToolbarExpanded;

    useEffect(() => {
      const container = toolbarGroupsEl;
      if (container === null) return;

      // Pemisah antargrup cuma tampil kalau grup di kiri dan kanannya ada
      // di baris yang sama. Di awal atau ujung baris garisnya disembunyikan
      // (tetap makan tempat, supaya posisi tombol tidak bergeser lagi).
      const markSeparators = () => {
        const sequence = Array.from(
          container.querySelectorAll<HTMLElement>(':scope > [role="group"] > *')
        ).filter((el) => el.offsetHeight > 0);
        const centerY = (el: HTMLElement) => {
          const r = el.getBoundingClientRect();
          return r.top + r.height / 2;
        };
        const sameRow = (a: HTMLElement, b: HTMLElement) =>
          Math.abs(centerY(a) - centerY(b)) < 8;

        sequence.forEach((el, i) => {
          if (!el.hasAttribute('data-toolbar-gap')) return;
          const prev = sequence[i - 1] as HTMLElement | undefined;
          const next = sequence[i + 1] as HTMLElement | undefined;
          const between =
            prev !== undefined &&
            next !== undefined &&
            sameRow(prev, el) &&
            sameRow(el, next);
          el.dataset.edge = String(!between);
        });
      };

      // toolbar collapsible: tinggi baris pertama diukur dari tombol yang ada
      // di baris itu, dan tombol buka/tutup cuma muncul kalau ada tombol
      // yang turun ke baris berikutnya.
      const measureCollapse = () => {
        // grup memakai `display: contents`, jadi yang punya kotak adalah
        // tombol di dalamnya, bukan grupnya.
        const items = Array.from(
          container.querySelectorAll<HTMLElement>(
            ':scope > [role="group"] > :not([data-toolbar-gap])'
          )
        ).filter((el) => el.offsetHeight > 0);
        if (items.length === 0) return;

        const box = container.getBoundingClientRect();
        const rects = items.map((el) => el.getBoundingClientRect());
        const firstTop = rects[0].top;
        const firstRow = rects.filter((r) => r.top < firstTop + r.height / 2);
        const rowBottom = Math.max(...firstRow.map((r) => r.bottom));
        const paddingBottom = parseFloat(
          getComputedStyle(container).paddingBottom
        );

        setToolbarRowHeight(Math.ceil(rowBottom - box.top + paddingBottom));
        setHiddenToolCount(rects.filter((r) => r.top >= rowBottom).length);
      };

      // Garis pemisah antarbaris: diletakkan di tengah jarak antara bawah
      // baris sebelumnya dan atas baris berikutnya, selebar toolbar.
      const measureRowLines = () => {
        const items = Array.from(
          container.querySelectorAll<HTMLElement>(
            ':scope > [role="group"] > :not([data-toolbar-gap])'
          )
        ).filter((el) => el.offsetHeight > 0);
        const rows: { top: number; bottom: number }[] = [];
        items.forEach((el) => {
          const r = el.getBoundingClientRect();
          const center = r.top + r.height / 2;
          const row = rows.find(
            (row) => center > row.top && center < row.bottom
          );
          if (row === undefined) {
            rows.push({ top: r.top, bottom: r.bottom });
          } else {
            row.top = Math.min(row.top, r.top);
            row.bottom = Math.max(row.bottom, r.bottom);
          }
        });
        rows.sort((a, b) => a.top - b.top);
        const originTop = (
          container.parentElement ?? container
        ).getBoundingClientRect().top;
        const lines = rows
          .slice(1)
          .map((row, i) =>
            Math.round((rows[i].bottom + row.top) / 2 - originTop)
          );
        setToolbarRowLines((prev) =>
          prev.length === lines.length && prev.every((v, i) => v === lines[i])
            ? prev
            : lines
        );
      };

      const measure = () => {
        markSeparators();
        measureRowLines();
        if (toolbarCollapsible) measureCollapse();
      };

      measure();
      const observer = new ResizeObserver(measure);
      observer.observe(container);
      return () => observer.disconnect();
    }, [toolbarCollapsible, hasToolbar, toolbarGroupsEl]);

    // Toolbar sticky: dianggap menempel kalau penanda tepat di atasnya sudah
    // tergulir lewat, sementara toolbar-nya tertahan. Dicek di semua scroll
    // (capture), jadi berlaku juga di dalam Modal/Sheet yang punya scroll
    // sendiri. Border atas selalu ada (transparan) supaya tinggi tidak
    // berubah saat menempel.
    const toolbarRef = useRef<HTMLDivElement>(null);
    const toolbarSentinelRef = useRef<HTMLDivElement>(null);
    const [isToolbarStuck, setIsToolbarStuck] = useState(false);

    useEffect(() => {
      let frame = 0;
      const check = () => {
        frame = 0;
        const toolbar = toolbarRef.current;
        const sentinel = toolbarSentinelRef.current;
        if (toolbar === null || sentinel === null) return;
        const stuck =
          sentinel.getBoundingClientRect().bottom <
          toolbar.getBoundingClientRect().top - 0.5;
        setIsToolbarStuck(stuck);
      };
      const schedule = () => {
        if (frame === 0) frame = requestAnimationFrame(check);
      };

      check();
      window.addEventListener('scroll', schedule, {
        capture: true,
        passive: true,
      });
      window.addEventListener('resize', schedule);
      return () => {
        if (frame !== 0) cancelAnimationFrame(frame);
        window.removeEventListener('scroll', schedule, { capture: true });
        window.removeEventListener('resize', schedule);
      };
    }, []);

    // main editor
    const editor = useEditor({
      content: undefined,
      editable: !resolvedDisabled,
      immediatelyRender: true,
      autofocus: false,
      extensions: [
        StarterKit.configure({
          underline: false,
          link: false,
          horizontalRule: false,
        }),
        Underline,
        TableRow,
        TableCell,
        TableHeader,
        Subscript,
        ButtonNode,
        DivNode,
        HtmlBlockNode.configure({
          editTooltip: plugins?.inputHtml?.tooltip ?? t.htmlTooltip,
        }),
        FontSize,
        TextStyle,
        LineHeight,
        Color,
        PreserveAttributes,
        HorizontalRule,
        YoutubeNode,
        ImageNode,
        HighlightMark.configure({ multicolor: true }),
        TableNode.configure({ resizable: true }),
        Link.configure({ openOnClick: false }),
        TextAlign.configure({
          types: ['heading', 'paragraph', 'youtubeNode', 'table', 'image'],
        }),
        Indent.configure({
          types: ['paragraph', 'heading', 'bulletList', 'orderedList'],
        }),
      ],
      editorProps: {
        handleClick(_view, _pos, event) {
          const target = event.target as HTMLElement;

          if (target.closest('a')) {
            event.preventDefault();
            return true; // stop handling
          }

          return false;
        },
      },
      onUpdate: ({ editor }) => {
        setHtmlValue(editor.getHTML());

        if (!isHtmlMode) {
          resolvedOnChange?.(editor);
        }
      },
    });

    // useEditor hanya membaca `editable` saat dibuat; ikuti perubahan
    // `disabled` sesudahnya (mis. form yang aktif setelah data dimuat).
    // emitUpdate false supaya tidak memicu onChange.
    useEffect(() => {
      if (editor === null || editor.isEditable === !resolvedDisabled) return;
      editor.setEditable(!resolvedDisabled, false);
    }, [editor, resolvedDisabled]);

    const enterHtmlMode = async () => {
      if (editor === null) return;

      const formatted = await formatHtml(editor?.getHTML());
      setHtmlValue(formatted);
      setIsHtmlMode(true);
    };

    const exitHtmlMode = () => {
      if (editor === null) return;
      editor?.commands.setContent(wrapLooseStyles(htmlValue));

      requestAnimationFrame(() => {
        setHtmlValue(editor?.getHTML());
      });

      setIsHtmlMode(false);
    };

    useEffect(() => {
      if (editor === null) return;
      if (resolvedValue === undefined) return;
      if (editor.getHTML() === resolvedValue) return;

      // Menyelaraskan value dari luar bukan suntingan pengguna: kalau
      // onChange ikut terpanggil, HTML hasil normalisasi editor langsung
      // dianggap perubahan (form dirty saat dibuka).
      editor.commands.setContent(wrapLooseStyles(resolvedValue), {
        emitUpdate: false,
      });
      // onUpdate tidak jalan, jadi panel mode kode diselaraskan di sini
      setHtmlValue(editor.getHTML());
    }, [editor, resolvedValue]);

    useEffect(() => {
      if (editor === null || editor === undefined) return;

      onCreate?.(editor);
      // hanya dipanggil sekali saat instance editor siap
      // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [editor]);

    useImperativeHandle(
      ref,
      () => ({
        editor: editor ?? null,
        focus: () => {
          editor?.chain().focus().run();
        },
        insertText: (text) => {
          if (text === '') return;

          // dibungkus sebagai text node supaya tidak diparse sebagai HTML
          editor?.chain().focus().insertContent({ type: 'text', text }).run();
        },
        insertContent: (content) => {
          editor?.chain().focus().insertContent(content).run();
        },
      }),
      [editor]
    );

    // Layar penuh tampil sebagai modal di <body>, supaya tidak terkurung
    // stacking context pembungkus (mis. `relative z-0`) di bawah sidebar/
    // navbar. Kotak editor selalu dirender lewat portal ke `portalEl` yang
    // tetap; yang dipindah cuma `portalEl` (DOM biasa) antara tempatnya di
    // form dan <body>. Posisi di pohon React tidak berubah, jadi tidak ada
    // yang dipasang ulang (drag handle Tiptap crash kalau dipasang ulang),
    // dan isi, undo, serta mode kode tetap utuh.
    const editorBoxRef = useRef<HTMLDivElement>(null);
    // state, bukan ref: host baru ada setelah editor siap (editor masih null
    // di render pertama saat SSR / immediatelyRender false), dan efek di
    // bawah harus jalan lagi saat itu
    const [inlineHost, setInlineHost] = useState<HTMLDivElement | null>(null);
    const [portalEl] = useState(() => {
      if (typeof document === 'undefined') return null;
      const el = document.createElement('div');
      el.style.display = 'contents';
      return el;
    });
    useLayoutEffect(() => {
      if (portalEl === null) return;
      const target = isFullscreen ? document.body : inlineHost;
      target?.appendChild(portalEl);
    }, [portalEl, isFullscreen, inlineHost]);
    useEffect(() => () => portalEl?.remove(), [portalEl]);
    const [placeholderHeight, setPlaceholderHeight] = useState<number>();
    const toggleFullscreen = (next: boolean) => {
      if (next) setPlaceholderHeight(editorBoxRef.current?.offsetHeight);
      setIsFullscreen(next);
      onFullscreenChangeRef.current?.(next);
      // kembalikan fokus + posisi kursor ke editor
      if (!isHtmlMode) editor?.commands.focus();
    };

    useEffect(() => {
      if (!isFullscreen) return;
      lockBodyScroll();
      const onKeyDown = (event: KeyboardEvent) => {
        if (event.key !== 'Escape' || event.defaultPrevented) return;
        // Esc menutup menu/modal lain yang terbuka lebih dulu. Menu Radix
        // sudah memanggil preventDefault; Modal r-kit tidak, jadi dicek di
        // DOM (selain kotak editor ini sendiri).
        const otherDialog = Array.from(
          document.querySelectorAll('[role="dialog"][aria-modal="true"]')
        ).some((el) => el !== editorBoxRef.current);
        if (otherDialog) return;
        setIsFullscreen(false);
        onFullscreenChangeRef.current?.(false);
        if (!isHtmlMode) editor?.commands.focus();
      };
      document.addEventListener('keydown', onKeyDown);
      return () => {
        document.removeEventListener('keydown', onKeyDown);
        unlockBodyScroll();
      };
    }, [isFullscreen, isHtmlMode, editor]);

    if (editor === undefined || editor === null) return null;

    const fullscreenLabel = isFullscreen
      ? (plugins?.inputFullscreen?.labelExit ?? t.fullscreenExit)
      : (plugins?.inputFullscreen?.labelEnter ?? t.fullscreenEnter);

    return (
      <FormField
        label={resolvedLabel}
        className={className}
        description={resolvedDescription}
        errorMessages={resolvedErrorMessages}
        hint={resolvedHint}
        required={resolvedRequired}
        size={resolvedSize}
      >
        <div ref={setInlineHost} className="w-full">
          {isFullscreen && (
            // pengganti setinggi editor supaya form tidak melompat
            <div
              aria-hidden
              className="w-full rounded-xl border border-dashed border-gray-300"
              style={{ height: placeholderHeight }}
            />
          )}
        </div>
        {portalEl !== null &&
          createPortal(
            <>
              {isFullscreen && (
                <>
                  {/* latar modal; z di bawah Modal r-kit (999) supaya modal
                gambar/youtube/HTML dari toolbar tetap di atas */}
                  <div
                    aria-hidden
                    className="animate-modal-fade-in fixed inset-0 z-998 bg-black/50 backdrop-blur-xs"
                    onClick={() => toggleFullscreen(false)}
                  />
                </>
              )}
              <div
                ref={editorBoxRef}
                {...(isFullscreen && {
                  'role': 'dialog',
                  'aria-modal': true,
                  'aria-label': resolvedLabel ?? fullscreenLabel,
                })}
                className={clsx(
                  'flex flex-col rounded-xl border',
                  isFullscreen
                    ? 'animate-modal-scale-in fixed inset-4 z-998 bg-white shadow-xl sm:inset-8'
                    : 'relative z-auto w-full',
                  resolvedErrorMessages !== undefined
                    ? 'border-danger-500'
                    : 'border-gray-300'
                )}
              >
                {/*
                 * mb-30 + spacer -mt-30: margin bawah ikut dihitung saat sticky
                 * dibatasi kotak induknya, jadi toolbar berhenti menempel 120px
                 * sebelum ujung bawah editor (tidak terbawa sampai ke ujung),
                 * sementara isi di bawahnya tetap rapat.
                 */}
                {hasToolbar && (
                  <>
                    <div ref={toolbarSentinelRef} aria-hidden className="h-0" />
                    <div
                      ref={toolbarRef}
                      className={clsx(
                        'sticky top-0 z-1 mb-30 rounded-t-xl border-t bg-white',
                        isToolbarStuck
                          ? 'border-gray-300'
                          : 'border-transparent',
                        toolbarClassName
                      )}
                    >
                      <div // mobile: ikon toolbar dikecilkan ke 16px; kotak tombolnya tetap,
                        // supaya target sentuhnya tidak ikut mengecil
                        className="relative flex min-w-0 items-start border-b border-gray-300 max-sm:[&_svg]:size-4"
                      >
                        {!isToolbarCollapsed &&
                          toolbarRowLines.map((top) => (
                            <span
                              key={top}
                              aria-hidden
                              className="pointer-events-none absolute inset-x-0 h-px bg-gray-300"
                              style={{ top }}
                            />
                          ))}
                        <div
                          ref={setToolbarGroupsEl}
                          className={clsx(
                            'flex min-w-0 flex-1 flex-wrap items-center gap-x-1 gap-y-3 px-2 py-1.5',
                            // jarak antargrup: jarak di awal baris toolbar tidak perlu
                            '[&>[role=group]:first-child>[data-toolbar-gap]]:hidden',
                            isToolbarCollapsed && 'overflow-hidden'
                          )}
                          style={
                            isToolbarCollapsed && toolbarRowHeight !== undefined
                              ? { maxHeight: toolbarRowHeight }
                              : undefined
                          }
                        >
                          {resolvedToolbar.history === true && (
                            <HistoryGroup
                              language={language}
                              disabled={isHtmlMode || resolvedDisabled}
                              editor={editor}
                              labelUndo={toolbarLabels?.undo}
                              labelRedo={toolbarLabels?.redo}
                            />
                          )}
                          {resolvedToolbar?.formatting && (
                            <FormattingGroup
                              language={language}
                              labels={toolbarLabels}
                              disabled={isHtmlMode || resolvedDisabled}
                              editor={editor}
                              paragrapghLabel={
                                plugins?.inputParagraph?.labelParagraph
                              }
                            />
                          )}
                          <AlignmentGroup
                            language={language}
                            labels={toolbarLabels}
                            disabled={isHtmlMode || resolvedDisabled}
                            editor={editor}
                            isAlignmentActive={resolvedToolbar?.alignment}
                            isListActive={resolvedToolbar?.list}
                            labelLeft={plugins?.inputAlignment?.labelLeft}
                            labelRight={plugins?.inputAlignment?.labelRight}
                            labelCenter={plugins?.inputAlignment?.labelCenter}
                            labelJustify={plugins?.inputAlignment?.labelJustify}
                            labelAlignment={
                              plugins?.inputAlignment?.labelAlignment
                            }
                          />
                          {resolvedToolbar?.indent && (
                            <IndentGroup
                              language={language}
                              labels={toolbarLabels}
                              disabled={isHtmlMode || resolvedDisabled}
                              editor={editor}
                            />
                          )}
                          {resolvedToolbar?.insert && (
                            <InsertGroup
                              language={language}
                              labels={toolbarLabels}
                              disabled={isHtmlMode || resolvedDisabled}
                              editor={editor}
                              attachmentField={attachmentField}
                              onDownload={onDownload}
                              insertLinkPlaceholder={
                                plugins?.inputLink?.placeholder
                              }
                              insertYoutube={plugins?.inputYoutube}
                              insertHtml={plugins?.inputHtml}
                              modalImage={plugins?.inputFile}
                            />
                          )}
                          {resolvedToolbar?.table && (
                            <TableGroup
                              language={language}
                              disabled={isHtmlMode || resolvedDisabled}
                              editor={editor}
                              labels={plugins?.inputTable}
                            />
                          )}
                          {resolvedToolbar?.advance && (
                            <AdvanceGroup
                              language={language}
                              editor={editor}
                              labels={toolbarLabels}
                              disabled={resolvedDisabled}
                              onModeChange={async (nextMode) => {
                                if (nextMode) {
                                  await enterHtmlMode();
                                } else {
                                  exitHtmlMode();
                                }
                              }}
                            />
                          )}
                        </div>
                        {toolbarCollapsible && hiddenToolCount > 0 && (
                          <div
                            className="flex shrink-0 items-center py-1.5 pr-2 pl-1"
                            // setinggi baris pertama, supaya tidak ikut memanjang saat
                            // toolbar dibuka beberapa baris
                            style={{ height: toolbarRowHeight }}
                          >
                            <Button
                              type="button"
                              size="sm"
                              variant="outline"
                              color="gray"
                              aria-expanded={isToolbarExpanded}
                              title={
                                isToolbarExpanded
                                  ? (toolbarLabels?.showFewerTools ??
                                    t.showFewerTools)
                                  : (toolbarLabels?.showAllTools ??
                                    t.showAllTools)
                              }
                              aria-label={
                                isToolbarExpanded
                                  ? (toolbarLabels?.showFewerTools ??
                                    t.showFewerTools)
                                  : (toolbarLabels?.showAllTools ??
                                    t.showAllTools)
                              }
                              onClick={() =>
                                setIsToolbarExpanded((prev) => !prev)
                              }
                              className="w-8 px-0"
                            >
                              <Icon
                                name={
                                  isToolbarExpanded
                                    ? 'angle-up-small'
                                    : 'angle-down-small'
                                }
                                size={18}
                              />
                            </Button>
                          </div>
                        )}
                        {fullscreen && (
                          <div
                            className="flex shrink-0 items-center py-1.5 pr-2"
                            style={{ height: toolbarRowHeight }}
                          >
                            <Button
                              type="button"
                              size="sm"
                              variant={isFullscreen ? 'default' : 'outline'}
                              color={isFullscreen ? 'primary' : 'gray'}
                              aria-pressed={isFullscreen}
                              title={fullscreenLabel}
                              aria-label={fullscreenLabel}
                              onClick={() => toggleFullscreen(!isFullscreen)}
                              className="w-8 px-0"
                            >
                              <Icon name="expand" size={18} />
                            </Button>
                          </div>
                        )}
                      </div>
                    </div>

                    {/*
                     * Spacer pengimbang mb-30 toolbar. Ikut disembunyikan kalau
                     * toolbar disembunyikan lewat class `hidden` (ui.toolbarClassName),
                     * kalau tidak isi editor tertarik 120px ke atas.
                     */}
                    <div aria-hidden className="-mt-30 [.hidden+&]:hidden" />
                  </>
                )}

                {/*
                 * Disabled atau `plugins.dragHandle: false`: pegangan drag
                 * disembunyikan, bukan di-unmount.
                 * Plugin drag handle memindahkan elemen ini di DOM, jadi
                 * unmount bikin React gagal removeChild dan seluruh root crash.
                 */}
                <DragHandleComponent
                  editor={editor}
                  className={clsx(
                    'relative z-20',
                    (resolvedDisabled || plugins?.dragHandle === false) &&
                      'hidden!',
                    dragHandleClassName
                  )}
                  {...dragHandleProps}
                >
                  <div className="custom-drag-handle absolute left-0" />
                </DragHandleComponent>

                <CodeMirror
                  value={htmlValue}
                  extensions={[html()]}
                  onChange={(value) => {
                    setHtmlValue(value);
                    if (editor === null) return;
                    // Sinkronkan ke editor + onChange per ketikan, supaya form
                    // yang disimpan selagi masih di mode kode tetap dapat isinya.
                    // emitUpdate false: onUpdate akan menimpa htmlValue dengan
                    // HTML hasil normalisasi dan menggeser kursor CodeMirror.
                    editor.commands.setContent(wrapLooseStyles(value), {
                      emitUpdate: false,
                    });
                    resolvedOnChange?.(editor);
                  }}
                  // disabled: panel kode cuma bisa dibaca
                  editable={!resolvedDisabled}
                  readOnly={resolvedDisabled}
                  theme={dracula}
                  height={isFullscreen ? '100%' : undefined}
                  className={clsx(
                    isHtmlMode ? 'block' : 'hidden',
                    isFullscreen && 'min-h-0 flex-1'
                  )}
                />
                <EditorContent
                  placeholder={resolvedPlaceholder}
                  disabled={resolvedDisabled}
                  editor={editor}
                  style={
                    {
                      '--editor-height': isFullscreen ? '100%' : height === 'fit-content' ? 'fit-content' : `${height}px`, //prettier-ignore
                    } as React.CSSProperties
                  }
                  className={clsx(
                    '*:h-(--editor-height) *:translate-y-1 *:px-5 *:py-2 *:outline-none',
                    textEditorClassName,
                    isHtmlMode && 'hidden',
                    resolvedDisabled && 'cursor-not-allowed opacity-50',
                    isFullscreen
                      ? 'min-h-0 flex-1 overflow-auto'
                      : height === 'fit-content'
                        ? '*:min-h-100'
                        : 'overflow-auto'
                  )}
                />
              </div>
            </>,
            portalEl
          )}
      </FormField>
    );
  }
);

TextEditor.displayName = 'TextEditor';

export { TextEditor };
