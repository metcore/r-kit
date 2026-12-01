import { Editor, useEditorState } from '@tiptap/react';
import { useEffect, useState } from 'react';
import { ButtonIcon } from '../../button-icon';
import { Dropdown, DropdownContent, DropdownTrigger } from '../../dropdown';
import { Icon } from '../../icons';
import { Input } from '../../input';
import { Kbd } from '../../kbd';
import { HTML_BLOCK_EDIT_EVENT } from '../extension/html-block-node';
import objectfitOptions from '../constants/object-fit-options';
import toEmbedUrl from '../helpers/yt-url-to-embed';
import useLinkHandler from '../hooks/use-link-handler';
import type {
  AttachmentField,
  BaseInputFile,
  BaseInputHtml,
  BaseInputYoutube,
} from '../type';
import ModalInsertHtml from './modal-insert-html';
import ModalInsertImage from './modal-insert-image';
import ModalInsertYoutube from './modal-insert-youtube';
import ToolbarButton from './toolbar-button';
import ToolbarGroup from './toolbar-group';

interface Props {
  editor: Editor;
  disabled?: boolean;
  attachmentField?: AttachmentField;
  onDownload?: (data: { src?: string; name?: string }) => void;
  insertLinkPlaceholder?: string;
  insertYoutube?: BaseInputYoutube;
  modalImage?: BaseInputFile;
  insertHtml?: BaseInputHtml;
}

