/* ==========================================================================
   Vodiy House · AISA — Main App Shell, Auth/Registration Modal, Notifications
   ========================================================================== */

(() => {
  let notifOpen = false;
  let lbPhotos = [];
  let lbIdx = 0;

  const appApi = {
    rerender: () => render(),
    switchMode: (mode) => {
      notifOpen = false;
      AisaStore.setMode(mode);
    },
    toast: (title, msg, type = 'info') => {
      const box = document.getElementById('toast-root');
      const el = document.createElement('div');
      el.className = `toast ${type}`;
      el.innerHTML = `<div style="font-weight:700;font-size:13.5px;">${title}</div><div style="font-size:12.5px;color:#cbd5e1;margin-top:2px;">${msg}</div>`;
      box.appendChild(el);
      setTimeout(() => el.remove(), 4200);
    },
    openLightbox: (photos, idx = 0) => {
      lbPhotos = photos;
      lbIdx = idx;
      updateLightbox();
      document.getElementById('photo-lightbox').classList.remove('hidden');
    },
    openAuthModal: () => openAuthModal()
  };

  function updateLightbox() {
    if (!lbPhotos.length) return;
    const p = lbPhotos[lbIdx];
    document.getElementById('lb-img').src = p.url;
    document.getElementById('lb-title').textContent = p.caption || 'Фото';
    document.getElementById('lb-counter').textContent = `${lbIdx + 1} / ${lbPhotos.length}`;
  }

  function openAuthModal() {
    const root = document.getElementById('modal-root');
    let authTab = 'register';

    const draw = () => {
      root.innerHTML = `
        <div class="modal-backdrop">
          <div class="modal-dialog">
            <div class="modal-header">
              <h3>👤 Личный кабинет Vodiy House</h3>
              <button class="icon-btn" id="auth-close">✕</button>
            </div>
            <div class="modal-body">
              <div class="tabs-bar" style="width:100%;">
                <button class="tab-btn ${authTab === 'register' ? 'active' : ''}" style="flex:1;" id="tab-reg">Регистрация клиента</button>
                <button class="tab-btn ${authTab === 'login' ? 'active' : ''}" style="flex:1;" id="tab-log">Вход в аккаунт</button>
              </div>
              <form id="auth-form" style="display:flex;flex-direction:column;gap:12px;">
                ${authTab === 'register' ? `
                  <div class="form-group">
                    <label class="form-label">Ваше ФИО *</label>
                    <input class="input" id="au-name" placeholder="Шухрат Рахимов" required>
                  </div>
                ` : ''}
                <div class="form-group">
                  <label class="form-label">Номер телефона *</label>
                  <input class="input" id="au-phone" placeholder="+998 90 123 45 67" required>
                </div>
                <div class="form-group">
                  <label class="form-label">Пароль *</label>
                  <input class="input" type="password" id="au-pass" value="123456" required>
                </div>
                <button type="submit" class="btn btn-gold btn-lg" style="width:100%;">
                  ${authTab === 'register' ? '✓ Зарегистрироваться' : 'Войти в кабинет'}
                </button>
              </form>
            </div>
          </div>
        </div>
      `;

      root.querySelector('#auth-close').onclick = () => { root.innerHTML = ''; };
      root.querySelector('#tab-reg').onclick = () => { authTab = 'register'; draw(); };
      root.querySelector('#tab-log').onclick = () => { authTab = 'login'; draw(); };
      root.querySelector('#auth-form').addEventListener('submit', (e) => {
        e.preventDefault();
        const nameEl = root.querySelector('#au-name');
        const phone = root.querySelector('#au-phone').value.trim();
        const name = nameEl ? nameEl.value.trim() : 'Клиент Vodiy House';
        AisaStore.registerOrLogin({ name, phone, role: 'Клиент' });
        root.innerHTML = '';
        appApi.toast('Добро пожаловать!', `Вы вошли как ${name}. Теперь можно бронировать квартиры в 1 клик.`, 'success');
      });
    };
    draw();
  }

  function render() {
    const state = AisaStore.getState();
    const unread = state.notifications.filter(n => !n.read).length;
    const root = document.getElementById('app');

    root.innerHTML = `
      <header class="top-nav">
        <div class="brand-wrap" id="brand-home">
          <div class="brand-emblem">VH</div>
          <div>
            <div class="brand-name">Vodiy <span>House</span> · AISA</div>
            <div class="brand-tag">Платформа новостроек · Фергана</div>
          </div>
        </div>

        <nav class="mode-pills">
          <button class="mode-pill ${state.mode === 'client' ? 'active' : ''}" data-mode="client">🏛️ Сайт клиента (3D)</button>
          <button class="mode-pill ${state.mode === 'sales' ? 'active' : ''}" data-mode="sales">💼 Отдел продаж</button>
          <button class="mode-pill ${state.mode === 'content' ? 'active' : ''}" data-mode="content">📐 Контент-отдел</button>
          <button class="mode-pill ${state.mode === 'admin' ? 'active' : ''}" data-mode="admin">🛡️ Админ</button>
          <button class="mode-pill ${state.mode === 'tgbot' ? 'active' : ''}" data-mode="tgbot">✈ Telegram-бот</button>
        </nav>

        <div class="nav-right">
          <div class="notif-wrap">
            <button class="btn btn-dark-ghost btn-sm" id="btn-notifs" title="Уведомления">
              🔔 ${unread ? `<span class="notif-badge">${unread}</span>` : ''}
            </button>
            ${notifOpen ? `
              <div class="notif-popover" id="notif-pop">
                <div class="notif-pop-head">
                  <strong>🔔 Уведомления AISA</strong>
                  <button class="btn btn-ghost btn-sm" id="btn-read-all">Прочитать все</button>
                </div>
                <div class="notif-pop-list">
                  ${state.notifications.map(n => `
                    <div class="notif-row ${n.read ? '' : 'unread'}" data-n-mode="${n.targetMode}">
                      <strong style="font-size:13px;display:block;">${n.title}</strong>
                      <div style="font-size:12px;color:var(--text-secondary);margin-top:2px;">${n.message}</div>
                      <div style="font-size:11px;color:var(--text-muted);margin-top:4px;">${n.date}</div>
                    </div>
                  `).join('')}
                </div>
              </div>
            ` : ''}
          </div>

          ${state.currentUser ? `
            <button class="btn btn-dark-ghost btn-sm" id="btn-user-out" title="Выйти">👤 ${state.currentUser.name.split(' ')[0]} · Выход</button>
          ` : `
            <button class="btn btn-gold btn-sm" id="btn-open-auth">👤 Регистрация / Вход</button>
          `}
        </div>
      </header>

      <main class="page-wrap" id="page-body"></main>
    `;

    root.querySelector('#brand-home').onclick = () => {
      ClientPortal.goTo('home');
      appApi.switchMode('client');
    };

    root.querySelectorAll('[data-mode]').forEach(btn => {
      btn.addEventListener('click', () => appApi.switchMode(btn.dataset.mode));
    });

    const authBtn = root.querySelector('#btn-open-auth');
    if (authBtn) authBtn.onclick = openAuthModal;
    const outBtn = root.querySelector('#btn-user-out');
    if (outBtn) outBtn.onclick = () => { AisaStore.logoutUser(); appApi.toast('Выход', 'Вы вышли из клиентского профиля.', 'info'); };

    root.querySelector('#btn-notifs').addEventListener('click', (e) => {
      e.stopPropagation();
      notifOpen = !notifOpen;
      render();
    });

    if (notifOpen) {
      const pop = root.querySelector('#notif-pop');
      if (pop) pop.addEventListener('click', (e) => e.stopPropagation());
      const readAll = root.querySelector('#btn-read-all');
      if (readAll) readAll.onclick = () => AisaStore.markAllRead();
      root.querySelectorAll('[data-n-mode]').forEach(el => {
        el.addEventListener('click', () => {
          AisaStore.markAllRead();
          notifOpen = false;
          appApi.switchMode(el.dataset.nMode);
        });
      });
    }

    const body = root.querySelector('#page-body');
    if (state.mode === 'client') ClientPortal.render(body, appApi);
    else if (state.mode === 'sales') SalesView.render(body, appApi);
    else if (state.mode === 'content') ContentView.render(body, appApi);
    else if (state.mode === 'admin') AdminPanel.render(body, appApi);
    else TgBotView.render(body, appApi);
  }

  document.getElementById('lb-prev').onclick = () => { lbIdx = (lbIdx - 1 + lbPhotos.length) % lbPhotos.length; updateLightbox(); };
  document.getElementById('lb-next').onclick = () => { lbIdx = (lbIdx + 1) % lbPhotos.length; updateLightbox(); };
  document.getElementById('lb-close').onclick = () => document.getElementById('photo-lightbox').classList.add('hidden');
  document.addEventListener('click', () => { if (notifOpen) { notifOpen = false; render(); } });
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      document.getElementById('photo-lightbox').classList.add('hidden');
      document.getElementById('modal-root').innerHTML = '';
      if (notifOpen) { notifOpen = false; render(); }
    }
  });

  // Telegram Mini App (WebApp) auto-integration when opened inside Telegram
  if (window.Telegram && window.Telegram.WebApp && window.Telegram.WebApp.initData) {
    try {
      const tg = window.Telegram.WebApp;
      tg.ready();
      tg.expand();
      const tgUser = tg.initDataUnsafe && tg.initDataUnsafe.user;
      if (tgUser && !AisaStore.getState().currentUser) {
        const fullName = [tgUser.first_name, tgUser.last_name].filter(Boolean).join(' ') || tgUser.username || 'Telegram Клиент';
        AisaStore.registerOrLogin({ name: fullName, phone: tgUser.username ? '@' + tgUser.username : 'Telegram', role: 'Клиент' });
      }
    } catch {}
  }

  AisaStore.subscribe(render);
  render();
})();
