# USERBOT SPIN12 - BAN RENDER - CHAY 24/7
# Render khong cho nhap OTP truc tiep, nen dung SESSION_STRING (lay o may tinh bang file lay_session.py)
# Luong: CafeSuaDa_bot gui 4 tin/phien -> tin "con 3s" -> doi 1s -> tinh o 2s cuoi -> gui KQ
import re, asyncio, threading
from telethon import TelegramClient, events
from telethon.sessions import StringSession
from config import API_ID, API_HASH, SESSION_STRING, NGUON_BOT, NOI_TRA_KQ, PORT, NGUOI_QUAN_LY, CK1_NGHIN, CK2_NGHIN, CK3_NGHIN
from logic_3cau import parse_tien, tinh_ket_qua, ten, TEN, build_idc_ck, parse_idc_ck

# --- Web nho de Render khong tat service (free tier) ---
# Render Web Service can 1 cong HTTP mo. Bot chay song song ben trong.
try:
    from flask import Flask
    app = Flask(__name__)
    @app.route("/")
    def home(): return "Userbot SPIN12 dang chay"
    @app.route("/health")
    def health(): return "OK"
    threading.Thread(target=lambda: app.run(host="0.0.0.0", port=PORT), daemon=True).start()
    print(f"[WEB] Mo cong {PORT} de Render giu service song")
except Exception as e:
    print(f"[WEB] Khong mo duoc web: {e} (neu chay Background Worker thi khong can)")

states = {}
def lay_state(noibo):
    if noibo not in states:
        states[noibo] = {"gioPhienTruoc": None, "ketQuaPhienTruoc": None, "N": 1,
                          "cuocHienTai": [0]*12, "quyHienTai": 0, "quyBanDau": 0,
                          "phien": None, "da_tra": False}
    return states[noibo]

def parse_tin(text):
    phien = re.search(r"phien:\s*(\d+)", text)
    noibo = re.search(r"phienNoiBo:\s*(\d+)", text)
    if not phien or not noibo: return None, {}
    d = {"phien": phien.group(1), "phienNoiBo": noibo.group(1)}
    if "THÔNG TIN PHIÊN TRƯỚC" in text:
        g = re.search(r"gioPhienTruoc:\s*([\d:]+)", text)
        kq = re.search(r"ketQuaPhienTruoc:\s*\[([^\]]+)\]", text)
        n = re.search(r"cuocPhienTruoc:\s*(\d+)", text)
        d.update({"gioPhienTruoc": g.group(1) if g else None,
                  "ketQuaPhienTruoc": [int(x) for x in kq.group(1).split(",")] if kq else None,
                  "N": int(n.group(1)) if n else 1})
        return "phien_truoc", d
    if "CẬP NHẬT CƯỢC" in text:
        con = re.search(r"còn\s*(\d+)s", text)
        d["con"] = int(con.group(1)) if con else None
        tt = [0]*12
        for m in re.finditer(r"(\d+)\s*—[^:]+:\s*([0-9M.,]+)\s*Gói", text):
            tt[int(m.group(1))] = parse_tien(m.group(2))
        d["cuocHienTai"] = tt
        qht = re.search(r"quyHienTai:\s*([0-9M.,]+)\s*Gói", text)
        qbd = re.search(r"quyBanDau:\s*([0-9M.,]+)\s*Gói", text)
        d["quyHienTai"] = parse_tien(qht.group(1)) if qht else 0
        d["quyBanDau"] = parse_tien(qbd.group(1)) if qbd else 0
        return "cap_nhat", d
    return None, d

if not SESSION_STRING or API_ID == 0:
    print("THIEU SESSION_STRING / API_ID. Doc file HUONG_DAN_RENDER.txt buoc 1-2.")
    raise SystemExit(1)

client = TelegramClient(StringSession(SESSION_STRING), API_ID, API_HASH)