export function InsertGroup({
  editor,
  disabled = false,
  attachmentField,
  insertLinkPlaceholder,
  onDownload,
  modalImage,
  insertYoutube,
  insertHtml,
}: Props) {
  const [isModalImageOpen, setIsModalImageOpen] = useState(false);
  const [isModalYoutubeOpen, setIsModalYoutubeOpen] = useState(false);
  const [isModalHtmlOpen, setIsModalHtmlOpen] = useState(false);
  // isi blok HTML yang sedang diedit; undefined = sisipkan blok baru
  const [editingHtml, setEditingHtml] = useState<string>();

  const { isLink, isInYoutube, isInImage, isInHtmlBlock } = useEditorState({
    editor,
    selector: ({ editor }) => ({
      isLink: editor.isActive('link'),
      isInYoutube: editor.isActive('youtubeNode'),
      isInImage: editor.isActive('image'),
      isInHtmlBlock: editor.isActive('htmlBlock'),
    }),
  });

  const openHtmlModal = () => {
    setEditingHtml(
      editor.isActive('htmlBlock')
        ? (editor.getAttributes('htmlBlock')['html'] as string)
        : undefined
    );
    setIsModalHtmlOpen(true);
  };

  // klik dua kali di blok HTML (NodeView) membuka modal edit
  useEffect(() => {
    const dom = editor.view.dom;
    const onEdit = () => {
      if (disabled) return;
      setEditingHtml(editor.getAttributes('htmlBlock')['html'] as string);
      setIsModalHtmlOpen(true);
    };
    dom.addEventListener(HTML_BLOCK_EDIT_EVENT, onEdit);
    return () => dom.removeEventListener(HTML_BLOCK_EDIT_EVENT, onEdit);
  }, [editor, disabled]);

  const {
    applyLink,
    handleOpen,
    isLinkOpen,
    openLink,
    removeLink,
    setUrl,
    url,
    setIsLinkOpen,
  } = useLinkHandler({ editor });

  return (
    <ToolbarGroup>
      {/* link insert */}
      <Dropdown onOpenChange={handleOpen} open={isLinkOpen}>
        <DropdownTrigger asChild>
          <div>
            <ToolbarButton
              title="Insert Link"
              icon="link"
              active={isLink}
              disabled={disabled}
            />
          </div>
        </DropdownTrigger>
        <DropdownContent sideOffset={2} className="z-20">
          <div className="flex items-center gap-2">
            <Input
              mergedAddon
              rightAddonClassName="pl-0!"
              value={url}
              onChange={(e) => setUrl(e.target.value)}
              placeholder={insertLinkPlaceholder ?? 'Paste URL here...'}
              onKeyDown={(e) => {
                if (e.key === 'Enter') {
                  e.preventDefault();
                  applyLink();
                  setIsLinkOpen(false);
                }
              }}
              rightAddon={
                <button type="button" onClick={applyLink}>
                  <Kbd size="sm">
                    <Icon name="arrow-turn-down-left" size={12} />
                  </Kbd>
                </button>
              }
            />
            <ButtonIcon
              icon="trash-regular"
              variant="outline"
              onClick={removeLink}
              type="button"
              color="danger"
              className="rounded-lg"
            />
            <ButtonIcon
              icon="arrow-export"
              variant="outline"
              onClick={openLink}
              type="button"
              color="primary"
              className="rounded-lg"
            />
          </div>
        </DropdownContent>
      </Dropdown>

      {/* image */}
      <ToolbarButton
        disabled={disabled}
        title="Image"
        icon="image"
        active={isInImage}
        onClick={() => setIsModalImageOpen(true)}
      />

      {/* youtube */}
      <ToolbarButton
        disabled={disabled}
        title="Insert youtube"
        icon="youtube"
        active={isInYoutube}
        onClick={() => setIsModalYoutubeOpen(true)}
      />

      {/* html block */}
      <ToolbarButton
        disabled={disabled}
        title="Insert HTML"
        icon="code"
        active={isInHtmlBlock}
        onClick={openHtmlModal}
      />

      <ModalInsertHtml
        isOpen={isModalHtmlOpen}
        onClose={setIsModalHtmlOpen}
        initialValue={editingHtml}
        modal={insertHtml?.modal}
        hint={insertHtml?.hint}
        onSubmit={(html) => {
          const chain = editor.chain().focus();
          if (editingHtml !== undefined && editor.isActive('htmlBlock')) {
            chain.updateHtmlBlock(html).run();
          } else {
            chain.insertHtmlBlock(html).run();
          }
          setIsModalHtmlOpen(false);
        }}
      />

      <ModalInsertYoutube
        isOpen={isModalYoutubeOpen}
        onClose={setIsModalYoutubeOpen}
        height={insertYoutube?.height}
        width={insertYoutube?.width}
        labelPreviewTitle={insertYoutube?.labelPreviewTitle}
        modal={insertYoutube?.modal}
        initialValues={
          isInYoutube
            ? {
                url: editor.getAttributes('youtubeNode')['src'] as string,
                size: {
                  width: editor.getAttributes('youtubeNode')['width'] as number,
                  height: editor.getAttributes('youtubeNode')[
                    'height'
                  ] as number,
                },
              }
            : undefined
        }
        onSubmit={(form) => {
          if (form?.url === undefined) return;

          editor
            .chain()
            .focus()
            .insertYoutube({
              src: toEmbedUrl(form?.url) ?? '',
              width: form?.size?.width ?? 650,
              height: form?.size?.height ?? 350,
            })
            .run();

          setIsModalYoutubeOpen(false);
        }}
      />

      <ModalInsertImage
        isOpen={isModalImageOpen}
        onClose={setIsModalImageOpen}
        attachmentField={attachmentField}
        modal={modalImage?.modal}
        imageDetail={modalImage?.imageDetail}
        link={modalImage?.link}
        upload={modalImage?.upload}
        initialValues={
          isInImage
            ? {
                image: {
                  source: editor.getAttributes('image')['src'] as string,
                  altText: editor.getAttributes('image')['alt'] as string,
                  width: editor.getAttributes('image')['width'] as string,
                  height: editor.getAttributes('image')['height'] as string,
                  objectFit: {
                    label:
                      objectfitOptions.find(
                        (objectFit) =>
                          objectFit.value ===
                          editor.getAttributes('image')['objectFit']
                      )?.label ?? 'Contain (No Cropping)',
                    value: editor.getAttributes('image')['objectFit'] as string,
                  },
                },
                url: {
                  source: editor.getAttributes('image')['url'] as string,
                  target: {
                    label:
                      editor.getAttributes('image')['urlTarget'] === '_blank'
                        ? 'New Tab'
                        : 'Current Tab',
                    value: editor.getAttributes('image')['urlTarget'] as string,
                  },
                },
              }
            : undefined
        }
        onSubmit={(form) => {
          if (!form) return;
          editor
            ?.chain()
            .focus()
            .insertImage({
              src: form.image.source,
              alt: form.image.altText,
              width: Number(form.image.width),
              height: Number(form.image.height),
              objectFit: String(form.image.objectFit?.value ?? 'contain'),
              url: form.url?.source ?? null,
              urlTarget: (form.url?.target?.value as string) ?? '_self',
            })
            .run();
        }}
        onDownload={onDownload}
      />
    </ToolbarGroup>
  );
}
