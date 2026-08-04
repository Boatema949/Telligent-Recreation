function initFacultyHeader() {
  const profileBtn = document.getElementById('profileBtn');
  const profileMenu = document.getElementById('profileMenu');
  const notiBtn = document.getElementById('notiBtn');
  const notiMenu = document.getElementById('notiMenu');

  if (profileBtn && profileMenu) {
    profileBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      profileMenu.classList.toggle('hidden');
      if (notiMenu) notiMenu.classList.add('hidden');
    });
  }

  if (notiBtn && notiMenu) {
    notiBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      notiMenu.classList.toggle('hidden');
      if (profileMenu) profileMenu.classList.add('hidden');
    });
  }

  document.addEventListener('click', () => {
    if (profileMenu) profileMenu.classList.add('hidden');
    if (notiMenu) notiMenu.classList.add('hidden');
  });
}

function filterIconGrid() {
  const search = document.getElementById('iconSearch');
  if (!search) return;
  search.addEventListener('input', () => {
    const term = search.value.trim().toLowerCase();
    document.querySelectorAll('[data-icon-item]').forEach((item) => {
      const label = item.textContent.toLowerCase();
      item.style.display = !term || label.includes(term) ? '' : 'none';
    });
  });
}
