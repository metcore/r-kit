import { AllSelection } from '@tiptap/pm/state';
import { type EditorView } from '@tiptap/pm/view';

export default function handleSelectAll(
  view: EditorView,
  event: KeyboardEvent
) {
  if ((event.metaKey || event.ctrlKey) && event.key === 'a') {
    event.preventDefault();
    const { state, dispatch } = view;
    dispatch(state.tr.setSelection(new AllSelection(state.doc)));
    return true;
  }
  return false;
}
