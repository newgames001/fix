# main.py - USERBOT SPIN12 - BAN FIX KHONG PHAN HOI
import re, asyncio, threading, random

from telethon import TelegramClient, events
from telethon.sessions import StringSession
from config import API_ID, API_HASH, SESSION_STRING, NGUON_BOT, NOI_TRA_KQ, PORT, NGUOI_QUAN_LY, CK1_MIN, CK1_MAX, CK2_MIN, CK2_MAX, CK3_MIN, CK3_MAX
from logic_3cau import parse_tien, tinh_ket_qua, ten, TEN, build_idc_ck, parse_idc_ck

# PHAN BIET DOT 1-4 - chi Dot 1-4 moi duoc bao thieu
def la_dot_1_4(text):
    if not text:
        return False
    low = text.lower()
    for k in ['dot 1','dot 2','dot 3','dot 4']:
        if k in low:
            return True
    return False


try:
    from flask import Flask
    app = Flask(__name__)
    @app.route("/")
    def home(): return "Userbot SPIN12 dang chay"
    @app.route("/health")
    def health(): return "OK"
    threading.Thread(target=lambda: app.run(host="0.0.0.0", port=PORT), daemon=True).start()
    print(f"[WEB] Mo cong {PORT}", flush=True)
except Exception as e:
    print(f"[WEB] {e}", flush=True)

states = {}
def lay_state(noibo):
    if noibo not in states:
        states[noibo] = {"gioPhienTruoc": None, "ketQuaPhienTruoc": None, "N": 1, "cuocHienTai": [0]*12, "quyHienTai": 0, "quyBanDau": 0, "phien": None, "da_tra": False}
    return states[noibo]

def parse_tin_linh_hoat(text):
    d = {}
    phien = re.search(r"phien\s*:\s*(\d+)", text, re.I)
    if phien: d["phien"] = phien.group(1)
    noibo = re.search(r"phienNoiBo\s*:\s*(\d+)", text, re.I)
    d["phienNoiBo"] = noibo.group(1) if noibo else (d.get("phien") or "0")
    gio = re.search(r"gioPhienTruoc\s*:\s*([0-9:]+)", text, re.I)
    if gio: d["gioPhienTruoc"] = gio.group(1)
    kq = re.search(r"ketQuaPhienTruoc\s*:\s*\[([^\]]+)\]", text, re.I)
    if kq: d["ketQuaPhienTruoc"] = [int(x) for x in re.findall(r"-?\d+", kq.group(1))]
    n = re.search(r"cuocPhienTruoc\s*:\s*(?:N\s*=\s*)?(\d+)", text, re.I)
    if n: d["N"] = int(n.group(1))
    tt = [0]*12
    co_cuoc = False
    for m in re.finditer(r"id\s*(\d+).*?=\s*([0-9M.,]+)", text):
        try:
            tt[int(m.group(1))] = parse_tien(m.group(2)); co_cuoc = True
        except: pass
    if not co_cuoc:
        for m in re.finditer(r"(\d+)\s*—[^:]+:\s*([0-9M.,]+)\s*Gói", text):
            try:
                tt[int(m.group(1))] = parse_tien(m.group(2)); co_cuoc = True
            except: pass
    if co_cuoc: d["cuocHienTai"] = tt
    qht = re.search(r"quyHienTai\s*:\s*([0-9M.,]+)", text, re.I)
    if qht: d["quyHienTai"] = parse_tien(qht.group(1))
    qbd = re.search(r"quyBanDau\s*:\s*([0-9M.,]+)", text, re.I)
    if qbd: d["quyBanDau"] = parse_tien(qbd.group(1))
    con = re.search(r"còn\s*(\d+)s", text)
    mgs = re.search(r"mocGui\s*:\s*(.+)", text, re.I)
    moc_str = mgs.group(1).strip() if mgs else ""
    d["mocGui_str"] = moc_str
    mgn = re.search(r"(\d+)\s*s", moc_str)
    if mgn: d["mocGui"] = int(mgn.group(1)); d["con"] = int(mgn.group(1))
    elif "phien moi" in moc_str.lower(): d["mocGui"] = 999; d["con"] = 999
    if con: d["con"] = int(con.group(1))
    if "gioPhienTruoc" in d and "ketQuaPhienTruoc" in d:
        return "phien_truoc", d
    if "cuocHienTai" in d or "con" in d or "quyHienTai" in d:
        return "cap_nhat", d
    if "phien" in d:
        return "phien_chua_du", d
    return None, d

