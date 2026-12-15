/* ==========================================================================
   Interactive Telegram Bot Simulator (@VodiyHouseBot)
   - Live search by address / rooms / budget synced with the main AISA database
   - Shows apartment photo, specs, district transport/hospital info
   - 1-click "Забронировать" creates a real lead in Sales CRM!
   ========================================================================== */

window.TgBotView = (() => {
  let messages = [
    {
      from: 'bot',
      text: '👋 Добро пожаловать в официальный бот <strong>Vodiy House (@VodiyHouseBot)</strong>!\n\nЗдесь вы можете быстро найти квартиру в Фергане по адресу, количеству комнат или бюджету, посмотреть фото и инфраструктуру района (маршрутки, больницы, школы) и сразу забронировать.',
      buttons: [
        { label: '🗺️ Выбрать дом по адресу', action: 'list_buildings' },
        { label: '🏠 1-комнатные (от 340 млн)', action: 'filter_rooms:1' },
        { label: '🏠 2-комнатные (от 520 млн)', action: 'filter_rooms:2' },
        { label: '🏠 3-комнатные (от 680 млн)', action: 'filter_rooms:3' }
      ]
    }
  ];

  function pushBot(msg) {
    messages.push({ from: 'bot', ...msg });
  }

  function handleAction(action, state, app) {
    if (action === 'menu') {
      pushBot({
        text: 'Выберите способ подбора квартиры в Фергане:',
        buttons: [
          { label: '🗺️ Выбрать дом по адресу', action: 'list_buildings' },
          { label: '🏠 1-комнатные', action: 'filter_rooms:1' },
          { label: '🏠 2-комнатные', action: 'filter_rooms:2' },
          { label: '🏠 3-комнатные', action: 'filter_rooms:3' }
        ]
      });
    } else if (action === 'list_buildings') {
      pushBot({
        text: '📍 Актуальные дома <strong>Vodiy House</strong> на карте Ферганы (нажмите на нужный адрес):',
        buttons: state.buildings.map(b => {
          const free = b.apartments.filter(a => a.status === 'available').length;
          return { label: `🏢 Дом №${b.number} · ${b.address} (${free} своб.)`, action: `building:${b.id}` };
        })
      });
    } else if (action.startsWith('building:')) {
      const bId = action.split(':')[1];
      const b = state.buildings.find(x => x.id === bId);
      if (!b) return;
      const free = b.apartments.filter(a => a.status === 'available').slice(0, 4);
      const infraSummary = b.infrastructure.slice(0, 2).map(i => `• ${i.name} (${i.distance})`).join('\n');
      pushBot({
        text: `🏢 <strong>${b.name}</strong>\n📍 ${b.address}\n\n🌆 <strong>Рядом с домом:</strong>\n${infraSummary}\n\nСвободные квартиры (топ-4 предложения):`,
        buttons: [
          ...free.map(a => ({ label: `🔑 Кв. №${a.number} · ${a.rooms}-комн · ${a.area} м² · ${Visuals.fmtMln(a.price)}`, action: `apt:${a.id}` })),
          { label: '⬅️ Назад к адресам', action: 'list_buildings' }
        ]
      });
    } else if (action.startsWith('filter_rooms:')) {
      const rooms = Number(action.split(':')[1]);
      const matches = [];
      state.buildings.forEach(b => {
        b.apartments.filter(a => a.rooms === rooms && a.status === 'available').slice(0, 2).forEach(a => {
          matches.push({ b, a });
        });
      });
      pushBot({
        text: `🔍 Найдено лучших <strong>${rooms}-комнатных</strong> квартир (${matches.length}):`,
        buttons: [
          ...matches.slice(0, 5).map(({ b, a }) => ({
            label: `Дом №${b.number} · Кв. №${a.number} (${a.floor} эт, ${a.area} м²) — ${Visuals.fmtMln(a.price)}`,
            action: `apt:${a.id}`
          })),
          { label: '⬅️ Главное меню', action: 'menu' }
        ]
      });
    } else if (action.startsWith('apt:')) {
      const found = AisaStore.findApartment(action.split(':')[1]);
      if (!found) return;
      const { building, apartment } = found;
      const infra = building.infrastructure.map(i => `• ${i.name} — ${i.distance}`).join('\n');
      pushBot({
        photo: apartment.photos[0]?.url,
        text: `🔑 <strong>Кв. №${apartment.number} (${apartment.rooms}-комн · ${apartment.area} м²)</strong>\n🏢 ${building.name}, Этаж ${apartment.floor}\n📍 ${building.address}\n💰 Цена: <strong>${AisaStore.fmtSum(apartment.price)}</strong>\nСтатус: ${apartment.status === 'available' ? '✅ Свободна' : apartment.status === 'reserved' ? '⏳ Забронирована' : '❌ Уже куплена'}\n\n🚌 <strong>Инфраструктура рядом:</strong>\n${infra}`,
        buttons: [
          ...(apartment.status === 'available' ? [{ label: '🔑 Забронировать в 1 клик (отправить в CRM)', action: `book:${apartment.id}` }] : []),
          { label: '📞 Позвонить продавцу (+998 90 555 01 01)', action: `call:${apartment.id}` },
          { label: '⬅️ Главное меню', action: 'menu' }
        ]
      });
    } else if (action.startsWith('book:')) {
      const aptId = action.split(':')[1];
      const user = state.currentUser || { name: 'Telegram Клиент', phone: '+998 90 888 77 66' };
      const deal = AisaStore.createPurchaseRequest({
        aptId,
        clientName: user.name,
        clientPhone: user.phone,
        paymentType: 'Заявка из Telegram-бота (рассрочка)',
        source: 'Telegram-бот'
      });
      if (deal) {
        pushBot({
          text: `✅ <strong>Заявка #${deal.id.slice(-4)} успешно создана!</strong>\nКв. №${deal.aptNumber} забронирована для вас. Менеджер отдела продаж (Дильноза) уже получил уведомление в AISA CRM и свяжется с вами в ближайшее время!`,
          buttons: [{ label: '🔍 Посмотреть ещё квартиры', action: 'menu' }]
        });
        app.toast('Лид из Telegram-бота!', `Заявка на Кв. №${deal.aptNumber} сразу появилась в Отделе продаж CRM.`, 'success');
      }
    } else if (action.startsWith('call:')) {
      pushBot({
        text: '📞 Контакты отдела продаж <strong>Vodiy House</strong>:\n• Телефон: <strong>+998 90 555 01 01</strong>\n• Офис: г. Фергана, ул. Сайилгох, 4\n• Режим работы: 09:00 – 20:00 без выходных',
        buttons: [{ label: '⬅️ Главное меню', action: 'menu' }]
      });
    }
  }

  function render(container, app) {
    const state = AisaStore.getState();

    container.innerHTML = `
      <div class="tg-layout">
        <div class="tg-phone">
          <div class="tg-header">
            <div class="tg-avatar">✈</div>
            <div>
              <strong style="font-size:15px;">Vodiy House · AISA Bot</strong>
              <div style="font-size:11.5px;color:#7dd3fc;">@VodiyHouseBot · бот онлайн</div>
            </div>
          </div>

          <div class="tg-messages" id="tg-scroll">
            ${messages.map((m, idx) => `
              <div class="tg-msg ${m.from}">
                ${m.photo ? `<img src="${m.photo}" alt="Фото квартиры">` : ''}
                <div style="white-space:pre-line;">${m.text}</div>
                ${m.buttons ? `
                  <div class="tg-inline-kb">
                    ${m.buttons.map(b => `<button type="button" class="tg-kb-btn" data-tg-act="${b.action}" data-tg-label="${b.label}">${b.label}</button>`).join('')}
                  </div>
                ` : ''}
              </div>
            `).join('')}
          </div>

          <form class="tg-input-bar" id="tg-text-form">
            <input type="text" id="tg-inp" placeholder="Введите адрес (напр. Сайилгох или Киргили)...">
            <button type="submit" class="btn btn-gold btn-sm">➤</button>
          </form>
        </div>

        <div style="display:flex;flex-direction:column;gap:16px;">
          <div class="card">
            <div class="card-header"><h3>✈ Интеграция Telegram-бота с AISA CRM</h3></div>
            <div class="card-body" style="display:flex;flex-direction:column;gap:12px;">
              <p style="color:var(--text-secondary);line-height:1.65;">
                Этот интерактивный прототип показывает, как клиент может искать квартиры в <strong>Telegram-боте</strong> по той же единой базе данных, что и 3D-сайт:
              </p>
              <ul style="padding-left:18px;display:flex;flex-direction:column;gap:8px;color:var(--text-secondary);">
                <li><strong>Поиск по адресу текстом:</strong> напишите в поле бота <code>Сайилгох</code> или <code>Киргили</code> — бот сразу найдёт дома и свободные квартиры.</li>
                <li><strong>Снимки и инфраструктура:</strong> бот отправляет фото квартиры, цену, маршрутки, больницы и школы рядом.</li>
                <li><strong>Мгновенная синхронизация с CRM:</strong> нажмите «🔑 Забронировать в 1 клик» в боте — квартира сразу станет «Бронь» на 3D-сайте и попадёт в <strong>Отдел продаж</strong>!</li>
                <li><strong>Авто-напоминания по рассрочке:</strong> бот сам напоминает клиентам о дате очередного платежа.</li>
              </ul>
              <div style="display:flex;gap:10px;flex-wrap:wrap;padding-top:6px;">
                <button class="btn btn-obsidian btn-sm" id="tg-go-crm">📋 Проверить заявки в Отделе продаж →</button>
                <button class="btn btn-secondary btn-sm" id="tg-go-3d">🏢 Вернуться на 3D-сайт</button>
              </div>
            </div>
          </div>
        </div>
      </div>
    `;

    const scroll = container.querySelector('#tg-scroll');
    if (scroll) scroll.scrollTop = scroll.scrollHeight;

    container.querySelectorAll('[data-tg-act]').forEach(btn => {
      btn.addEventListener('click', () => {
        messages.push({ from: 'user', text: btn.dataset.tgLabel });
        handleAction(btn.dataset.tgAct, state, app);
        app.rerender();
      });
    });

    container.querySelector('#tg-text-form').addEventListener('submit', (e) => {
      e.preventDefault();
      const inp = container.querySelector('#tg-inp');
      const q = inp.value.trim();
      if (!q) return;
      messages.push({ from: 'user', text: q });
      const foundB = state.buildings.filter(b => `${b.name} ${b.address} ${b.district} дом ${b.number}`.toLowerCase().includes(q.toLowerCase()));
      if (foundB.length) {
        pushBot({
          text: `🔍 По запросу «${q}» найдено домов: <strong>${foundB.length}</strong>. Выберите нужный:`,
          buttons: foundB.map(b => ({ label: `🏢 Дом №${b.number} · ${b.address}`, action: `building:${b.id}` }))
        });
      } else {
        pushBot({
          text: `По запросу «${q}» адресов не найдено. Попробуйте «Сайилгох», «Ал-Фаргоний», «Киргили» или выберите из списка:`,
          buttons: [{ label: '🗺️ Показать все дома', action: 'list_buildings' }]
        });
      }
      inp.value = '';
      app.rerender();
    });

    container.querySelector('#tg-go-crm').onclick = () => app.switchMode('sales');
    container.querySelector('#tg-go-3d').onclick = () => app.switchMode('client');
  }

  return { render };
})();
