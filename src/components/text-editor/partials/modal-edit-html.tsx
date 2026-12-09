import { html } from '@codemirror/lang-html';
import { dracula } from '@uiw/codemirror-theme-dracula';
import CodeMirror from '@uiw/react-codemirror';
import { useEffect, useState } from 'react';
import { Button } from '../../button';
import { ButtonIcon } from '../../button-icon';
import { Kbd } from '../../kbd';
import { Modal, ModalBody, ModalFooter, ModalHeader } from '../../modal';
import { Text } from '../../text/text';
import type { BaseInputHtml } from '../type';
import { getRKitMessages, type RKitLanguage } from '../../../lib/locale';

interface Props extends BaseInputHtml {
  isOpen: boolean;
  onClose: (open: boolean) => void;
  onSubmit: (html: string) => void;
  /** Isi blok HTML yang sedang diedit. */
  initialValue?: string;
  language?: RKitLanguage;
}

/** Modal edit isi Blok HTML; dibuka dengan klik dua kali di blok. */
export default function ModalEditHtml({
  isOpen,
  onClose,
  onSubmit,
  initialValue,
  modal,
  hint,
  language,
}: Props) {
  const t = getRKitMessages(language).textEditor;
  const [value, setValue] = useState('');

  useEffect(() => {
    if (isOpen) setValue(initialValue ?? '');
  }, [isOpen, initialValue]);

  return (
    <Modal
      isOpen={isOpen}
      onClose={() => onClose(false)}
      closable={false}
      size="lg"
    >
      <form
        onSubmit={(e) => {
          e.preventDefault();
          e.stopPropagation();
          if (value.trim() === '') return;
          onSubmit(value);
        }}
        onKeyDown={(e) => {
          if (e.key === 'Escape') onClose(false);
        }}
        // hanya ModalBody yang menggulir; header/footer tetap
        className="flex min-h-0 flex-1 flex-col"
      >
        <ModalHeader className="flex-row! items-center justify-between border-b border-gray-200">
          <Text variant="t1" weight="medium" className="mb-0! text-gray-900">
            {modal?.title ?? t.editHtml}
          </Text>
          <div className="flex items-center">
            <Kbd>ESC</Kbd>
            <ButtonIcon
              icon="times"
              variant={'tertiary'}
              onClick={() => onClose(false)}
              type="button"
            />
          </div>
        </ModalHeader>

        <ModalBody className="space-y-2 pb-5">
          <Text variant="t2" className="text-gray-600">
            {hint ?? t.htmlHint}
          </Text>
          <CodeMirror
            value={value}
            onChange={setValue}
            extensions={[html()]}
            theme={dracula}
            height="360px"
            className="overflow-hidden rounded-lg text-sm"
          />
        </ModalBody>

        <ModalFooter className="flex items-center justify-end">
          <Button
            variant={'outline'}
            color="danger"
            type="button"
            onClick={() => onClose(false)}
          >
            {modal?.labelButtonCancel ?? t.cancel}
          </Button>
          <Button color="primary" disabled={value.trim() === ''}>
            {modal?.labelButtonSave ?? t.save}
          </Button>
        </ModalFooter>
      </form>
    </Modal>
  );
}
