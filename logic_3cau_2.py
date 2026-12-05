# LOGIC 3 CAU - BAN CHOT - KHONG SUA
# Giong y file bau_cua_ten_tieng_viet.html + list_txt_sua_lai.txt
# TT = Tong tien tung cua, lay so o dong "Tong:"
import re, random
TEN = ["Tý","Sửu","Dần","Mão","Hợi","Rắn","Ngọ","Mùi","Thân","Dậu","Tuất","Rồng"]
def ten(i): return f"{TEN[i]} ({i})"

def parse_tien(s):
    # "1M101.050 Gói" -> 1101050 | "12.500 Gói" -> 12500 | "0 Gói" -> 0 | "1M" -> 1000000
    s = str(s).strip().replace("Gói","").replace("gói","").strip()
    if not s or s == "0": return 0
    m = re.match(r"^(\d+)M(.*)$", s)
    if m:
        le = m.group(2).replace(".","").replace(",","").strip()
        return int(m.group(1)) * 1000000 + (int(le) if le else 0)
    return int(s.replace(".","").replace(",",""))

def cau1(gio_truoc, kq_truoc, N, quy_ht, quy_bd):
    tg = sum(int(c) for c in gio_truoc.replace(":","") if c.isdigit())
    is_ = sum(kq_truoc)
    tong = tg + is_ + 1
    N = max(1, N)
    v = tong
    while v > 12: v -= N
    if v == 0: v = 12
    vm = v + 1
    if vm > 12: vm = 1
    dao = (quy_ht <= quy_bd * 0.7) if quy_bd > 0 else False
    id_ = (12 - vm) if dao else (vm - 1)
    return {"id": id_, "viTri": vm, "dao": dao, "tg": tg, "is": is_, "tong0": tong, "N": N}

def nhom_cuoc(tt):
    idx = [i for i in range(12) if tt[i] > 0]
    if not idx: idx = list(range(12))
    mx = max(tt[i] for i in idx); mn = min(tt[i] for i in idx)
    return [i for i in idx if tt[i]==mx], [i for i in idx if tt[i]==mn], mx, mn

def cau2(tt):
    hi, lo, mx, mn = nhom_cuoc(tt)
    lay_cao = random.random() < 0.5
    return {"id": random.choice(hi if lay_cao else lo), "side": "highest" if lay_cao else "lowest", "hi": hi, "lo": lo}

def cau3(tt):
    if random.random() < 0.77:
        return {"id": random.randint(0,10), "m": "random 77%"}
    idx = [i for i in range(11) if tt[i] > 0] or list(range(11))
    mn = min(tt[i] for i in idx)
    return {"id": random.choice([i for i in idx if tt[i]==mn]), "m": "ít nhất 23%"}

def tinh_lai_cau1(c1):
    vm = c1["viTri"] + 1
    if vm > 12: vm = 1
    id_ = (12 - vm) if c1["dao"] else (vm - 1)
    return random.randint(0,10) if id_ == 11 else id_

def tinh_lai_cau2(c2, tt):
    idx = [i for i in range(11) if tt[i] > 0] or list(range(11))
    if c2["side"] == "highest":
        mx = max(tt[i] for i in idx); pool = [i for i in idx if tt[i]==mx]
    else:
        mn = min(tt[i] for i in idx); pool = [i for i in idx if tt[i]==mn]
    return random.choice(pool) if pool else random.randint(0,10)

def bao_ve_quy(c1, c2, tt, quy_ht, quy_bd):
    if quy_bd <= 0: return c1["id"], c2["id"], False, False
    per = tt[11] * 30; nguong = quy_bd * 0.5
    after = quy_ht - ((per if c1["id"]==11 else 0) + (per if c2["id"]==11 else 0))
    c1id, c2id, r1, r2 = c1["id"], c2["id"], False, False
    if after < nguong:
        if c2id == 11: c2id = tinh_lai_cau2(c2, tt); r2 = True
        after1 = quy_ht - (per if c1id==11 else 0)
        if after1 < nguong and c1id == 11: c1id = tinh_lai_cau1(c1); r1 = True
    return c1id, c2id, r1, r2

def tinh_ket_qua(st):
    c1 = cau1(st["gioPhienTruoc"], st["ketQuaPhienTruoc"], st["N"], st["quyHienTai"], st["quyBanDau"])
    c2 = cau2(st["cuocHienTai"]); c3 = cau3(st["cuocHienTai"])
    f1, f2, r1, r2 = bao_ve_quy(c1, c2, st["cuocHienTai"], st["quyHienTai"], st["quyBanDau"])
    return c1, c2, c3, (f1, f2, r1, r2)


# ---------- IDC / CK - LENH DAT CUOC ----------
# IDC: id cua, noi bang "-". VD: IDC: 11-8-6
# CK: tien cuoc, don vi NGHIN Goi, noi bang "-". VD: CK: 8-100-1000
# Ghép cap theo vi tri: IDC[0] <-> CK[0], IDC[1] <-> CK[1], IDC[2] <-> CK[2]
# VD: IDC 11-8-6 + CK 8-100-1000 = Rong 8.000, Than 100.000, Ngo 1.000.000
# KHONG phai moi cua deu cuoc ca 3 muc.
def build_idc_ck(c1, c2, c3, ck1_nghin=1000, ck2_nghin=100, ck3_nghin=8):
    # c1/c2/c3 la id 0-11. CK mac dinh: Cau 1 = 1M (chac nhat), Cau 2 = 100k, Cau 3 = 8k (random nhat)
    # Neu 2 cau trung 1 cua -> GOM TIEN lai, khong de trung IDC. VD: c1=c2=11 -> IDC chi co 11 mot lan, CK = ck1+ck2
    pairs = {}
    for cid, ck in [(c1, ck1_nghin), (c2, ck2_nghin), (c3, ck3_nghin)]:
        pairs[cid] = pairs.get(cid, 0) + ck
    ids = list(pairs.keys())
    cks = [pairs[i] for i in ids]
    return "-".join(str(i) for i in ids), "-".join(str(c) for c in cks), [(i, c*1000) for i, c in zip(ids, cks)]

def parse_idc_ck(text):
    # Parse lenh quan ly gui: "IDC: 11-8-6" + "CK: 8-100-1000" (khong phan biet hoa/thuong, co the 1 dong hoac 2 dong)
    # Tra ve [(id, tien_Goi), ...] hoac None neu sai format
    m1 = re.search(r"IDC\s*:\s*([0-9\-\s]+)", text, re.I)
    m2 = re.search(r"CK\s*:\s*([0-9\-\s]+)", text, re.I)
    if not m1 or not m2: return None, "Thieu IDC hoac CK. Dung format:\nIDC: 11-8-6\nCK: 8-100-1000"
    ids = [int(x) for x in re.findall(r"\d+", m1.group(1))]
    cks = [int(x) for x in re.findall(r"\d+", m2.group(1))]
    if len(ids) != len(cks): return None, f"IDC co {len(ids)} so, CK co {len(cks)} so -> khong ghep cap duoc. So luong phai bang nhau."
    if len(ids) == 0: return None, "IDC / CK rong."
    for i in ids:
        if i < 0 or i > 11: return None, f"IDC co id {i} sai, chi duoc 0-11."
    for c in cks:
        if c <= 0: return None, "CK phai > 0."
    # Gom trung neu quan ly ghi trung cua
    pairs = {}
    for i, c in zip(ids, cks): pairs[i] = pairs.get(i, 0) + c
    return [(i, pairs[i]*1000) for i in pairs], None
