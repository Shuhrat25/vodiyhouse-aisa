/* ==========================================================================
   Vodiy House · AISA — Interactive SVG Visual Engine
   1. Top-Down Masterplan Map with numbered clickable buildings
   2. 3D Isometric Multi-Floor Building with interactive floor hover highlight
   3. Top-Down Floor Plan (5 apartments) with prices / "Уже куплена" & hover highlight
   4. Realistic Architectural Interior & District Infrastructure Photo Renders
   ========================================================================== */

window.Visuals = (() => {
  function fmtMln(sum) {
    return `${Math.round(sum / 1000000)} млн сум`;
  }

  function makePhoto(title, subtitle, tag, accent, bg1, bg2, icon = '🏠') {
    const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="840" height="520" viewBox="0 0 840 520">
      <defs>
        <linearGradient id="bg" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stop-color="${bg1}"/>
          <stop offset="100%" stop-color="${bg2}"/>
        </linearGradient>
      </defs>
      <rect width="840" height="520" fill="url(#bg)"/>
      <!-- Architectural room / city perspective lines -->
      <g stroke="rgba(255,255,255,0.14)" stroke-width="2" fill="none">
        <rect x="52" y="42" width="736" height="330" rx="14"/>
        <line x1="52" y1="290" x2="788" y2="290"/>
        <line x1="280" y1="42" x2="280" y2="290"/>
        <line x1="560" y1="42" x2="560" y2="290"/>
      </g>
      <!-- Panoramic Window / Landmark Glow -->
      <rect x="305" y="72" width="230" height="165" rx="10" fill="rgba(255,255,255,0.08)" stroke="${accent}" stroke-width="2.5"/>
      <line x1="420" y1="72" x2="420" y2="237" stroke="${accent}" stroke-width="1.5" opacity="0.7"/>
      <circle cx="420" cy="154" r="46" fill="rgba(255,255,255,0.1)"/>
      <text x="420" y="172" text-anchor="middle" font-size="44">${icon}</text>
      <!-- Warm Interior / Street Details -->
      <rect x="96" y="210" width="150" height="62" rx="10" fill="rgba(255,255,255,0.1)"/>
      <rect x="594" y="190" width="150" height="82" rx="10" fill="rgba(255,255,255,0.08)"/>
      <!-- Bottom Caption Bar -->
      <rect x="0" y="392" width="840" height="128" fill="rgba(11,19,30,0.86)"/>
      <rect x="44" y="416" width="142" height="26" rx="13" fill="${accent}"/>
      <text x="115" y="434" text-anchor="middle" fill="#0b131e" font-family="Segoe UI, Arial, sans-serif" font-size="12" font-weight="800">${tag}</text>
      <text x="44" y="476" fill="#ffffff" font-family="Segoe UI, Arial, sans-serif" font-size="25" font-weight="700">${title}</text>
      <text x="44" y="502" fill="#cbd5e1" font-family="Segoe UI, Arial, sans-serif" font-size="15">${subtitle}</text>
    </svg>`;
    return 'data:image/svg+xml;charset=UTF-8,' + encodeURIComponent(svg);
  }

  // 1. TOP-DOWN MASTERPLAN MAP (Вид сверху с домами и номерами)
  function renderTopDownMap(buildings, searchQuery = '') {
    const q = searchQuery.trim().toLowerCase();
    return `
      <svg viewBox="0 0 980 540" xmlns="http://www.w3.org/2000/svg">
        <defs>
          <pattern id="mapGrid" width="40" height="40" patternUnits="userSpaceOnUse">
            <path d="M 40 0 L 0 0 0 40" fill="none" stroke="rgba(148,163,184,0.08)" stroke-width="1"/>
          </pattern>
        </defs>
        <!-- Map Base -->
        <rect width="980" height="540" fill="#132234"/>
        <rect width="980" height="540" fill="url(#mapGrid)"/>

        <!-- Parks / Green Zones -->
        <rect x="35" y="32" width="235" height="145" rx="22" fill="rgba(16,185,129,0.16)" stroke="rgba(16,185,129,0.35)" stroke-width="1.5"/>
        <text x="152" y="102" text-anchor="middle" fill="#6ee7b7" font-family="Inter, sans-serif" font-size="13" font-weight="700">🌳 Парк им. Аль-Фаргоний</text>
        <text x="152" y="122" text-anchor="middle" fill="#a7f3d0" font-family="Inter, sans-serif" font-size="11">Зелёная зона отдыха</text>

        <rect x="720" y="345" width="225" height="160" rx="22" fill="rgba(16,185,129,0.14)" stroke="rgba(16,185,129,0.3)" stroke-width="1.5"/>
        <text x="832" y="425" text-anchor="middle" fill="#6ee7b7" font-family="Inter, sans-serif" font-size="13" font-weight="700">🏫 Школа №14 и Детсад</text>

        <!-- Main Roads of Fergana -->
        <path d="M 0 225 L 980 225" stroke="#1e293b" stroke-width="38"/>
        <path d="M 0 225 L 980 225" stroke="#e3b859" stroke-width="2" stroke-dasharray="14,12" opacity="0.6"/>
        <text x="115" y="230" fill="#e2e8f0" font-family="Inter, sans-serif" font-size="12" font-weight="700">ул. САЙИЛГОХ (Центр Ферганы)</text>
        <text x="735" y="230" fill="#e2e8f0" font-family="Inter, sans-serif" font-size="12" font-weight="700">пр. АЛ-ФАРГОНИЙ →</text>

        <path d="M 465 0 L 465 540" stroke="#1e293b" stroke-width="32"/>
        <path d="M 465 0 L 465 540" stroke="#94a3b8" stroke-width="1.5" stroke-dasharray="10,10" opacity="0.4"/>
        <text x="453" y="470" fill="#cbd5e1" font-family="Inter, sans-serif" font-size="11.5" font-weight="600" transform="rotate(-90 453 470)">ул. МУСТАКИЛЛИК · массив Киргили</text>

        <!-- Infrastructure POIs -->
        <g font-family="Inter, sans-serif" font-size="11" font-weight="600">
          <rect x="295" y="182" width="132" height="26" rx="13" fill="#0f172a" stroke="#38bdf8"/>
          <text x="361" y="199" text-anchor="middle" fill="#7dd3fc">🚌 Ост. Маршрут 14, 22</text>

          <rect x="750" y="55" width="175" height="46" rx="12" fill="rgba(239,68,68,0.16)" stroke="rgba(248,113,113,0.5)"/>
          <text x="837" y="75" text-anchor="middle" fill="#fca5a5">🏥 Поликлиника №2</text>
          <text x="837" y="91" text-anchor="middle" fill="#fecaca" font-size="10">5 мин пешком</text>

          <rect x="42" y="445" width="165" height="44" rx="12" fill="rgba(56,189,248,0.15)" stroke="rgba(56,189,248,0.45)"/>
          <text x="124" y="465" text-anchor="middle" fill="#bae6fd">🛍️ ТЦ «Водий Маркет»</text>
          <text x="124" y="480" text-anchor="middle" fill="#7dd3fc" font-size="10">Супермаркет и аптека</text>
        </g>

        <!-- Clickable Top-Down Buildings (Вид сверху на крыши с номерами) -->
        ${buildings.map(b => {
          const matches = !q || `${b.name} ${b.address} дом ${b.number} ${b.district}`.toLowerCase().includes(q);
          const avail = b.apartments.filter(a => a.status === 'available').length;
          const total = b.apartments.length;
          const minPrice = Math.min(...b.apartments.filter(a => a.status === 'available').map(a => a.price), b.apartments[0]?.price || 380000000);
          return `
            <g class="map-house-group" data-select-building="${b.id}" opacity="${matches ? 1 : 0.25}">
              <!-- Building Ground Shadow -->
              <rect x="${b.mapX + 10}" y="${b.mapY + 12}" width="152" height="96" rx="14" fill="rgba(0,0,0,0.45)"/>
              <!-- Courtyard Halo -->
              <rect x="${b.mapX - 8}" y="${b.mapY - 8}" width="168" height="112" rx="18" fill="rgba(200,155,60,0.12)" stroke="rgba(227,184,89,0.45)" stroke-dasharray="4,3"/>
              <!-- Roof Top-Down Architectural Geometry -->
              <rect x="${b.mapX}" y="${b.mapY}" width="152" height="96" rx="12" fill="#1e293b" stroke="#e3b859" stroke-width="2.5"/>
              <rect x="${b.mapX + 10}" y="${b.mapY + 10}" width="132" height="76" rx="8" fill="#273549" stroke="rgba(227,184,89,0.45)"/>
              <!-- Roof Mechanical / Staircase Skylights -->
              <rect x="${b.mapX + 18}" y="${b.mapY + 18}" width="26" height="22" rx="4" fill="#0f172a" stroke="#64748b"/>
              <rect x="${b.mapX + 108}" y="${b.mapY + 18}" width="26" height="22" rx="4" fill="#0f172a" stroke="#64748b"/>
              <!-- Big House Number Badge -->
              <rect x="${b.mapX + 46}" y="${b.mapY + 14}" width="60" height="32" rx="10" fill="linear-gradient(135deg,#e3b859,#b58325)" style="fill:#d4a644;"/>
              <text x="${b.mapX + 76}" y="${b.mapY + 35}" text-anchor="middle" fill="#0b131e" font-family="Plus Jakarta Sans, sans-serif" font-size="16" font-weight="800">№ ${b.number}</text>
              <!-- Building Name & Free Apts -->
              <text x="${b.mapX + 76}" y="${b.mapY + 64}" text-anchor="middle" fill="#ffffff" font-family="Inter, sans-serif" font-size="11.5" font-weight="700">${b.shortName}</text>
              <text x="${b.mapX + 76}" y="${b.mapY + 80}" text-anchor="middle" fill="#6ee7b7" font-family="Inter, sans-serif" font-size="10.5" font-weight="600">Свободно: ${avail}/${total} · от ${fmtMln(minPrice)}</text>
            </g>
          `;
        }).join('')}

        <!-- Map Legend -->
        <rect x="20" y="498" width="415" height="28" rx="8" fill="rgba(11,19,30,0.82)" stroke="rgba(255,255,255,0.12)"/>
        <text x="34" y="516" fill="#e2e8f0" font-family="Inter, sans-serif" font-size="11.5">👆 Нажмите на любой дом с номером (вид сверху), чтобы открыть его 3D-модель</text>
      </svg>
    `;
  }

  // 2. INTERACTIVE 3D ISOMETRIC BUILDING (10 этажей, по 5 квартир — наведение выделяет этаж!)
  function render3DBuilding(building) {
    const floors = building.floorsCount || 10;
    const floorH = 38;
    const baseY = 470;
    const leftX = 165;
    const midX = 525;
    const rightX = 720;
    const slantLeft = 42;
    const slantRight = 32;

    let floorSvgs = '';
    for (let f = 1; f <= floors; f++) {
      const yBottom = baseY - (f - 1) * floorH;
      const yTop = yBottom - floorH;
      const fApts = building.apartments.filter(a => a.floor === f);
      const freeCount = fApts.filter(a => a.status === 'available').length;
      const soldAll = freeCount === 0;

      // Left Front Facade Polygon
      const frontPts = `${leftX},${yBottom - slantLeft} ${midX},${yBottom} ${midX},${yTop} ${leftX},${yTop - slantLeft}`;
      // Right Side Facade Polygon
      const sidePts = `${midX},${yBottom} ${rightX},${yBottom - slantRight} ${rightX},${yTop - slantRight} ${midX},${yTop}`;

      // 5 illuminated windows on front facade representing 5 apartments!
      let windows = '';
      for (let i = 0; i < 5; i++) {
        const apt = fApts[i];
        const t1 = 0.06 + i * 0.185;
        const t2 = t1 + 0.135;
        const wx1 = leftX + (midX - leftX) * t1;
        const wx2 = leftX + (midX - leftX) * t2;
        const wyBot1 = (yBottom - slantLeft) + slantLeft * t1 - 6;
        const wyBot2 = (yBottom - slantLeft) + slantLeft * t2 - 6;
        const wyTop1 = wyBot1 - 22;
        const wyTop2 = wyBot2 - 22;
        const winColor = !apt
          ? '#334155'
          : apt.status === 'available'
            ? '#34d399'
            : apt.status === 'reserved'
              ? '#fbbf24'
              : '#475569';
        windows += `<polygon points="${wx1},${wyBot1} ${wx2},${wyBot2} ${wx2},${wyTop2} ${wx1},${wyTop1}" fill="${winColor}" opacity="${apt?.status === 'sold' ? '0.45' : '0.88'}" stroke="#0f172a" stroke-width="1"/>`;
      }

      // Side windows
      const sw1 = `${midX + 26},${yBottom - 10} ${midX + 86},${yBottom - 20} ${midX + 86},${yTop - 14} ${midX + 26},${yTop - 4}`;
      const sw2 = `${midX + 110},${yBottom - 24} ${midX + 170},${yBottom - 34} ${midX + 170},${yTop - 28} ${midX + 110},${yTop - 18}`;

      floorSvgs += `
        <g class="floor-3d-group" data-floor-3d="${f}">
          <polygon points="${frontPts}" fill="${f % 2 === 0 ? '#243449' : '#1e2c3f'}" stroke="#0b131e" stroke-width="1.2"/>
          <polygon points="${sidePts}" fill="${f % 2 === 0 ? '#172231' : '#131c29'}" stroke="#0b131e" stroke-width="1.2"/>
          ${windows}
          <polygon points="${sw1}" fill="#38bdf8" opacity="0.28"/>
          <polygon points="${sw2}" fill="#38bdf8" opacity="0.22"/>
          <!-- Hover Golden Highlight Overlay -->
          <polygon class="floor-highlight" points="${frontPts}" fill="rgba(227,184,89,0.34)"/>
          <polygon class="floor-highlight" points="${sidePts}" fill="rgba(227,184,89,0.22)"/>
          <!-- Floor Label Tag on Left -->
          <line x1="${leftX - 18}" y1="${yBottom - slantLeft - 18}" x2="${leftX}" y2="${yBottom - slantLeft - 18}" stroke="rgba(227,184,89,0.5)"/>
          <rect x="46" y="${yBottom - slantLeft - 31}" width="102" height="26" rx="8" fill="${soldAll ? '#1e293b' : '#111d2e'}" stroke="${soldAll ? '#475569' : '#c89b3c'}"/>
          <text x="97" y="${yBottom - slantLeft - 14}" text-anchor="middle" fill="${soldAll ? '#94a3b8' : '#fef08a'}" font-family="Inter, sans-serif" font-size="11.5" font-weight="700">Этаж ${f} (${freeCount}/5)</text>
        </g>
      `;
    }

    const roofY = baseY - floors * floorH;
    const roofPts = `${leftX},${roofY - slantLeft} ${midX},${roofY} ${rightX},${roofY - slantRight} ${rightX - (midX - leftX)},${roofY - slantLeft - slantRight}`;

    return `
      <svg viewBox="0 0 820 535" xmlns="http://www.w3.org/2000/svg">
        <defs>
          <linearGradient id="sky3d" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stop-color="#0b1526"/>
            <stop offset="100%" stop-color="#172840"/>
          </linearGradient>
        </defs>
        <rect width="820" height="535" fill="url(#sky3d)"/>
        <!-- Ground Platform -->
        <polygon points="90,468 535,515 790,452 380,415" fill="#1b2b3f" stroke="rgba(227,184,89,0.35)" stroke-width="1.5"/>
        <!-- Ground Lobby Base -->
        <polygon points="${leftX},${baseY - slantLeft} ${midX},${baseY} ${midX},${baseY + 24} ${leftX},${baseY - slantLeft + 24}" fill="#0f172a" stroke="#c89b3c"/>
        <polygon points="${midX},${baseY} ${rightX},${baseY - slantRight} ${rightX},${baseY - slantRight + 24} ${midX},${baseY + 24}" fill="#09101a" stroke="#9a701c"/>
        <text x="345" y="${baseY - 4}" text-anchor="middle" fill="#e3b859" font-family="Plus Jakarta Sans, sans-serif" font-size="12" font-weight="800">ЛОББИ · ДОМ №${building.number} · VODIY HOUSE</text>

        <!-- 10 Interactive 3D Floors -->
        ${floorSvgs}

        <!-- 3D Roof Cap -->
        <polygon points="${roofPts}" fill="#2b3f59" stroke="#e3b859" stroke-width="2"/>
        <text x="450" y="${roofY - 34}" text-anchor="middle" fill="#fef08a" font-family="Plus Jakarta Sans, sans-serif" font-size="13" font-weight="800">КРЫША · ДОМ №${building.number} (${floors} ЭТАЖЕЙ)</text>

        <!-- Legend -->
        <g font-family="Inter, sans-serif" font-size="11.5" fill="#e2e8f0">
          <rect x="46" y="498" width="12" height="12" rx="3" fill="#34d399"/><text x="64" y="508">Свободна</text>
          <rect x="148" y="498" width="12" height="12" rx="3" fill="#fbbf24"/><text x="166" y="508">Бронь</text>
          <rect x="230" y="498" width="12" height="12" rx="3" fill="#475569"/><text x="248" y="508">Куплена</text>
        </g>
      </svg>
    `;
  }

  // 3. INTERACTIVE TOP-DOWN FLOOR PLAN (Вид сверху на этаж — 5 квартир с номерами, ценами и "Уже куплена")
  function renderFloorPlanTopDown(building, floorNumber) {
    const apts = building.apartments.filter(a => a.floor === floorNumber).sort((a, b) => a.indexOnFloor - b.indexOnFloor);
    // 5 Architectural Apartment Geometries (Top-Down Layout around Central Lift/Hall)
    const slots = [
      { x: 40, y: 40, w: 280, h: 200, roomsPath: 'M180 40 V155 M40 155 H140' },       // Apt 1 (Top-Left)
      { x: 332, y: 40, w: 276, h: 200, roomsPath: 'M468 40 V165 M332 145 H425' },     // Apt 2 (Top-Center)
      { x: 620, y: 40, w: 300, h: 200, roomsPath: 'M765 40 V175 M620 140 H730' },     // Apt 3 (Top-Right)
      { x: 40, y: 318, w: 405, h: 202, roomsPath: 'M210 318 V520 M335 318 V440' },    // Apt 4 (Bottom-Left)
      { x: 515, y: 318, w: 405, h: 202, roomsPath: 'M690 318 V520 M805 318 V440' }    // Apt 5 (Bottom-Right)
    ];

    return `
      <svg viewBox="0 0 960 560" xmlns="http://www.w3.org/2000/svg">
        <rect width="960" height="560" fill="#0f1a29"/>
        <!-- Outer Structural Wall Frame -->
        <rect x="28" y="28" width="904" height="504" rx="14" fill="#162436" stroke="#e2e8f0" stroke-width="5"/>

        <!-- Central Corridor & Elevator / Stairwell Core -->
        <rect x="40" y="248" width="880" height="62" fill="#1e293b" stroke="#475569" stroke-width="1.5"/>
        <rect x="454" y="318" width="52" height="202" fill="#1e293b" stroke="#64748b" stroke-width="1.5"/>
        <text x="480" y="284" text-anchor="middle" fill="#cbd5e1" font-family="Inter, sans-serif" font-size="13" font-weight="700">
          🛗 ЛИФТОВОЙ ХОЛЛ И КОРИДОР · ДОМ №${building.number} · ЭТАЖ ${floorNumber}
        </text>
        <text x="480" y="420" text-anchor="middle" fill="#94a3b8" font-family="Inter, sans-serif" font-size="11" transform="rotate(-90 480 420)">ЛЕСТНИЦА</text>

        <!-- 5 Interactive Apartments -->
        ${apts.slice(0, 5).map((apt, idx) => {
          const s = slots[idx];
          const isAvail = apt.status === 'available';
          const isRes = apt.status === 'reserved';
          const fill = isAvail
            ? 'rgba(16, 185, 129, 0.2)'
            : isRes
              ? 'rgba(245, 158, 11, 0.22)'
              : 'rgba(239, 68, 68, 0.16)';
          const stroke = isAvail ? '#34d399' : isRes ? '#fbbf24' : '#f87171';
          const badgeBg = isAvail ? '#059669' : isRes ? '#d97706' : '#dc2626';
          const statusLabel = isAvail ? fmtMln(apt.price) : isRes ? 'ЗАБРОНИРОВАНА' : 'УЖЕ КУПЛЕНА';

          return `
            <g class="apt-plan-group" data-select-apt="${apt.id}">
              <rect class="apt-outline" x="${s.x}" y="${s.y}" width="${s.w}" height="${s.h}" rx="10" fill="${fill}" stroke="${stroke}" stroke-width="2.5"/>
              <!-- Interior Room Partitions -->
              <path d="${s.roomsPath}" stroke="rgba(255,255,255,0.24)" stroke-width="2" fill="none" stroke-dasharray="5,4"/>
              <!-- Balcony Strip -->
              <rect x="${s.x + 18}" y="${idx < 3 ? s.y - 8 : s.y + s.h - 2}" width="92" height="10" rx="3" fill="#38bdf8" opacity="0.65"/>

              <!-- Apt Number & Specs -->
              <text x="${s.x + s.w / 2}" y="${s.y + 46}" text-anchor="middle" fill="#ffffff" font-family="Plus Jakarta Sans, sans-serif" font-size="19" font-weight="800">
                Кв. №${apt.number}
              </text>
              <text x="${s.x + s.w / 2}" y="${s.y + 72}" text-anchor="middle" fill="#e2e8f0" font-family="Inter, sans-serif" font-size="13" font-weight="600">
                ${apt.rooms}-комн · ${apt.area} м²
              </text>
              <text x="${s.x + s.w / 2}" y="${s.y + 92}" text-anchor="middle" fill="#94a3b8" font-family="Inter, sans-serif" font-size="11.5">
                Кухня ${apt.kitchenArea} м² · Потолки ${apt.ceilingHeight} м
              </text>

              <!-- Price or "Уже куплена" Pill -->
              <rect x="${s.x + s.w / 2 - 92}" y="${s.y + 114}" width="184" height="38" rx="11" fill="${badgeBg}"/>
              <text x="${s.x + s.w / 2}" y="${s.y + 138}" text-anchor="middle" fill="#ffffff" font-family="Plus Jakarta Sans, sans-serif" font-size="14" font-weight="800">
                ${statusLabel}
              </text>

              <text x="${s.x + s.w / 2}" y="${s.y + 174}" text-anchor="middle" fill="#cbd5e1" font-family="Inter, sans-serif" font-size="11">
                Нажмите для просмотра фото и инфо →
              </text>
            </g>
          `;
        }).join('')}
      </svg>
    `;
  }

  return { makePhoto, renderTopDownMap, render3DBuilding, renderFloorPlanTopDown, fmtMln };
})();
