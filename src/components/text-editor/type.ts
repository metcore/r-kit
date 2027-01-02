import type { DragHandleProps } from '@tiptap/extension-drag-handle-react';
import type { IconNameProps } from '../icons';
import { Editor } from '@tiptap/core';
import type { SelectOption } from '../select/type';
import type { FileItem, UploadConfig, UploadedFile } from '../input-file';
import type { RKitLanguage } from '../../lib/locale';

export interface TextEditorProps {
  label?: string;
  description?: string;
  hint?: string;
  required?: boolean;
  errorMessages?: string | string[];
  size?: 'sm' | 'md' | 'lg';
  height?: 'fit-content' | number;
  /**
   * Toolbar dilipat jadi satu baris; grup yang tidak muat disembunyikan
   * dan bisa dibuka lewat tombol di ujung toolbar. Bawaannya `true`.
   */
  toolbarCollapsible?: boolean;
  /**
   * Tombol layar penuh di ujung kanan toolbar. Bawaannya `true`; `false`
   * menyembunyikan tombolnya.
   */
  fullscreen?: boolean;
  /** Dipanggil saat editor masuk/keluar layar penuh. */
  onFullscreenChange?: (isFullscreen: boolean) => void;
  disabled?: boolean;
  value?: string;
  placeholder?: string;
  onChange?: (value: Editor) => void;
  /**
   * Dipanggil sekali saat instance editor siap.
   * Berguna untuk menyimpan instance editor di state parent,
   * misalnya untuk menyisipkan konten dari tombol di luar editor.
   */
  onCreate?: (editor: Editor) => void;
  plugins?: Plugins;
  language?: RKitLanguage;

  /**
   * @deprecated Use top-level `size` & `disabled` instead
   */
  ui?: {
    className?: string;
    toolbarClassName?: string;
    dragHandleClassName?: string;
    textEditorClassName?: string;
    size?: 'sm' | 'md' | 'lg';
    disabled?: boolean;
  };

  /**
   * @deprecated Use top-level `field` instead
   */
  field?: {
    label?: string;
    description?: string;
    hint?: string;
    required?: boolean;
    errorMessages?: string | string[];
  };

  /**
   * @deprecated Use top-level `value`, `placeholder` & `onChange` instead
   */
  editor?: {
    value?: string;
    placeholder?: string;
    onChange?: (value: Editor) => void;
    dragHandleProps?: Omit<DragHandleProps, 'editor'>;
    attachmentField?: AttachmentField;
  };

  /**
   * @deprecated Use top-level plugis?.toolbar instead
   */
  toolbar?: BaseToolbar;

  onDownload?: (data: { src?: string; name?: string }) => void | Promise<void>;
}

export interface TextEditorRef {
  /** Instance tiptap editor, `null` selama editor belum siap. */
  editor: Editor | null;
  /** Fokuskan editor ke posisi kursor terakhir. */
  focus: () => void;
  /** Sisipkan teks polos pada posisi kursor terakhir. */
  insertText: (text: string) => void;
  /** Sisipkan konten (HTML / JSON node tiptap) pada posisi kursor terakhir. */
  insertContent: (content: Parameters<Editor['commands']['insertContent']>[0]) => void; //prettier-ignore
}

export type BaseModal = {
  title?: string;
  labelButtonSave?: string;
  labelButtonCancel?: string;
};

export type BaseToolbar = {
  /** Tombol undo/redo di awal toolbar. Bawaan `true`. */
  history?: boolean;
  formatting?: boolean;
  alignment?: boolean;
  list?: boolean;
  insert?: boolean;
  table?: boolean;
  indent?: boolean;
  advance?: boolean;
};

export type BaseInput = {
  label?: string;
  placeholder?: string;
};

export type BaseImageDetail = {
  label?: string;
  uri?: BaseInput;
  altText?: BaseInput;
  width?: BaseInput;
  height?: BaseInput;
  objectFit?: BaseInput;
};

export type BaseInputLink = {
  label?: string;
  url?: BaseInput;
  target?: BaseInput;
};

export type BaseUploadConfig = UploadConfig & {
  maxSize?: number;
  accept?: string;
};

export type BaseUpload = {
  label?: string;
  hint?: string;
  labelButtonChooseFile?: string;
  config: BaseUploadConfig;
};

export type BaseInputFile = {
  modal?: BaseModal;
  imageDetail?: BaseImageDetail;
  link?: BaseInputLink;
  upload?: BaseUpload;
};

export type BaseInputYoutube = {
  modal?: BaseModal;
  url?: BaseInput;
  width?: BaseInput;
  height?: BaseInput;
  labelPreviewTitle?: string;
};

