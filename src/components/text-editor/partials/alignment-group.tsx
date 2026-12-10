import { Editor, useEditorState } from '@tiptap/react';
import { Dropdown, DropdownContent, DropdownTrigger } from '../../dropdown';
import { Icon, type IconNameProps } from '../../icons';
import type {
  BaseInputAlignment,
  TextAlignValue,
  ToolbarLabels,
} from '../type';
import SelectItem from './select-item';
import ToolbarButton from './toolbar-button';
import ToolbarGroup from './toolbar-group';
import { getRKitMessages, type RKitLanguage } from '../../../lib/locale';

interface Alignment {
  label?: string;
  align: TextAlignValue;
  icon: IconNameProps;
}

interface Props extends BaseInputAlignment {
  editor: Editor;
  labels?: ToolbarLabels;
  disabled?: boolean;
  isAlignmentActive?: boolean;
  isListActive?: boolean;
  language?: RKitLanguage;
}

export default function AlignmentGroup({
  editor,
  disabled = false,
  isAlignmentActive = true,
  isListActive = true,
  labelCenter,
  labelJustify,
  labelLeft,
  labelRight,
  labelAlignment,
  labels,
  language,
}: Props) {
  const t = getRKitMessages(language).textEditor;
  // Tanpa `language`, label item tetap nilai mentahnya ('left', 'center', ...)
  const langLabel = (label: string) => (language ? label : undefined);
  const activeState = useEditorState({
    editor,
    selector: ({ editor }) => ({
      left: editor.isActive({ textAlign: 'left' }),
      center: editor.isActive({ textAlign: 'center' }),
      right: editor.isActive({ textAlign: 'right' }),
      justify: editor.isActive({ textAlign: 'justify' }),
      isInYoutube: editor.isActive('youtubeNode'),
      ul: editor.isActive('bulletList'),
      ol: editor.isActive('orderedList'),
      isInImage: editor.isActive('image'),
    }),
  });

  const alignments: Alignment[] = [
    {
      align: 'left',
      icon: 'align-left',
      label: labelLeft ?? langLabel(t.alignLeft),
    },
    {
      align: 'center',
      icon: 'align-center',
      label: labelCenter ?? langLabel(t.alignCenter),
    },
    {
      align: 'justify',
      icon: 'align-justify',
      label: labelJustify ?? langLabel(t.alignJustify),
    },
    {
      align: 'right',
      icon: 'align-right',
      label: labelRight ?? langLabel(t.alignRight),
    },
  ];

  const getIcon = (state: typeof activeState) => {
    if (state.left) return 'align-left';
    if (state.center) return 'align-center';
    if (state.justify) return 'align-justify';
    if (state.right) return 'align-right';
    return 'align-left';
  };

  return (
    <ToolbarGroup>
      {isAlignmentActive && (
        <Dropdown>
          <DropdownTrigger
            className="cursor-pointer outline-none"
            disabled={disabled}
          >
            <div
              title={labelAlignment ?? t.alignment}
              className="flex items-center gap-1 rounded-lg border border-gray-300 p-2"
            >
              <Icon
                name={getIcon(activeState)}
                size={20}
                className="text-gray-900"
              />
              <Icon name="angle-down-small" size={18} />
            </div>
          </DropdownTrigger>
          <DropdownContent sideOffset={3} className="p-1" align="start">
            {alignments.map((item, index) => (
              <SelectItem
                key={index}
                label={item?.label ?? item.align}
                icon={item.icon}
                active={activeState[item.align]}
                onClick={() =>
                  editor.chain().focus().setTextAlign(item.align).run()
                }
              />
            ))}
          </DropdownContent>
        </Dropdown>
      )}

      {isListActive && (
        <>
          <ToolbarButton
            title={labels?.bulletList ?? t.bulletList}
            icon="dot-points"
            active={activeState.ul}
            onClick={() => editor.chain().focus().toggleBulletList().run()}
            disabled={
              disabled || activeState.isInYoutube || activeState.isInImage
            }
          />
          <ToolbarButton
            title={labels?.numbering ?? t.numbering}
            icon="dot-number"
            active={activeState.ol}
            onClick={() => editor.chain().focus().toggleOrderedList().run()}
            disabled={
              disabled || activeState.isInYoutube || activeState.isInImage
            }
          />
        </>
      )}
    </ToolbarGroup>
  );
}
