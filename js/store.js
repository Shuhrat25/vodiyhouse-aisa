/* ==========================================================================
   Vodiy House · AISA v2.0 — State Store (Photorealistic Assets + Day/Night + CRM)
   ========================================================================== */

window.AisaStore = (() => {
  const KEY = 'vodiy_house_aisa_v2';

  function fmtSum(n) {
    return Math.round(Number(n) || 0).toString().replace(/\B(?=(\d{3})+(?!\d))/g, ' ') + ' сум';
  }

  function nowStr() {
    const d = new Date();
    const p = v => String(v).padStart(2, '0');
    return `${p(d.getDate())}.${p(d.getMonth() + 1)}.${d.getFullYear()} ${p(d.getHours())}:${p(d.getMinutes())}`;
  }

  function compressImage(file, maxDim = 1100) {
    return new Promise((resolve) => {
      const reader = new FileReader();
      reader.onload = (e) => {
        const img = new Image();
        img.onload = () => {
          let { width, height } = img;
          if (width > maxDim || height > maxDim) {
            if (width >= height) { height = Math.round(height * maxDim / width); width = maxDim; }
            else { width = Math.round(width * maxDim / height); height = maxDim; }
          }
          const c = document.createElement('canvas');
          c.width = width; c.height = height;
          c.getContext('2d').drawImage(img, 0, 0, width, height);
          try { resolve(c.toDataURL('image/jpeg', 0.8)); } catch { resolve(e.target.result); }
        };
        img.onerror = () => resolve(e.target.result);
        img.src = e.target.result;
      };
      reader.readAsDataURL(file);
    });
  }

  function generateApartments(buildingNum, basePerM2, floorsCount = 10) {
    const templates = [
      { idx: 1, rooms: 1, area: 44, living: 21, kitchen: 12, finish: 'White Box (Предчистовая)' },
      { idx: 2, rooms: 2, area: 64, living: 36, kitchen: 14, finish: 'White Box (Предчистовая)' },
      { idx: 3, rooms: 3, area: 88, living: 52, kitchen: 16, finish: 'Авторский ремонт под ключ' },
      { idx: 4, rooms: 2, area: 68, living: 39, kitchen: 15, finish: 'White Box (Предчистовая)' },
      { idx: 5, rooms: 3, area: 94, living: 56, kitchen: 18, finish: 'Панорамная угловая · Премиум' }
    ];

    const apts = [];
    for (let floor = 1; floor <= floorsCount; floor++) {
      templates.forEach(t => {
        const number = (floor - 1) * 5 + t.idx;
        const floorCoeff = 1 + (floor - 1) * 0.015;
        const price = Math.round((t.area * basePerM2 * floorCoeff) / 1000000) * 1000000;
        const seed = (buildingNum * 17 + floor * 7 + t.idx * 13) % 10;
        const status = seed < 3 ? 'sold' : seed === 3 ? 'reserved' : 'available';

        apts.push({
          id: `b${buildingNum}_f${floor}_a${t.idx}`,
          buildingId: `b${buildingNum}`,
          number,
          floor,
          indexOnFloor: t.idx,
          rooms: t.rooms,
          area: t.area,
          livingArea: t.living,
          kitchenArea: t.kitchen,
          ceilingHeight: '3.2',
          finish: t.finish,
          price,
          pricePerM2: Math.round(price / t.area),
          status,
          description: `Просторная ${t.rooms}-комнатная резиденция №${number} на ${floor}-м этаже в Доме №${buildingNum}. Фасад из натурального травертина, панорамное остекление с видом на зелёные чинары и горы Ферганской долины, бесшумные лифты и закрытый двор без машин.`,
          photos: [
            { url: 'assets/room_living.jpg', caption: `Гостиная с панорамным окном · Кв. №${number}` },
            { url: 'assets/room_kitchen.jpg', caption: `Кухня-столовая ${t.kitchen} м²` },
            { url: 'assets/room_bedroom.jpg', caption: `Мастер-спальня с выходом на террасу` },
            { url: 'assets/floorplan_3d.jpg', caption: `3D-разрез этажа · ${aptRoomsLabel(t.rooms)}` }
          ]
        });
      });
    }
    return apts;
  }

  function aptRoomsLabel(r) {
    return `${r}-комнатная планировка`;
  }

  function makeInfra(buildingNum) {
    return [
      {
        id: `inf_${buildingNum}_1`,
        type: 'Транспорт / Маршрутки',
        name: 'Остановка «Сайилгох» — маршрутки №14, №22, №8',
        distance: '2 мин пешком (180 м)',
        description: 'Удобная транспортная развязка по всему городу Фергана каждые 3–5 минут.',
        photo: 'assets/infra_transport.jpg'
      },
      {
        id: `inf_${buildingNum}_2`,
        type: 'Парк и прогулки',
        name: 'Парк им. Аль-Фаргоний и фонтанная аллея',
        distance: '4 мин пешком (320 м)',
        description: 'Вековые чинары, фонтаны, беговые дорожки и уютные семейные кофейни рядом с домом.',
        photo: 'assets/infra_park.jpg'
      },
      {
        id: `inf_${buildingNum}_3`,
        type: 'Медицина',
        name: 'Городская поликлиника №2 и аптека 24/7',
        distance: '5 мин пешком (420 м)',
        description: 'Многопрофильный медицинский центр, диагностика и круглосуточная аптека через квартал.',
        photo: 'assets/building_day.jpg'
      },
      {
        id: `inf_${buildingNum}_4`,
        type: 'Образование',
        name: 'Школа №14 и детский сад «Зиё»',
        distance: '4 мин пешком (350 м)',
        description: 'Безопасный пешеходный переход вдоль зелёного бульвара прямо от ворот комплекса.',
        photo: 'assets/map_day.jpg'
      }
    ];
  }

  function buildInitial() {
    const buildings = [
      {
        id: 'b1',
        number: 1,
        shortName: 'Сайилгох · Корпус 1',
        name: 'ЖК «Сайилгох Резиденс» — Дом №1',
        address: 'г. Фергана, ул. Сайилгох, 4',
        district: 'Центр Ферганы',
        delivery: 'IV кв. 2026',
        floorsCount: 10,
        districtDesc: 'Исторический зелёный центр Ферганы: фасад из натурального травертина, вековые чинары, рядом парк Аль-Фаргоний, маршрутки №14/22, поликлиника №2 и школа №14.',
        apartments: generateApartments(1, 9200000, 10),
        infrastructure: makeInfra(1)
      },
      {
        id: 'b2',
        number: 2,
        shortName: 'Сайилгох · Корпус 2',
        name: 'ЖК «Сайилгох Парк» — Дом №2',
        address: 'г. Фергана, ул. Сайилгох, 10',
        district: 'Парковая линия',
        delivery: 'II кв. 2027',
        floorsCount: 10,
        districtDesc: 'Тихий клубный корпус у парковой аллеи с закрытым двором без машин, детской воркаут-зоной и подземным паркингом.',
        apartments: generateApartments(2, 8800000, 10),
        infrastructure: makeInfra(2)
      },
      {
        id: 'b3',
        number: 3,
        shortName: 'Ал-Фаргоний · Корпус 3',
        name: 'ЖК «Ал-Фаргоний Авеню» — Дом №3',
        address: 'г. Фергана, пр. Ал-Фаргоний, 52',
        district: 'Проспект Ал-Фаргоний',
        delivery: 'III кв. 2027',
        floorsCount: 10,
        districtDesc: 'Современный квартал с собственным сквером, кофейнями и супермаркетом на первом этаже.',
        apartments: generateApartments(3, 8400000, 10),
        infrastructure: makeInfra(3)
      },
      {
        id: 'b4',
        number: 4,
        shortName: 'Киргили · Корпус 4',
        name: 'ЖК «Киргили Гарден» — Дом №4',
        address: 'г. Фергана, массив Киргили, ул. Мустакиллик, 18',
        district: 'Массив Киргили',
        delivery: 'I кв. 2027',
        floorsCount: 10,
        districtDesc: 'Семейный корпус комфорт-плюс с прямой беспроцентной рассрочкой до 36 месяцев и просторным зелёным двором.',
        apartments: generateApartments(4, 7600000, 10),
        infrastructure: makeInfra(4)
      }
    ];

    return {
      mode: 'client', // 'client' | 'sales' | 'content' | 'admin' | 'tgbot'
      lighting: 'night', // 'day' | 'night'
      currentUser: null,
      users: [
        { id: 'u1', name: 'Саидкамол Хасанов', phone: '+998 90 555 01 01', role: 'Администратор' },
        { id: 'u2', name: 'Дильноза Каримова', phone: '+998 91 404 22 10', role: 'Отдел продаж' },
        { id: 'u3', name: 'Азизбек Толипов', phone: '+998 93 700 88 12', role: 'Контент-отдел' }
      ],
      buildings,
      deals: [
        { id: 'd1', date: '15.12.2026 15:20', source: 'Сайт (3D-выбор)', clientName: 'Фарход Мирзаев', clientPhone: '+998 90 712 34 56', buildingId: 'b1', buildingName: 'Дом №1 · Сайилгох · Корпус 1', aptId: 'b1_f4_a2', aptNumber: 17, floor: 4, price: 615000000, paymentType: 'Рассрочка 24 мес (взнос 30%)', manager: 'Дильноза Каримова', status: 'reserved' },
        { id: 'd2', date: '16.12.2026 09:10', source: 'Telegram-бот', clientName: 'Шахноза Усманова', clientPhone: '+998 91 334 89 10', buildingId: 'b4', buildingName: 'Дом №4 · Киргили · Корпус 4', aptId: 'b4_f3_a1', aptNumber: 11, floor: 3, price: 344000000, paymentType: '100% оплата', manager: 'Жахонгир Алиев', status: 'new' }
      ],
      installments: [
        { id: 'ins1', clientName: 'Фарход Мирзаев', phone: '+998 90 712 34 56', object: 'Дом №1 · Кв. №17', total: 615000000, paid: 215000000, monthly: 16660000, nextDate: '20.12.2026', status: 'soon' },
        { id: 'ins2', clientName: 'Бекзод Расулов', phone: '+998 93 611 04 20', object: 'Дом №2 · Кв. №28', total: 580000000, paid: 310000000, monthly: 15000000, nextDate: '12.12.2026', status: 'overdue' },
        { id: 'ins3', clientName: 'Нигора Саидова', phone: '+998 99 882 14 55', object: 'Дом №3 · Кв. №8', total: 420000000, paid: 280000000, monthly: 11600000, nextDate: '05.01.2027', status: 'ok' }
      ],
      staff: [
        { id: 'st1', name: 'Дильноза Каримова', role: 'Старший менеджер продаж', baseSalary: 5000000, dealsClosed: 4, salesVolume: 2180000000, commissionPct: 1.0 },
        { id: 'st2', name: 'Жахонгир Алиев', role: 'Менеджер отдела продаж', baseSalary: 4000000, dealsClosed: 3, salesVolume: 1490000000, commissionPct: 1.0 },
        { id: 'st3', name: 'Азизбек Толипов', role: 'Контент-менеджер (3D / ЖК)', baseSalary: 4500000, dealsClosed: 0, salesVolume: 0, commissionPct: 0 }
      ],
      messages: [
        { id: 'cm1', sender: 'client', author: 'Фарход Мирзаев', text: 'Здравствуйте! Подскажите, по Дому №1 есть ли скидка при 50% первоначальном взносе?', time: '15.12.2026 15:15' },
        { id: 'cm2', sender: 'sales', author: 'Дильноза (Отдел продаж)', text: 'Здравствуйте! Да, при взносе от 50% действует скидка 5% и беспроцентная рассрочка на 24 месяца.', time: '15.12.2026 15:19' }
      ],
      notifications: [
        { id: 'vn1', title: 'Новая заявка из Telegram-бота', message: 'Шахноза Усманова интересуется Кв. №11 в Доме №4 (344 млн сум).', date: '16.12.2026 09:10', read: false, targetMode: 'sales' },
        { id: 'vn2', title: 'Просрочка по рассрочке', message: 'Бекзод Расулов (Дом №2 · Кв. №28) — дата платежа 12.12.2026 (15 млн сум).', date: '16.12.2026 09:00', read: false, targetMode: 'sales' }
      ]
    };
  }

  let state = load();
  const subs = new Set();

  function load() {
    try {
      const raw = localStorage.getItem(KEY);
      if (raw) {
        const p = JSON.parse(raw);
        if (p && Array.isArray(p.buildings) && p.buildings.length) {
          if (!p.lighting) p.lighting = 'night';
          return p;
        }
      }
    } catch {}
    return buildInitial();
  }

  function save() {
    try { localStorage.setItem(KEY, JSON.stringify(state)); } catch {}
    subs.forEach(fn => fn(state));
  }

  function subscribe(fn) { subs.add(fn); return () => subs.delete(fn); }
  function getState() { return state; }
  function resetDemo() { state = buildInitial(); localStorage.removeItem(KEY); save(); }

  function setMode(mode) { state.mode = mode; save(); }
  function setLighting(lighting) { state.lighting = lighting; save(); }

  function registerOrLogin(user) {
    state.currentUser = user;
    if (!state.users.some(u => u.phone === user.phone)) {
      state.users.unshift({ id: 'u_' + Date.now(), name: user.name, phone: user.phone, role: 'Клиент' });
    }
    save();
  }

  function logoutUser() { state.currentUser = null; save(); }

  function pushNotif(title, message, targetMode = 'sales') {
    state.notifications.unshift({ id: 'vn_' + Date.now(), title, message, date: nowStr(), read: false, targetMode });
    save();
  }

  function markAllRead() { state.notifications.forEach(n => { n.read = true; }); save(); }

  function findApartment(aptId) {
    for (const b of state.buildings) {
      const a = b.apartments.find(x => x.id === aptId);
      if (a) return { building: b, apartment: a };
    }
    return null;
  }

  function createPurchaseRequest({ aptId, clientName, clientPhone, paymentType, source = 'Сайт (3D-выбор)' }) {
    const found = findApartment(aptId);
    if (!found) return null;
    const { building, apartment } = found;
    if (apartment.status === 'available') apartment.status = 'reserved';

    const deal = {
      id: 'd_' + Date.now(),
      date: nowStr(),
      source,
      clientName,
      clientPhone,
      buildingId: building.id,
      buildingName: `Дом №${building.number} · ${building.shortName}`,
      aptId: apartment.id,
      aptNumber: apartment.number,
      floor: apartment.floor,
      price: apartment.price,
      paymentType,
      manager: 'Дильноза Каримова',
      status: 'reserved'
    };
    state.deals.unshift(deal);
    pushNotif(
      `Новая заявка на покупку (${source})`,
      `${clientName} (${clientPhone}) забронировал Кв. №${apartment.number} (Дом №${building.number}, ${apartment.floor} эт.) — ${Visuals.fmtMln(apartment.price)}.`,
      'sales'
    );
    save();
    return deal;
  }

  function setApartmentStatus(aptId, status) {
    const found = findApartment(aptId);
    if (!found) return;
    found.apartment.status = status;
    save();
  }

  function updateDealStatus(dealId, newStatus) {
    const d = state.deals.find(x => x.id === dealId);
    if (!d) return;
    d.status = newStatus;
    const found = findApartment(d.aptId);
    if (found) found.apartment.status = newStatus === 'sold' ? 'sold' : newStatus === 'reserved' ? 'reserved' : 'available';
    if (newStatus === 'sold') {
      const mgr = state.staff.find(s => s.name === d.manager);
      if (mgr) { mgr.dealsClosed += 1; mgr.salesVolume += d.price; }
      pushNotif('Сделка закрыта! Квартира продана', `Кв. №${d.aptNumber} (${d.buildingName}) переведена в статус «Уже куплена».`, 'admin');
    }
    save();
  }

  function sendChatMessage(sender, author, text) {
    if (!text.trim()) return;
    state.messages.push({ id: 'cm_' + Date.now(), sender, author, text: text.trim(), time: nowStr() });
    pushNotif(`Сообщение в чате: ${author}`, text.trim().slice(0, 90), sender === 'client' ? 'sales' : 'client');
    save();
  }

  function addBuilding(payload) {
    const nextNum = Math.max(...state.buildings.map(b => b.number), 0) + 1;
    const id = 'b' + nextNum;
    const newB = {
      id,
      number: nextNum,
      shortName: payload.shortName || `Корпус ${nextNum}`,
      name: payload.name || `ЖК «${payload.shortName}» — Дом №${nextNum}`,
      address: payload.address,
      district: payload.district || 'Фергана',
      delivery: payload.delivery || 'IV кв. 2027',
      floorsCount: Number(payload.floorsCount) || 10,
      districtDesc: payload.districtDesc || 'Развитый район с удобным транспортом и инфраструктурой.',
      apartments: generateApartments(nextNum, Number(payload.basePerM2) || 8500000, Number(payload.floorsCount) || 10),
      infrastructure: makeInfra(nextNum)
    };
    state.buildings.push(newB);
    pushNotif('Добавлен новый дом на генплан', `${newB.name} (${newB.address}) опубликован контент-отделом.`, 'client');
    save();
    return newB;
  }

  function updateApartmentDetails(aptId, { price, area, description, status, newPhotoUrl, newPhotoCaption }) {
    const found = findApartment(aptId);
    if (!found) return;
    const a = found.apartment;
    if (price) { a.price = Number(price); a.pricePerM2 = Math.round(a.price / a.area); }
    if (area) { a.area = Number(area); a.pricePerM2 = Math.round(a.price / a.area); }
    if (description) a.description = description;
    if (status) a.status = status;
    if (newPhotoUrl) a.photos.unshift({ url: newPhotoUrl, caption: newPhotoCaption || 'Новое фото квартиры' });
    save();
  }

  function addInfrastructure(buildingId, { type, name, distance, description, photoUrl }) {
    const b = state.buildings.find(x => x.id === buildingId);
    if (!b) return;
    b.infrastructure.unshift({
      id: 'inf_' + Date.now(),
      type,
      name,
      distance,
      description,
      photo: photoUrl || 'assets/infra_park.jpg'
    });
    save();
  }

  function sendInstallmentReminder(insId) {
    const ins = state.installments.find(x => x.id === insId);
    if (!ins) return;
    pushNotif('Напоминание отправлено в Telegram/SMS', `Клиенту ${ins.clientName} (${ins.object}) отправлено напоминание об оплате ${fmtSum(ins.monthly)}.`, 'admin');
    save();
  }

  return {
    getState, subscribe, resetDemo, fmtSum, compressImage,
    setMode, setLighting, registerOrLogin, logoutUser, pushNotif, markAllRead,
    findApartment, createPurchaseRequest, setApartmentStatus, updateDealStatus,
    sendChatMessage, addBuilding, updateApartmentDetails, addInfrastructure, sendInstallmentReminder
  };
})();
