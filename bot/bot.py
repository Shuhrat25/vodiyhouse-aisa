#!/usr/bin/env python3
"""
Vodiy House · AISA — Telegram Bot + Embedded 3D Mini App (Zero-Dependency Python)
Works out of the box on Python 3.8+ (including Python 3.15) with no pip installs needed!
"""

import json
import os
import sys
import time
import urllib.error
import urllib.parse
import urllib.request

WEBAPP_URL = "https://vodiyhouse-aisa.vercel.app"
BASE_DIR = os.path.dirname(os.path.abspath(__file__))
TOKEN_FILE = os.path.join(BASE_DIR, "bot_token.txt")
LEADS_FILE = os.path.join(BASE_DIR, "leads.json")

BUILDINGS = [
    {
        "id": "b1",
        "num": 1,
        "name": "ЖК «Сайилгох Премиум» — Дом №1",
        "address": "г. Фергана, ул. Сайилгох, 4",
        "district": "Центр Ферганы",
        "infra": [
            "🚌 Ост. «Сайилгох» — маршрутки №14, №22, №8 (2 мин пешком)",
            "🏥 Поликлиника №2 и аптека 24/7 (5 мин пешком)",
            "🏫 Школа №14 и детсад «Зиё» (4 мин пешком)",
            "🌳 Парк им. Аль-Фаргоний (6 мин пешком)",
        ],
        "apts": [
            {"num": 21, "floor": 5, "rooms": 1, "area": 44, "price": "429 млн сум", "status": "Свободна"},
            {"num": 22, "floor": 5, "rooms": 2, "area": 64, "price": "624 млн сум", "status": "Свободна"},
            {"num": 24, "floor": 5, "rooms": 2, "area": 68, "price": "663 млн сум", "status": "Свободна"},
            {"num": 25, "floor": 5, "rooms": 3, "area": 94, "price": "917 млн сум", "status": "Свободна"},
        ],
    },
    {
        "id": "b2",
        "num": 2,
        "name": "ЖК «Сайилгох Парк» — Дом №2",
        "address": "г. Фергана, ул. Сайилгох, 10",
        "district": "Парковая зона",
        "infra": [
            "🌳 Парк им. Аль-Фаргоний (2 мин пешком)",
            "🚌 Маршрутки №14, №22 (3 мин пешком)",
            "🏥 Поликлиника №2 (5 мин пешком)",
        ],
        "apts": [
            {"num": 16, "floor": 4, "rooms": 1, "area": 44, "price": "405 млн сум", "status": "Свободна"},
            {"num": 18, "floor": 4, "rooms": 3, "area": 88, "price": "809 млн сум", "status": "Свободна"},
        ],
    },
    {
        "id": "b3",
        "num": 3,
        "name": "ЖК «Водий Сити» — Дом №3",
        "address": "г. Фергана, пр. Ал-Фаргоний, 52",
        "district": "Проспект Ал-Фаргоний",
        "infra": [
            "🏥 Городская поликлиника №2 (3 мин пешком)",
            "🏫 Школа №14 (4 мин пешком)",
            "🚌 Маршрутки №8, №14, №19 (2 мин пешком)",
        ],
        "apts": [
            {"num": 11, "floor": 3, "rooms": 1, "area": 44, "price": "381 млн сум", "status": "Свободна"},
            {"num": 14, "floor": 3, "rooms": 2, "area": 68, "price": "588 млн сум", "status": "Свободна"},
        ],
    },
    {
        "id": "b4",
        "num": 4,
        "name": "ЖК «Киргили Резиденс» — Дом №4",
        "address": "г. Фергана, массив Киргили, ул. Мустакиллик, 18",
        "district": "Массив Киргили",
        "infra": [
            "🛍️ ТЦ «Водий Маркет» и аптека (3 мин пешком)",
            "🚌 Конечная маршруток №14, №22 (2 мин пешком)",
            "🏫 Школа и детский сад во дворе (2 мин пешком)",
        ],
        "apts": [
            {"num": 11, "floor": 3, "rooms": 1, "area": 44, "price": "344 млн сум", "status": "Свободна"},
            {"num": 12, "floor": 3, "rooms": 2, "area": 64, "price": "501 млн сум", "status": "Свободна"},
            {"num": 15, "floor": 3, "rooms": 3, "area": 94, "price": "736 млн сум", "status": "Свободна"},
        ],
    },
]


