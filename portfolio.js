const menu = document.querySelector('.menu-toggle');
const navigation = document.querySelector('#navigation');
const links = [...navigation.querySelectorAll('a')];
const sections = links.map(link => document.querySelector(link.hash));

function toggleMenu(open) {
  if (menu.getAttribute('aria-expanded') === String(open)) return;
  menu.setAttribute('aria-expanded', String(open));
  menu.querySelector('use').setAttribute('href', open ? '#close' : '#menu');
}

menu.hidden = false;
menu.addEventListener('click', () => toggleMenu(menu.getAttribute('aria-expanded') !== 'true'));
document.addEventListener('click', event => {
  if (!menu.contains(event.target)) toggleMenu(false);
});
document.addEventListener('keydown', event => {
  if (event.key === 'Escape' && menu.getAttribute('aria-expanded') === 'true') {
    toggleMenu(false);
    menu.focus();
  }
});
document.addEventListener('focusin', event => {
  if (!event.target.closest('.masthead')) toggleMenu(false);
});

let currentLink;
function highlightSection() {
  const atEnd = window.scrollY + window.innerHeight >= document.documentElement.scrollHeight - 2;
  let index = 0;
  sections.forEach((section, i) => {
    if (section.getBoundingClientRect().top <= Math.max(90, window.innerHeight * .25)) index = i;
  });
  if (atEnd) {
    // On tall screens multiple destinations can share the last scroll position.
    const target = links.findIndex(link => link.hash === location.hash);
    index = target >= index ? target : links.length - 1;
  }
  if (links[index] === currentLink) return;
  links.forEach(link => link.removeAttribute('aria-current'));
  currentLink = links[index];
  currentLink.setAttribute('aria-current', 'location');
}

highlightSection();
window.addEventListener('scroll', highlightSection, { passive: true });
window.addEventListener('resize', highlightSection);
window.addEventListener('hashchange', highlightSection);

const filters = document.querySelector('.filters');
const projects = document.querySelectorAll('.projects article');
filters.hidden = false;
filters.addEventListener('click', event => {
  const selection = event.target.closest('button');
  if (!selection) return;
  const sector = selection.dataset.filter;
  filters.querySelectorAll('button').forEach(button => button.setAttribute('aria-pressed', String(button === selection)));
  for (const card of projects) card.hidden = sector !== 'all' && card.dataset.sector !== sector;
  highlightSection();
});

// Without native dialog support, the full project text stays in the page.
const dialog = document.querySelector('#project');
if (typeof dialog.showModal === 'function') {
  const content = dialog.querySelector('.project-content');
  for (const card of projects) {
    const body = card.querySelector('.project-body');
    const title = body.querySelector('h3');
    const button = document.createElement('button');
    button.type = 'button';
    button.setAttribute('aria-haspopup', 'dialog');
    button.textContent = title.textContent;
    button.insertAdjacentHTML('beforeend', '<svg aria-hidden="true"><use href="#external"/></svg>');
    button.addEventListener('click', () => {
      const heading = document.createElement('h3');
      heading.id = 'project-title';
      heading.textContent = title.textContent;
      const description = body.querySelectorAll('p, .tags, .details');
      content.replaceChildren(heading, ...Array.from(description, el => el.cloneNode(true)));
      dialog.showModal();
      content.scrollTop = 0;
    });
    title.replaceChildren(button);
  }
  document.querySelector('.projects').classList.add('interactive');
  dialog.querySelector('.close').addEventListener('click', () => dialog.close());
  dialog.addEventListener('click', event => {
    if (event.target !== dialog) return;
    const rect = dialog.getBoundingClientRect();
    if (event.clientX < rect.left || event.clientX > rect.right ||
        event.clientY < rect.top || event.clientY > rect.bottom) dialog.close();
  });
}

if (navigator.clipboard?.writeText) {
  const notice = document.querySelector('.notice');
  let timer;
  for (const button of document.querySelectorAll('.contact button')) {
    button.hidden = false;
    button.addEventListener('click', async () => {
      const value = button.previousElementSibling;
      try {
        await navigator.clipboard.writeText(value.textContent);
        notice.textContent = button.getAttribute('aria-label').slice(2) + '已复制';
      } catch {
        window.getSelection().selectAllChildren(value);
        notice.textContent = '已选中，请手动复制';
      }
      clearTimeout(timer);
      timer = setTimeout(() => { notice.textContent = ''; }, 2400);
    });
  }
}
