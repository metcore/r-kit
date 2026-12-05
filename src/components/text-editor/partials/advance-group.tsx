import ToolbarButton from './toolbar-button';
import { Editor } from '@tiptap/react';
import ToolbarGroup from './toolbar-group';
import { useState } from 'react';

export default function AdvanceGroup({
  onModeChange,
  disabled = false,
}: {
  editor: Editor;
  onModeChange: (isHtmlMode: boolean) => void;
  disabled?: boolean;
}) {
  const [isHtmlMode, setIsHtmlMode] = useState(false);
  return (
    <ToolbarGroup>
      <ToolbarButton
        title="Edit HTML"
        icon="code"
        active={isHtmlMode}
        disabled={disabled}
        // Ganti mode hanya dari klik. Dulu lewat useEffect, sehingga saat
        // mount (dan putaran kedua StrictMode) keluar mode kode jalan dan
        // menimpa isi editor dengan panel kode yang masih kosong.
        onClick={() => {
          const next = !isHtmlMode;
          setIsHtmlMode(next);
          onModeChange(next);
        }}
      />
    </ToolbarGroup>
  );
}