def load_token():
    token = os.environ.get("BOT_TOKEN", "").strip()
    if token:
        return token
    if os.path.exists(TOKEN_FILE):
        with open(TOKEN_FILE, "r", encoding="utf-8") as f:
            token = f.read().strip()
            if token:
                return token
    print("[ERROR] BOT_TOKEN not found! Put your @BotFather token into bot/bot_token.txt")
    sys.exit(1)


def tg_call(token, method, payload=None):
    url = f"https://api.telegram.org/bot{token}/{method}"
    data = json.dumps(payload or {}).encode("utf-8")
    req = urllib.request.Request(url, data=data, headers={"Content-Type": "application/json"})
    try:
        with urllib.request.urlopen(req, timeout=35) as resp:
            return json.loads(resp.read().decode("utf-8"))
    except urllib.error.HTTPError as e:
        print(f"[TG HTTP ERROR] {method}: {e.code} {e.read().decode('utf-8', 'ignore')}")
        return None
    except Exception as e:
        print(f"[TG ERROR] {method}: {e}")
        return None


def main_menu_keyboard():
    return {
        "inline_keyboard": [
            [{"text": "🏢 Открыть 3D-приложение Vodiy House", "web_app": {"url": WEBAPP_URL}}],
            [{"text": "🗺️ Выбрать дом по адресу", "callback_data": "list_buildings"}],
            [
                {"text": "🏠 1-комн", "callback_data": "rooms:1"},
                {"text": "🏠 2-комн", "callback_data": "rooms:2"},
                {"text": "🏠 3-комн", "callback_data": "rooms:3"},
            ],
            [{"text": "📞 Связаться с отделом продаж", "callback_data": "contact"}],
        ]
    }


def save_lead(lead):
    leads = []
    if os.path.exists(LEADS_FILE):
        try:
            with open(LEADS_FILE, "r", encoding="utf-8") as f:
                leads = json.load(f)
        except Exception:
            leads = []
    leads.insert(0, lead)
    with open(LEADS_FILE, "w", encoding="utf-8") as f:
        json.dump(leads, f, ensure_ascii=False, indent=2)


def send_start(token, chat_id, first_name=""):
    text = (
        f"👋 Здравствуйте{', ' + first_name if first_name else ''}!\n\n"
        "Добро пожаловать в официальный бот <b>Vodiy House · AISA</b> — новостройки Ферганы.\n\n"
        "✨ Нажмите <b>«🏢 Открыть 3D-приложение»</b>, чтобы:\n"
        "• Выбрать дом на карте сверху\n"
        "• Посмотреть 3D-фасад и выбрать этаж\n"
        "• Увидеть план этажа с ценами и статусом «Уже куплена»\n"
        "• Изучить фото квартир, маршрутки, больницы и оформить бронь!\n\n"
        "Или просто напишите в чат улицу/район (например: <code>Сайилгох</code> или <code>Киргили</code>)."
    )
    tg_call(token, "sendMessage", {
        "chat_id": chat_id,
        "text": text,
        "parse_mode": "HTML",
        "reply_markup": main_menu_keyboard(),
    })


