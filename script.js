'use strict';

function setupGallery() {
  const dialog = document.querySelector('.lightbox');
  if (!dialog || typeof dialog.showModal !== 'function') return;
  const links = [...document.querySelectorAll('[data-lightbox]')];
  const large = document.querySelector('#light-img');
  let index = 0;
  let opener;
  function show(i) {
    index = (i + links.length) % links.length;
    const link = links[index];
    const card = link.closest('article');
    large.src = link.href;
    large.alt = link.querySelector('img').alt;
    document.querySelector('#light-count').textContent = (index + 1) + ' / ' + links.length;
    document.querySelector('#light-title').textContent = card.querySelector('h3').textContent;
    document.querySelector('#light-note').textContent = card.querySelector('.photo-note').textContent;
  }
  links.forEach((link, i) => link.addEventListener('click', event => {
    // 修饰键仍按浏览器惯例在新标签页打开原图。
    if (event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return;
    event.preventDefault();
    opener = link;
    show(i);
    dialog.showModal();
    document.querySelector('#light-close').focus();
  }));
  document.querySelector('#light-close').addEventListener('click', () => dialog.close());
  document.querySelector('#light-prev').addEventListener('click', () => show(index - 1));
  document.querySelector('#light-next').addEventListener('click', () => show(index + 1));
  dialog.addEventListener('keydown', event => {
    if (event.key === 'ArrowLeft' || event.key === 'ArrowRight') {
      event.preventDefault();
      show(index + (event.key === 'ArrowLeft' ? -1 : 1));
    }
  });
  dialog.addEventListener('click', event => {
    if (event.target !== dialog) return;
    const r = dialog.getBoundingClientRect();
    if (event.clientX < r.left || event.clientX > r.right || event.clientY < r.top || event.clientY > r.bottom) dialog.close();
  });
  dialog.addEventListener('close', () => opener?.focus({preventScroll:true}));
}

function setupGuestbook() {
  const form = document.querySelector('#guest-form');
  if (!form) return;
  const name = form.elements.namedItem('name');
  const message = form.elements.namedItem('message');
  const list = document.querySelector('#guest-list');
  const status = document.querySelector('#guest-status');
  const storageKey = 'binden-landscapes.guestbook.v1';
  let entries = [];
  let storage;
  try {
    storage = window.localStorage;
    const saved = JSON.parse(storage.getItem(storageKey) || '[]');
    if (Array.isArray(saved)) entries = saved.filter(item =>
      item && typeof item.name === 'string' && typeof item.message === 'string');
  } catch {
    // 部分浏览器通过 file:// 打开时会禁用本地存储，仍允许在本页体验留言。
  }
  function display() {
    list.replaceChildren();
    for (const entry of entries) {
      const li = document.createElement('li');
      const author = document.createElement('strong');
      const body = document.createElement('p');
      author.textContent = entry.name;
      body.textContent = entry.message;
      li.append(author, body);
      list.append(li);
    }
  }
  for (const input of [name, message]) input.addEventListener('input', () => input.setCustomValidity(''));
  form.addEventListener('submit', event => {
    event.preventDefault();
    for (const input of [name, message]) {
      if (!input.value.trim()) {
        input.setCustomValidity(input === name ? '请写一个署名。' : '请写一点留言内容。');
        input.reportValidity();
        return;
      }
    }
    entries.unshift({name:name.value.trim(),message:message.value.trim()});
    display();
    try {
      storage.setItem(storageKey, JSON.stringify(entries));
      status.textContent = '留言已保存在此浏览器。';
    } catch {
      status.textContent = '当前浏览器未允许保存，留言仅在本次打开时可见。';
    }
    form.reset();
  });
  display();
}

setupGallery();
setupGuestbook();
