const header = document.querySelector('.header-inner');
const mobileLinks = document.querySelector('.mobile-links');
const isGerman = document.documentElement.lang.toLowerCase().startsWith('de');
const assetPrefix = document.querySelector('.brand img')?.getAttribute('src')?.startsWith('../') ? '../' : '';

const labels = isGerman
  ? {
      options: 'Login-Optionen',
      board: 'Vorstandslogin',
      member: 'Mitgliederlogin',
      soon: 'Demnächst verfügbar',
    }
  : {
      options: 'Login options',
      board: 'Board Login',
      member: 'Member Login',
      soon: 'Coming soon',
    };

function createLoginMenu(className) {
  const menu = document.createElement('details');
  menu.className = `login-menu ${className}`;
  menu.innerHTML = `
    <summary>
      <svg class="login-icon" aria-hidden="true"><use href="${assetPrefix}images/theme-icons.svg#user"></use></svg>
      <span>Login</span>
    </summary>
    <div class="login-dropdown" role="group" aria-label="${labels.options}">
      <a class="login-option" href="https://admin.novatempora.ch">
        <span class="login-option-icon" aria-hidden="true"><svg><use href="${assetPrefix}images/theme-icons.svg#lock"></use></svg></span>
        <span class="login-option-copy"><span class="login-option-title">${labels.board}</span></span>
      </a>
      <div class="login-option" role="link" aria-disabled="true">
        <span class="login-option-icon" aria-hidden="true"><svg><use href="${assetPrefix}images/theme-icons.svg#user"></use></svg></span>
        <span class="login-option-copy">
          <span class="login-option-title">${labels.member}</span>
          <span class="login-option-note">${labels.soon}</span>
        </span>
      </div>
    </div>`;
  return menu;
}

if (header && mobileLinks) {
  const mobileMenu = header.querySelector('.mobile-menu');
  header.insertBefore(createLoginMenu('desktop-login'), mobileMenu);
  mobileLinks.append(createLoginMenu('mobile-login'));
}

document.querySelectorAll('.login-menu').forEach((menu) => {
  menu.addEventListener('toggle', () => {
    if (!menu.open) return;

    document.querySelectorAll('.login-menu[open]').forEach((otherMenu) => {
      if (otherMenu !== menu && !otherMenu.contains(menu)) otherMenu.open = false;
    });
  });
});

document.addEventListener('click', (event) => {
  document.querySelectorAll('.login-menu[open]').forEach((menu) => {
    if (!menu.contains(event.target)) menu.open = false;
  });
});

document.addEventListener('keydown', (event) => {
  if (event.key !== 'Escape') return;

  const openMenu = event.target.closest('.login-menu[open]');
  if (!openMenu) return;

  openMenu.open = false;
  openMenu.querySelector(':scope > summary')?.focus();
});