if not SESSION_STRING or API_ID == 0:
    print("THIEU SESSION_STRING / API_ID", flush=True)
    raise SystemExit(1)

client = TelegramClient(StringSession(SESSION_STRING), API_ID, API_HASH)

@client.on(events.NewMessage)
async def on_moi_tin(event):
    if event.out:
        return
    text = event.raw_text or ""
    # DA GHI CUOC -> OKE OKE
    if "ĐÃ GHI CƯỢC" in text or "DA GHI CUOC" in text:
        await event.reply("Oke Oke")
        print(f"[DA GHI CUOC] Da nhan, reply Oke Oke, KHONG bao thieu", flush=True)
        return
    try:
        sender = await event.get_sender()
        ten_gui = getattr(sender, "username", "") or getattr(sender, "title", "") or str(getattr(sender, "id", "?"))
    except:
        ten_gui = "?"
    print(f"[NHAN TIN] tu {ten_gui}: {text[:300]}", flush=True)
    if NGUOI_QUAN_LY and ten_gui == NGUOI_QUAN_LY and "IDC" in text.upper() and "CK" in text.upper():
        pairs2, err = parse_idc_ck(text)
        if err:
            await event.reply(f"⚠️ Lệnh IDC/CK sai: {err}")
            return
        idc2 = "-".join(str(i) for i, _ in pairs2)
        ck2 = "-".join(str(v // 1000) for _, v in pairs2)
        await event.reply(f"✅ Đã nhận lệnh IDC/CK:\nIDC: {idc2}\nCK: {ck2}\nTổng cược: {sum(v for _, v in pairs2):,} Gói")
        return
    if "phien" not in text.lower() and "cuoc" not in text.lower() and "quy" not in text.lower() and "còn" not in text.lower():
        return
    loai, d = parse_tin_linh_hoat(text)
    if loai is None:
        await event.reply("⚠️ Bot đã nhận tin nhưng không hiểu format.\nGửi lại theo mẫu:\nphien: 12\ngioPhienTruoc: 11:03\nketQuaPhienTruoc: [0, 1, 2]\ncuocPhienTruoc: N = 2\ncuocHienTai:\n  id 2 (Dan) = 57000\nquyHienTai: 100000\nquyBanDau: 100000")
        return
    st = lay_state(d.get("phienNoiBo", "0"))
    st["phien"] = d.get("phien", st.get("phien"))
    if loai == "phien_truoc":
        st.update({"gioPhienTruoc": d.get("gioPhienTruoc"), "ketQuaPhienTruoc": d.get("ketQuaPhienTruoc"), "N": d.get("N", 1), "da_tra": False})
        print(f"[PHIEN TRUOC] phien {st['phien']} | gio {st['gioPhienTruoc']} | kq {st['ketQuaPhienTruoc']} | N={st['N']}", flush=True)
        # CAU 1 TINH NGAY - Cau 1 chi can KQ phien truoc
        _ten = ['Tý','Sửu','Dần','Mão','Hợi','Rắn','Ngọ','Mùi','Thân','Dậu','Tuất','Rồng']
        _cau1_txt = 'Cầu 1: ...'
        try:
            # FIX: KHONG dung bien kq (khong co trong handler), tu parse lai tu text
            import re as _re2
            _m2 = _re2.search(r'ketQuaPhienTruoc:\s*\[([^\]]+)\]', text) or _re2.search(r'KQ:\s*\[([^\]]+)\]', text) or _re2.search(r'\[([0-9,\s]+)\]', text)
            _kq_str = _m2.group(1) if _m2 else ''
            _kq_list = [int(x.strip()) for x in _kq_str.split(',') if x.strip() != '']
            _n = len(_kq_list)  # FIX N: N = so con trong KQ, VD [4,1,9] -> N=3
            try:
                import logic_3cau as _lc
                _fn = getattr(_lc, 'tinh_cau1', None) or getattr(_lc, 'cau1', None) or getattr(_lc, 'tinh_cau_1', None)
                if _fn is not None:
                    _c1 = _fn(_kq_list)
                    _cau1_txt = f'Cầu 1: {_c1}'
                else:
                    raise Exception('khong co ham tinh_cau1')
            except Exception:
                # FIX DONG 143: _vm KHONG lay KQ cuoi, tinh dung logic that muc 4
                import re as _re2
                _m_gio = _re2.search(r'gioPhienTruoc:\s*([0-9:]+)', text) or _re2.search(r'Giờ:\s*([0-9:]+)', text)
                _m_n2 = _re2.search(r'cuocPhienTruoc:\s*(\d+)', text)
                _m_kq2 = _re2.search(r'ketQuaPhienTruoc:\s*\[([^\]]+)\]', text) or _re2.search(r'KQ:\s*\[([^\]]+)\]', text)
                if _m_kq2: _kq_list = [int(x.strip()) for x in _m_kq2.group(1).split(',') if x.strip() != '']
                _gio = _m_gio.group(1) if _m_gio else '00:00'
                _N = int(_m_n2.group(1)) if _m_n2 else len(_kq_list)
                if _N <= 0: _N = 1
                _n = _N
                _tg = sum(int(ch) for ch in _gio if ch.isdigit())
                _is = sum(_kq_list)
                _tong0 = _tg + _is + 1
                _tong = _tong0
                while _tong > 12: _tong -= _N
                _v = _tong if _tong != 0 else 12
                _vm = _v + 1
                if _vm > 12: _vm = 1
                _thuong = (_vm - 1) % 12
                _dao = (12 - _vm) % 12
                _id_chot = _thuong  # THONG TIN chua co quy -> lay THUONG
                _thuong = (_vm - 1) % 12
                _dao = (12 - _vm) % 12
                # FIX DUNG DONG 146: chi hien 1 con: Cau 1: Ten (id), lay THUONG mac dinh
                _id_chot = _thuong
                _cau1_txt = f'Cầu 1: {_ten[_id_chot]} ({_id_chot})'
        except Exception as _e:
            _cau1_txt = f'Cầu 1: ... (loi tinh {_e})'
        await event.reply(f"✅ Đã nhận THÔNG TIN PHIÊN TRƯỚC - phiên {st['phien']}\nGiờ: {st['gioPhienTruoc']} | KQ: {st['ketQuaPhienTruoc']} | N={st['N']}\n{_cau1_txt}\nGửi tiếp CẬP NHẬT CƯỢC để bot tính Cầu 2 + Cầu 3.")
        return
    if loai == "phien_chua_du":
        await event.reply(f"⚠️ Mới nhận phien {d.get('phien')} nhưng thiếu gioPhienTruoc / ketQuaPhienTruoc.\nGửi thêm 2 dòng đó nữa.")
        return
    if "cuocHienTai" in d: st["cuocHienTai"] = d["cuocHienTai"]
    if "quyHienTai" in d: st["quyHienTai"] = d["quyHienTai"]
    if "quyBanDau" in d: st["quyBanDau"] = d["quyBanDau"]
    con = d.get("con")
    print(f"[CAP NHAT] phien {st['phien']} còn {con}s | TT={st['cuocHienTai']} | quy={st['quyHienTai']}/{st['quyBanDau']}", flush=True)
    if con is not None and con != 3:
        return
    if st.get("da_tra"):
        return
    st["da_tra"] = True
    if con == 3:
        await asyncio.sleep(0.02)  # 0.02s = 20ms, tong IDC+CK < 0.2s  # Dot 4 sleep 0.5s de xem truc tiep
    # FIX DUT DIEM: states key = phienNoiBo, THONG TIN 067 (7593) vs CAP NHAT 068 (7594) khac key -> st moi gio=None
    # Nen neu st hien tai chua co gio/KQ thi lay THONG TIN gan nhat trong states (key nao co gio/KQ) copy sang, giu nguyen st['phien'] = 068
    if st.get("gioPhienTruoc") is None or st.get("ketQuaPhienTruoc") is None:
        try:
            _last = None
            for _k in list(states.keys()):
                _v = states.get(_k)
                if isinstance(_v, dict) and _v.get("gioPhienTruoc") is not None and _v.get("ketQuaPhienTruoc") is not None:
                    _last = _v
            if _last is not None:
                _phien_giu = st.get("phien")
                _da_tra_giu = st.get("da_tra")
                _cuoc_giu = st.get("cuocHienTai")
                _quy_giu = (st.get("quyHienTai"), st.get("quyBanDau"))
                st.update({"gioPhienTruoc": _last.get("gioPhienTruoc"), "ketQuaPhienTruoc": _last.get("ketQuaPhienTruoc"), "N": _last.get("N", 1)})
                st["phien"] = _phien_giu
                st["da_tra"] = _da_tra_giu
                if _cuoc_giu is not None: st["cuocHienTai"] = _cuoc_giu
                print(f"[FIX PHIENNOIBO] dung THONG TIN gan nhat gio {st['gioPhienTruoc']} KQ {st['ketQuaPhienTruoc']} N={st['N']} cho phien {_phien_giu}", flush=True)
        except Exception as _e2:
            print(f"[FIX PHIENNOIBO LOI] {_e2}", flush=True)
    if st["gioPhienTruoc"] is None or st["ketQuaPhienTruoc"] is None:
        await event.reply(f"⚠️ Phiên {st['phien']} thiếu tài nguyên phiên trước, gửi THÔNG TIN PHIÊN TRƯỚC trước.")
        return
    c1, c2, c3, (f1, f2, r1, r2) = tinh_ket_qua(st)
    idc, ck, pairs = build_idc_ck(f1, f2, c3['id'], None, None, None, CK1_MIN, CK1_MAX, CK2_MIN, CK2_MAX, CK3_MIN, CK3_MAX)
    canh_bao = "\n⚠️ quyBanDau = 0 -> ĐẢO = THƯỜNG." if st["quyBanDau"] <= 0 else ""
    msg = (f"🎰 SPIN12 — KQ PHIÊN {st['phien']} (tính ở 2s cuối)\n"
           f"Cầu 1: {ten(f1)} | {'ĐẢO' if c1['dao'] else 'THƯỜNG'} | tg={c1['tg']} is={c1['is']} tong0={c1['tong0']} N={c1['N']} vm={c1['viTri']}\n"
           f"Cầu 2: {ten(f2)} | {c2['side']} | hi={[TEN[i] for i in c2['hi']]} lo={[TEN[i] for i in c2['lo']]}\n"
           f"Cầu 3: {ten(c3['id'])} | {c3['m']}\n"
           f"Chốt: [{f1}, {f2}, {c3['id']}] = {TEN[f1]} - {TEN[f2]} - {TEN[c3['id']]}{canh_bao}\n"
           f"\n📋 LỆNH ĐẶT CƯỢC (CK RANDOM mỗi phiên):\nIDC: {idc}\nCK: {ck}\n"
           f"Ghép cặp: " + " + ".join(f"{TEN[i]} {v:,} Gói" for i, v in pairs))
    await event.reply(msg)
    # Gui RIENG 2 tin THUAN sang CafeSuaDa_bot, khong reply
    try:
        # TANG TOC 0.2s: gui IDC + CK song song, khong doi nhau
        await client.send_message(NGUON_BOT, f"IDC: {idc}")
        await asyncio.sleep(0.02)
        await client.send_message(NGUON_BOT, f"CK: {ck}")
        # da xoa IDC lan 2
        await asyncio.sleep(0.02)  # 0.02s = 20ms, tong IDC+CK < 0.2s
        print(f"[DA GUI BOT] IDC: {idc} | CK: {ck} -> {NGUON_BOT}", flush=True)
    except Exception as e:
        print(f"[LOI GUI BOT] {e}", flush=True)
    print(f"[TRA KQ]\n{msg}", flush=True)

if __name__ == "__main__":
    print("Userbot SPIN12 (Render) dang chay - nghe TAT CA tin...", flush=True)
    with client:
        client.run_until_disconnected()