export type BaseInputHtml = {
  modal?: BaseModal;
  /** Keterangan di atas kolom kode modal blok HTML. */
  hint?: string;
  /**
   * Tooltip saat kursor di atas blok HTML. Bawaan: "Double-click to edit
   * HTML". String kosong menghilangkan tooltip.
   */
  tooltip?: string;
};

export type BaseInputParagraph = {
  labelParagraph?: string;
};

export type BaseInputAlignment = {
  /** Tooltip tombol pemicu menu perataan. Bawaan: "Alignment". */
  labelAlignment?: string;
  labelLeft?: string;
  labelRight?: string;
  labelCenter?: string;
  labelJustify?: string;
};

export type BaseInputTable = {
  /** Tooltip tombol pemicu menu tabel. Bawaan: "Table". */
  labelTable?: string;
  labelAddTable?: string;
  labelHeaderCell?: string;
  labelMergeCell?: string;
  labelNoBorder?: string;
  labelDeleteTable?: string;
  labelInsertRow?: string;
  labelDeleteRow?: string;
  labelInsertColumn?: string;
  labelDeleteColumn?: string;
};

/** Tooltip tombol-tombol toolbar TextEditor. Yang tidak diisi memakai teks bawaan `language`. */
export type ToolbarLabels = {
  undo?: string;
  redo?: string;
  fontSize?: string;
  heading?: string;
  bold?: string;
  italic?: string;
  underline?: string;
  lineHeight?: string;
  strike?: string;
  horizontalLine?: string;
  blockquote?: string;
  subscript?: string;
  bulletList?: string;
  numbering?: string;
  increaseIndent?: string;
  decreaseIndent?: string;
  insertLink?: string;
  image?: string;
  insertYoutube?: string;
  editHtml?: string;
  /** Tombol pelipat toolbar saat terlipat. Bawaan: "Show all tools". */
  showAllTools?: string;
  /** Tombol pelipat toolbar saat terbuka. Bawaan: "Show fewer tools". */
  showFewerTools?: string;
};

export type Plugins = {
  /** Mengganti tooltip tombol toolbar, mis. untuk UI berbahasa Indonesia. */
  toolbarLabels?: ToolbarLabels;
  /**
   * Grup tombol yang tampil di toolbar. `false` menghilangkan toolbar
   * seluruhnya; begitu juga kalau semua grupnya dimatikan.
   */
  showToolbar?: BaseToolbar | false;
  /**
   * `false` menyembunyikan ikon drag di samping blok, mis. untuk catatan
   * singkat. Bawaan: tampil (selalu tersembunyi saat `disabled`).
   */
  dragHandle?: boolean;
  inputFile?: BaseInputFile;
  inputYoutube?: BaseInputYoutube;
  inputHtml?: BaseInputHtml;
  inputParagraph?: BaseInputParagraph;
  inputAlignment?: BaseInputAlignment;
  inputTable?: BaseInputTable;
  inputLink?: {
    placeholder?: string;
  };
  inputFullscreen?: {
    /** Bawaan: "Layar penuh". */
    labelEnter?: string;
    /** Bawaan: "Keluar layar penuh". */
    labelExit?: string;
  };
};

export interface ToolbarButtonProps {
  icon?: IconNameProps;
  iconSize?: number;
  active?: boolean;
  disabled?: boolean;
  onClick?: () => void;
  title: string;
  children?: React.ReactNode;
  className?: string;
}

export type HeadingLevel = 1 | 2 | 3 | 4 | 5 | 6;

export type TextAlignValue = 'left' | 'center' | 'right' | 'justify';

export type ListItemType = 'listItem' | 'taskItem';

export interface ImageForm {
  url: {
    source: string | null;
    target: SelectOption | null;
  } | null;
  image: {
    source: string;
    altText: string;
    objectFit: SelectOption;
    width: string;
    height: string;
  };
}

export interface ColorPickerButtonProps {
  icon: IconNameProps;
  color: string;
  disabled?: boolean;
  onChange: (color: string) => void;
}

export interface TableAction {
  icon: IconNameProps;
  onClick: () => void;
  title: string;
  disabled?: boolean;
  requiresTable: boolean;
  active?: boolean;
  disabledByMap?: boolean;
}

export interface AttachmentField {
  multiple?: boolean;
  value?: FileItem[];
  onChange?: (files: FileItem[]) => void;
  uploadConfig?: UploadConfig;
  onUploadSuccess?: (file: UploadedFile<unknown>[]) => void;
  label: string;
  accept: string; // e.g = ".pdf,.png,.jpg,.jpeg" atau "image/*"
  hint: string;
  maxSize?: number;
  variant?: 'medium' | 'large' | 'primary' | 'secondary' | 'gray';
  extractUploadResult: (results: UploadedFile<unknown>[]) => {
    url: string;
    altText: string;
  };
}