@client.on(events.NewMessage(from_users=NGUON_BOT))
async def on_tin(event):
    text = event.raw_text or ""
    loai, d = parse_tin(text)
    if not loai: return
    st = lay_state(d["phienNoiBo"]); st["phien"] = d["phien"]
    if loai == "phien_truoc":
        st.update({"gioPhienTruoc": d["gioPhienTruoc"], "ketQuaPhienTruoc": d["ketQuaPhienTruoc"], "N": d["N"], "da_tra": False})
        print(f"[PHIÊN TRƯỚC] phien {d['phien']} | gio {d['gioPhienTruoc']} | kq {d['ketQuaPhienTruoc']} | N={d['N']}", flush=True)
        return
    st.update({"cuocHienTai": d["cuocHienTai"], "quyHienTai": d["quyHienTai"], "quyBanDau": d["quyBanDau"]})
    print(f"[CẬP NHẬT] phien {d['phien']} còn {d['con']}s | TT={d['cuocHienTai']} | quy={d['quyHienTai']}/{d['quyBanDau']}", flush=True)
    if d["con"] == 3 and not st["da_tra"]:
        st["da_tra"] = True
        await asyncio.sleep(1)
        if st["gioPhienTruoc"] is None or st["ketQuaPhienTruoc"] is None:
            await client.send_message(NOI_TRA_KQ, f"⚠️ Phiên {st['phien']} thiếu tài nguyên phiên trước, không tính được.")
            return
        c1, c2, c3, (f1, f2, r1, r2) = tinh_ket_qua(st)
        canh_bao = "\n⚠️ quyBanDau = 0 (nguồn gửi sai) -> ĐẢO = THƯỜNG, bảo vệ quỹ tắt." if st["quyBanDau"] <= 0 else ""
        idc, ck, pairs = build_idc_ck(f1, f2, c3['id'], CK1_NGHIN, CK2_NGHIN, CK3_NGHIN)
        ghep = "\n".join([f"- {TEN[i]} ({i}) = {v:,} Gói" for i, v in pairs])
        msg = (f"🎰 SPIN12 — KQ PHIÊN {st['phien']} (tính ở 2s cuối)\n"
               f"Cầu 1: {ten(f1)} | {'ĐẢO' if c1['dao'] else 'THƯỜNG'} | tg={c1['tg']} is={c1['is']} tong0={c1['tong0']} N={c1['N']} vm={c1['viTri']}\n"
               f"Cầu 2: {ten(f2)} | {c2['side']} | hi={[TEN[i] for i in c2['hi']]} lo={[TEN[i] for i in c2['lo']]}{' | đã loại Rồng' if r2 else ''}\n"
               f"Cầu 3: {ten(c3['id'])} | {c3['m']}\n"
               f"Chốt: [{f1}, {f2}, {c3['id']}] = {TEN[f1]} - {TEN[f2]} - {TEN[c3['id']]}{' | đã loại Rồng cầu 1' if r1 else ''}{canh_bao}\n"
               f"\n📋 LỆNH ĐẶT CƯỢC (copy gửi bot game):\nIDC: {idc}\nCK: {ck}\n"
               f"Ghép cặp:\n{ghep}")
        await client.send_message(NOI_TRA_KQ, msg)
        print(f"[TRẢ KQ]\n{msg}", flush=True)

if __name__ == "__main__":
    print("Userbot SPIN12 (Render) dang chay...", flush=True)
    with client:
        client.run_until_disconnected()


# --- Nghe lenh IDC/CK tay cua quan ly ---
# Quan ly gui: IDC: 11-8-6 + CK: 8-100-1000 -> userbot xac nhan ghep cap + forward ve NOI_TRA_KQ
# Chi nghe khi NGUOI_QUAN_LY co gia tri. Neu de trong thi bo qua.
@client.on(events.NewMessage())
async def on_lenh_idc(event):
    if not NGUOI_QUAN_LY: return
    try:
        sender = await event.get_sender()
        uname = getattr(sender, "username", "") or ""
    except:
        return
    if uname.lower() != NGUOI_QUAN_LY.lower(): return
    text = event.raw_text or ""
    if "IDC" not in text.upper() or "CK" not in text.upper(): return
    pairs, err = parse_idc_ck(text)
    if err:
        await event.reply(f"⚠️ Lệnh IDC/CK sai: {err}")
        return
    idc = "-".join(str(i) for i, _ in pairs)
    ck = "-".join(str(v // 1000) for _, v in pairs)
    ghep = "\n".join([f"- {TEN[i]} ({i}) = {v:,} Gói" for i, v in pairs])
    await event.reply(f"✅ Đã nhận lệnh IDC/CK:\nIDC: {idc}\nCK: {ck}\nGhép cặp:\n{ghep}\nTổng cược: {sum(v for _, v in pairs):,} Gói")
    # Forward lenh sach ve noi tra KQ (bot game / nhom) neu noi tra khac cho quan ly gui
    try:
        await client.send_message(NOI_TRA_KQ, f"IDC: {idc}\nCK: {ck}")
    except Exception as e:
        print(f"[FORWARD IDC] loi: {e}", flush=True)
