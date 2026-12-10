import { Editor, useEditorState } from '@tiptap/react';
import clsx from 'clsx';
import { Dropdown, DropdownContent, DropdownTrigger } from '../../dropdown';
import { Icon } from '../../icons';
import type { BaseInputTable, TableAction } from '../type';
import SelectItem from './select-item';
import ToolbarGroup from './toolbar-group';
import { getRKitMessages, type RKitLanguage } from '../../../lib/locale';

export default function TableGroup({
  editor,
  disabled = false,
  labels,
  language,
}: {
  editor: Editor;
  disabled?: boolean;
  labels?: BaseInputTable;
  language?: RKitLanguage;
}) {
  const t = getRKitMessages(language).textEditor;
  const activeState = useEditorState({
    editor,
    selector: ({ editor }) => ({
      isInYoutube: editor.isActive('youtubeNode'),
      isInTable: editor.isActive('table'),
      isInHeader: editor.isActive('tableHeader'),
      isBordered: editor.isActive('table') && editor.getAttributes('table')['bordered'] !== 'false', //prettier-ignore
      isInImage: editor.isActive('image'),
      isMerged: (() => {
        const { selection } = editor.state;
        const cell = selection.$anchor.node(-1);
        return (
          (cell?.attrs?.colspan ?? 1) > 1 || (cell?.attrs?.rowspan ?? 1) > 1
        );
      })(),
    }),
  });

  const mainActions: TableAction[] = [
    {
      title: labels?.labelAddTable ?? t.table.addTable,
      icon: 'table',
      onClick: () =>
        editor
          .chain()
          .focus()
          .insertTable({ rows: 3, cols: 3, withHeaderRow: true })
          .run(),
      requiresTable: false,
      disabled,
    },
    {
      title: labels?.labelHeaderCell ?? t.table.headerCell,
      icon: 'table-header-cell',
      active: activeState.isInHeader,
      onClick: () => editor.chain().focus().toggleHeaderCell().run(),
      requiresTable: true,
      disabled,
    },
    {
      title: labels?.labelMergeCell ?? t.table.mergeCell,
      icon: 'table-merge-cell',
      active: activeState.isMerged,
      onClick: () => editor.chain().focus().mergeOrSplit().run(),
      requiresTable: true,
      disabled,
    },
    {
      title: labels?.labelNoBorder ?? t.table.noBorder,
      icon: 'table-no-border',
      active: !activeState.isBordered && activeState.isInTable,
      onClick: () => editor.chain().focus().toggleTableBorder().run(),
      requiresTable: true,
      disabled,
    },
    {
      title: labels?.labelDeleteTable ?? t.table.deleteTable,
      icon: 'table-delete',
      active: false,
      onClick: () => editor.chain().focus().deleteTable().run(),
      requiresTable: true,
      disabled,
    },
  ];

  const rowActions: TableAction[] = [
    {
      title: labels?.labelInsertRow ?? t.table.insertRow,
      icon: 'table-add-row',
      onClick: () => editor.chain().focus().addRowAfter().run(),
      requiresTable: true,
      disabled,
    },
    {
      title: labels?.labelDeleteRow ?? t.table.deleteRow,
      icon: 'table-delete-row',
      onClick: () => editor.chain().focus().deleteRow().run(),
      requiresTable: true,
      disabled,
    },
  ];

  const columnActions: TableAction[] = [
    {
      title: labels?.labelInsertColumn ?? t.table.insertColumn,
      icon: 'table-add-column',
      onClick: () => editor.chain().focus().addColumnAfter().run(),
      requiresTable: true,
      disabled,
    },
    {
      title: labels?.labelDeleteColumn ?? t.table.deleteColumn,
      icon: 'table-delete-column',
      onClick: () => editor.chain().focus().deleteColumn().run(),
      requiresTable: true,
      disabled,
    },
  ];

  return (
    <ToolbarGroup>
      <Dropdown>
        <DropdownTrigger
          className="cursor-pointer outline-none"
          disabled={
            disabled || activeState.isInYoutube || activeState.isInImage
          }
        >
          <div
            title={labels?.labelTable ?? t.table.trigger}
            className={clsx(
              'flex items-center gap-1 rounded-lg border border-gray-300 p-2',
              activeState.isInTable && 'bg-primary-1000',
              (disabled || activeState.isInYoutube || activeState.isInImage) &&
                'opacity-50'
            )}
          >
            <Icon
              name="table"
              size={18}
              className={clsx(
                activeState.isInTable ? 'text-white' : 'text-gray-900'
              )}
            />

            <Icon
              name="angle-down-small"
              size={17}
              className={clsx(
                activeState.isInTable ? 'text-white' : 'text-gray-900'
              )}
            />
          </div>
        </DropdownTrigger>
        <DropdownContent sideOffset={3} className="rounded-lg p-1" align="end">
          {mainActions.map((action, index) => (
            <SelectItem
              key={index}
              label={action.title}
              icon={action.icon}
              active={Boolean(action.active)}
              onClick={() => action.onClick()}
              disabled={
                Boolean(action.disabled) ||
                (action.requiresTable && !activeState.isInTable)
              }
            />
          ))}

          <div className="h-px w-full bg-gray-200" />

          {rowActions.map((action, index) => (
            <SelectItem
              key={index}
              label={action.title}
              icon={action.icon}
              active={Boolean(action.active)}
              onClick={() => action.onClick()}
              disabled={
                Boolean(action.disabled) ||
                (action.requiresTable && !activeState.isInTable)
              }
            />
          ))}

          <div className="h-px w-full bg-gray-200" />

          {columnActions.map((action, index) => (
            <SelectItem
              key={index}
              label={action.title}
              icon={action.icon}
              active={Boolean(action.active)}
              onClick={() => action.onClick()}
              disabled={
                Boolean(action.disabled) ||
                (action.requiresTable && !activeState.isInTable)
              }
            />
          ))}
        </DropdownContent>
      </Dropdown>
    </ToolbarGroup>
  );
}
