/* Content protection (theme settings > Content protection). Loaded by layout/theme.liquid only when the setting is
   on, and never in the theme editor. It blocks the right-click menu and the start of a text selection anywhere except
   in form fields (inputs, text areas, selects, contenteditable), and stops images from being dragged out of the page.
   The matching CSS (body.nc-protect, assets/base.css) turns off selection and the iOS long-press menu.
   It deters casual copying only: it is not a security measure, and keyboard navigation is untouched. */
(() => {
  const EDITABLE = 'input, textarea, select, [contenteditable]:not([contenteditable="false"])';

  const isEditable = (target) => {
    const el = target && target.nodeType === 1 ? target : target && target.parentElement;
    return Boolean(el && el.closest(EDITABLE));
  };

  document.addEventListener('contextmenu', (event) => {
    if (!isEditable(event.target)) event.preventDefault();
  });

  document.addEventListener('selectstart', (event) => {
    if (!isEditable(event.target)) event.preventDefault();
  });

  document.addEventListener('dragstart', (event) => {
    const el = event.target;
    if (el && el.nodeType === 1 && el.matches('img, picture, video, svg')) event.preventDefault();
  });
})();