def handle_callback(token, cb):
    cb_id = cb["id"]
    chat_id = cb["message"]["chat"]["id"]
    user = cb.get("from", {})
    data = cb.get("data", "")
    tg_call(token, "answerCallbackQuery", {"callback_query_id": cb_id})

    if data == "menu":
        send_start(token, chat_id, user.get("first_name", ""))
        return

    if data == "list_buildings":
        kb = [
            [{"text": f"🏢 Дом №{b['num']} · {b['address']}", "callback_data": f"b:{b['id']}"}]
            for b in BUILDINGS
        ]
        kb.append([{"text": "🏢 Открыть 3D-карту в приложении", "web_app": {"url": WEBAPP_URL}}])
        kb.append([{"text": "⬅️ Главное меню", "callback_data": "menu"}])
        tg_call(token, "sendMessage", {
            "chat_id": chat_id,
            "text": "📍 <b>Дома Vodiy House в Фергане</b>\nВыберите дом, чтобы посмотреть квартиры и инфраструктуру:",
            "parse_mode": "HTML",
            "reply_markup": {"inline_keyboard": kb},
        })
        return

    if data.startswith("b:"):
        b_id = data.split(":", 1)[1]
        b = next((x for x in BUILDINGS if x["id"] == b_id), None)
        if not b:
            return
        infra_txt = "\n".join(b["infra"])
        kb = [
            [{"text": f"🔑 Кв. №{a['num']} ({a['rooms']}-комн, {a['area']} м²) — {a['price']}", "callback_data": f"apt:{b['id']}:{a['num']}"}]
            for a in b["apts"]
        ]
        kb.append([{"text": f"🏢 Смотреть Дом №{b['num']} в 3D-приложении", "web_app": {"url": WEBAPP_URL}}])
        kb.append([{"text": "⬅️ К списку домов", "callback_data": "list_buildings"}])
        tg_call(token, "sendMessage", {
            "chat_id": chat_id,
            "text": f"🏢 <b>{b['name']}</b>\n📍 {b['address']}\n\n🌆 <b>Инфраструктура рядом:</b>\n{infra_txt}\n\nВыберите квартиру:",
            "parse_mode": "HTML",
            "reply_markup": {"inline_keyboard": kb},
        })
        return

    if data.startswith("rooms:"):
        rooms = int(data.split(":", 1)[1])
        kb = []
        for b in BUILDINGS:
            for a in b["apts"]:
                if a["rooms"] == rooms:
                    kb.append([{"text": f"Дом №{b['num']} · Кв. №{a['num']} ({a['area']} м²) — {a['price']}", "callback_data": f"apt:{b['id']}:{a['num']}"}])
        kb.append([{"text": "🏢 Открыть 3D-подбор", "web_app": {"url": WEBAPP_URL}}])
        kb.append([{"text": "⬅️ Главное меню", "callback_data": "menu"}])
        tg_call(token, "sendMessage", {
            "chat_id": chat_id,
            "text": f"🔍 <b>Свободные {rooms}-комнатные квартиры в Фергане:</b>",
            "parse_mode": "HTML",
            "reply_markup": {"inline_keyboard": kb},
        })
        return

    if data.startswith("apt:"):
        _, b_id, num_s = data.split(":")
        b = next((x for x in BUILDINGS if x["id"] == b_id), None)
        a = next((x for x in b["apts"] if str(x["num"]) == num_s), None) if b else None
        if not b or not a:
            return
        infra_txt = "\n".join(b["infra"])
        kb = [
            [{"text": "🔑 Забронировать эту квартиру", "callback_data": f"book:{b['id']}:{a['num']}"}],
            [{"text": "🏢 Посмотреть планировку и фото в 3D-приложении", "web_app": {"url": WEBAPP_URL}}],
            [{"text": "📞 Связаться с продавцом", "callback_data": "contact"}],
            [{"text": "⬅️ Назад к дому", "callback_data": f"b:{b['id']}"}],
        ]
        tg_call(token, "sendMessage", {
            "chat_id": chat_id,
            "text": (
                f"🔑 <b>Квартира №{a['num']} · {a['rooms']}-комнатная ({a['area']} м²)</b>\n"
                f"🏢 {b['name']}, Этаж {a['floor']}\n"
                f"📍 {b['address']}\n"
                f"💰 Цена: <b>{a['price']}</b> (рассрочка 0% до 36 мес)\n\n"
                f"🌆 <b>Рядом с домом:</b>\n{infra_txt}"
            ),
            "parse_mode": "HTML",
            "reply_markup": {"inline_keyboard": kb},
        })
        return

    if data.startswith("book:"):
        _, b_id, num_s = data.split(":")
        b = next((x for x in BUILDINGS if x["id"] == b_id), None)
        a = next((x for x in b["apts"] if str(x["num"]) == num_s), None) if b else None
        if not b or not a:
            return
        name = f"{user.get('first_name', '')} {user.get('last_name', '')}".strip() or user.get("username", "Клиент")
        save_lead({
            "time": time.strftime("%d.%m.%Y %H:%M"),
            "chat_id": chat_id,
            "user": name,
            "username": user.get("username", ""),
            "building": b["name"],
            "apt": a["num"],
            "price": a["price"],
        })
        tg_call(token, "sendMessage", {
            "chat_id": chat_id,
            "text": (
                f"✅ <b>Заявка на Кв. №{a['num']} ({b['name']}) принята!</b>\n\n"
                "Менеджер отдела продаж Vodiy House свяжется с вами в ближайшее время.\n"
                "Вы также можете открыть 3D-приложение для просмотра других вариантов:"
            ),
            "parse_mode": "HTML",
            "reply_markup": main_menu_keyboard(),
        })
        return

    if data == "contact":
        tg_call(token, "sendMessage", {
            "chat_id": chat_id,
            "text": (
                "📞 <b>Отдел продаж Vodiy House (Фергана)</b>\n\n"
                "• Телефон: <b>+998 90 555 01 01</b>\n"
                "• Офис: г. Фергана, ул. Сайилгох, 4\n"
                "• График: Ежедневно с 09:00 до 20:00"
            ),
            "parse_mode": "HTML",
            "reply_markup": main_menu_keyboard(),
        })


