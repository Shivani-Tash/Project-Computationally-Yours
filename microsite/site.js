const menu = document.querySelector('.menu-toggle');
const navigation = document.querySelector('#navigation');
menu.addEventListener('click', () => {
  const open = menu.getAttribute('aria-expanded') !== 'true';
  menu.setAttribute('aria-expanded', String(open));
  navigation.classList.toggle('is-open', open);
});
navigation.addEventListener('click', event => {
  if (event.target.closest('a')) {
    menu.setAttribute('aria-expanded', 'false');
    navigation.classList.remove('is-open');
  }
});

const viewer = document.querySelector('.art-viewer');
const viewerImage = viewer.querySelector('img');
document.querySelectorAll('.gallery-item').forEach(button => {
  button.addEventListener('click', () => {
    const image = button.querySelector('img');
    viewerImage.src = image.src;
    viewerImage.alt = image.alt;
    viewer.showModal();
  });
});
viewer.querySelector('.viewer-close').addEventListener('click', () => viewer.close());
viewer.addEventListener('click', event => {
  if (event.target === viewer) viewer.close();
});
