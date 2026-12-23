/** Lets the reader switch a cover between the illusion and its explanation. */
export function enableProofs(): void {
  for (const figure of document.querySelectorAll<HTMLElement>('[data-trick]')) {
    const button = figure.querySelector('button');
    const caption = figure.querySelector<HTMLElement>('[data-caption]');
    if (!button || !caption) continue;
    const { claim = '', proof = '' } = caption.dataset;
    button.hidden = false;
    button.addEventListener('click', () => {
      const proven = figure.classList.toggle('proven');
      caption.textContent = proven ? proof : claim;
      button.textContent = proven ? 'Yanılsamaya dön' : 'Hileyi göster';
    });
  }
}