def handle_message(token, msg):
    chat_id = msg["chat"]["id"]
    text = (msg.get("text") or "").strip()
    user = msg.get("from", {})
    if not text or text.startswith("/start"):
        send_start(token, chat_id, user.get("first_name", ""))
        return

    q = text.lower()
    matches = [b for b in BUILDINGS if q in f"{b['name']} {b['address']} {b['district']} дом {b['num']}".lower()]
    if matches:
        kb = [[{"text": f"🏢 Дом №{b['num']} · {b['address']}", "callback_data": f"b:{b['id']}"}] for b in matches]
        kb.append([{"text": "🏢 Открыть на 3D-карте", "web_app": {"url": WEBAPP_URL}}])
        tg_call(token, "sendMessage", {
            "chat_id": chat_id,
            "text": f"🔍 По запросу «<b>{text}</b>» найдено домов: {len(matches)}",
            "parse_mode": "HTML",
            "reply_markup": {"inline_keyboard": kb},
        })
    else:
        tg_call(token, "sendMessage", {
            "chat_id": chat_id,
            "text": "Не нашёл такой адрес. Попробуйте написать <code>Сайилгох</code>, <code>Ал-Фаргоний</code> или <code>Киргили</code> — либо откройте 3D-приложение:",
            "parse_mode": "HTML",
            "reply_markup": main_menu_keyboard(),
        })


def setup_menu_button(token):
    tg_call(token, "setChatMenuButton", {
        "menu_button": {
            "type": "web_app",
            "text": "🏢 3D Квартиры",
            "web_app": {"url": WEBAPP_URL},
        }
    })


def main():
    token = load_token()
    me = tg_call(token, "getMe")
    if not me or not me.get("ok"):
        print("[ERROR] Invalid BOT_TOKEN or network issue.")
        sys.exit(1)
    setup_menu_button(token)
    print(f"[OK] Bot @{me['result']['username']} is running! Mini App URL: {WEBAPP_URL}")
    print("[INFO] Press Ctrl+C to stop.")

    offset = 0
    while True:
        res = tg_call(token, "getUpdates", {"offset": offset, "timeout": 25})
        if res and res.get("ok"):
            for upd in res.get("result", []):
                offset = upd["update_id"] + 1
                if "message" in upd:
                    handle_message(token, upd["message"])
                elif "callback_query" in upd:
                    handle_callback(token, upd["callback_query"])
        else:
            time.sleep(2)


if __name__ == "__main__":
    main()
