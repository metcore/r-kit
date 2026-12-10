import { Editor, useEditorState } from '@tiptap/react';
import ToolbarButton from './toolbar-button';
import ToolbarGroup from './toolbar-group';
import { getRKitMessages, type RKitLanguage } from '../../../lib/locale';

interface Props {
  editor: Editor;
  disabled?: boolean;
  labelUndo?: string;
  labelRedo?: string;
  language?: RKitLanguage;
}

export default function HistoryGroup({
  editor,
  disabled = false,
  labelUndo,
  labelRedo,
  language,
}: Props) {
  const t = getRKitMessages(language).textEditor;
  const activeState = useEditorState({
    editor,
    selector: ({ editor }) => ({
      canUndo: editor.can().undo(),
      canRedo: editor.can().redo(),
    }),
  });

  return (
    <ToolbarGroup>
      <ToolbarButton
        title={labelUndo ?? t.undo}
        icon="arrow-back-alt"
        disabled={disabled || !activeState.canUndo}
        onClick={() => editor.chain().focus().undo().run()}
      />
      <ToolbarButton
        title={labelRedo ?? t.redo}
        icon="arrow-forward-alt"
        disabled={disabled || !activeState.canRedo}
        onClick={() => editor.chain().focus().redo().run()}
      />
    </ToolbarGroup>
  );
}
