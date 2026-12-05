# LOGIC 3 CAU - BAN CHOT - KHONG SUA
# Giong y file bau_cua_ten_tieng_viet.html + list_txt_sua_lai.txt
# TT = Tong tien tung cua, lay so o dong "Tong:"
import re
import random, random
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
        return {"id": random.randint(0,11), "m": "random 77%"}
    idx = [i for i in range(12) if tt[i] > 0] or list(range(12))
    mn = min(tt[i] for i in idx)
    return {"id": random.choice([i for i in idx if tt[i]==mn]), "m": "ít nhất 23%"}

def tinh_lai_cau1(c1):
    vm = c1["viTri"] + 1
    if vm > 12: vm = 1
    id_ = (12 - vm) if c1["dao"] else (vm - 1)
    return id_

def tinh_lai_cau2(c2, tt):
    idx = [i for i in range(12) if tt[i] > 0] or list(range(12))
    if c2["side"] == "highest":
        mx = max(tt[i] for i in idx); pool = [i for i in idx if tt[i]==mx]
    else:
        mn = min(tt[i] for i in idx); pool = [i for i in idx if tt[i]==mn]
    return random.choice(pool) if pool else random.randint(0,10)

def bao_ve_quy(c1, c2, tt, quy_ht, quy_bd, c3=None):
    # RONG x4, KHONG LOAI RONG. Chi tinh quy phai tra.
    per = tt[11] * 4
    ids = [c1["id"], c2["id"]] + ([c3["id"]] if c3 else [])
    so_rong = ids.count(11)
    phai_tra = so_rong * per
    quy_sau = quy_ht - phai_tra
    return c1["id"], c2["id"], False, False

def tinh_ket_qua(st):
    c1 = cau1(st["gioPhienTruoc"], st["ketQuaPhienTruoc"], st["N"], st["quyHienTai"], st["quyBanDau"])
    c2 = cau2(st["cuocHienTai"]); c3 = cau3(st["cuocHienTai"])
    f1, f2, r1, r2 = bao_ve_quy(c1, c2, st["cuocHienTai"], st["quyHienTai"], st["quyBanDau"], c3)
    return c1, c2, c3, (f1, f2, r1, r2)

def build_idc_ck(c1, c2, c3, ck1_nghin=None, ck2_nghin=None, ck3_nghin=None, ck1_min=None, ck1_max=None, ck2_min=None, ck2_max=None, ck3_min=None, ck3_max=None):
    if ck1_nghin is None: ck1_nghin = random.randint(ck1_min, ck1_max)
    if ck2_nghin is None: ck2_nghin = random.randint(ck2_min, ck2_max)
    if ck3_nghin is None: ck3_nghin = random.randint(ck3_min, ck3_max)
    pairs = {}
    for cid, ck in [(c1, ck1_nghin), (c2, ck2_nghin), (c3, ck3_nghin)]:
        pairs[cid] = pairs.get(cid, 0) + ck
    ids = list(pairs.keys())
    cks = [pairs[i] for i in ids]
    return "-".join(str(i) for i in ids), "-".join(str(c) for c in cks), [(i, c * 1000) for i, c in zip(ids, cks)]

def parse_idc_ck(text):
    m1 = re.search(r"IDC\s*:\s*([0-9\-\s]+)", text, re.I)
    m2 = re.search(r"CK\s*:\s*([0-9\-\s]+)", text, re.I)
    if not m1 or not m2: return None, 'Thieu IDC hoac CK'
    ids = [int(x) for x in re.findall(r"\d+", m1.group(1))]
    cks = [int(x) for x in re.findall(r"\d+", m2.group(1))]
    if len(ids) != len(cks): return None, 'IDC va CK lech so luong'
    pairs = {}
    for i, c in zip(ids, cks): pairs[i] = pairs.get(i, 0) + c
    return [(i, pairs[i] * 1000) for i in pairs], None

# GHI DE - KHONG GOM - luon tra ve dung 3 gia tri
def build_idc_ck(c1, c2, c3, ck1_nghin=None, ck2_nghin=None, ck3_nghin=None, ck1_min=None, ck1_max=None, ck2_min=None, ck2_max=None, ck3_min=None, ck3_max=None):
    if ck1_min is None or ck1_max is None or ck2_min is None or ck2_max is None or ck3_min is None or ck3_max is None:
        raise RuntimeError('THIEU CK MIN/MAX tren Render')
    if ck1_nghin is None: ck1_nghin = random.randint(ck1_min, ck1_max)
    if ck2_nghin is None: ck2_nghin = random.randint(ck2_min, ck2_max)
    if ck3_nghin is None: ck3_nghin = random.randint(ck3_min, ck3_max)
    ids = [c1, c2, c3]
    cks = [ck1_nghin, ck2_nghin, ck3_nghin]
    idc = "-".join(str(i) for i in ids)
    ck = "-".join(str(c) for c in cks)
    pairs = [(i, c * 1000) for i, c in zip(ids, cks)]
    return idc, ck, pairs

def parse_idc_ck(text):
    import re as _re
    m1 = _re.search(r"IDC\s*:\s*([0-9\-\s]+)", text, _re.I)
    m2 = _re.search(r"CK\s*:\s*([0-9\-\s]+)", text, _re.I)
    if not m1 or not m2: return None, 'Thieu IDC hoac CK'
    ids = [int(x) for x in _re.findall(r"\d+", m1.group(1))]
    cks = [int(x) for x in _re.findall(r"\d+", m2.group(1))]
    if len(ids) != 3 or len(cks) != 3: return None, 'IDC va CK phai dung 3 gia tri'
    return [(i, c * 1000) for i, c in zip(ids, cks)], None

# GHI DE - LAY MAX TU RENDER - trung lay MAX, CK lay tu Render
def build_idc_ck(c1, c2, c3, ck1_nghin=None, ck2_nghin=None, ck3_nghin=None, ck1_min=None, ck1_max=None, ck2_min=None, ck2_max=None, ck3_min=None, ck3_max=None):
    import os as _os
    def _lay_min_max(ten_min, ten_max, mac_dinh_min, mac_dinh_max):
        vmin = _os.getenv(ten_min)
        vmax = _os.getenv(ten_max)
        if vmin is not None and vmax is not None:
            return int(vmin), int(vmax)
        try:
            import config as _cfg
            vmin2 = getattr(_cfg, ten_min, None)
            vmax2 = getattr(_cfg, ten_max, None)
            if vmin2 is not None and vmax2 is not None:
                return int(vmin2), int(vmax2)
        except: pass
        return mac_dinh_min, mac_dinh_max
    if ck1_min is None or ck1_max is None:
        ck1_min, ck1_max = _lay_min_max('CK1_MIN', 'CK1_MAX', 700, 1300)
    if ck2_min is None or ck2_max is None:
        ck2_min, ck2_max = _lay_min_max('CK2_MIN', 'CK2_MAX', 70, 150)
    if ck3_min is None or ck3_max is None:
        ck3_min, ck3_max = _lay_min_max('CK3_MIN', 'CK3_MAX', 5, 15)
    if ck1_nghin is None: ck1_nghin = random.randint(ck1_min, ck1_max)
    if ck2_nghin is None: ck2_nghin = random.randint(ck2_min, ck2_max)
    if ck3_nghin is None: ck3_nghin = random.randint(ck3_min, ck3_max)
    ids = [c1, c2, c3]
    cks = [ck1_nghin, ck2_nghin, ck3_nghin]
    gom = {}
    thu_tu = []
    for i, c in zip(ids, cks):
        if i not in gom:
            gom[i] = []
            thu_tu.append(i)
        gom[i].append(c)
    out_ids = []
    out_cks = []
    for i in thu_tu:
        if len(gom[i]) > 1: print(f'[TRUNG] Cua {i}: CK {gom[i]} tong {sum(gom[i])} lo {sum(gom[i])-1000 if sum(gom[i])>1000 else 0} -> lay MAX = {max(gom[i])} tu Render', flush=True)
        out_ids.append(i)
        out_cks.append(max(gom[i]))
    idc = "-".join(str(i) for i in out_ids)
    ck = "-".join(str(c) for c in out_cks)
    pairs = [(i, c * 1000) for i, c in zip(out_ids, out_cks)]
    return idc, ck, pairs

# GHI DE - LUON DU 3 GIA TRI - trung thi tru lo, khong gom
def build_idc_ck(c1, c2, c3, ck1_nghin=None, ck2_nghin=None, ck3_nghin=None, ck1_min=None, ck1_max=None, ck2_min=None, ck2_max=None, ck3_min=None, ck3_max=None):
    import os as _os
    def _lay(ten_min, ten_max, dmin, dmax):
        vmin=_os.getenv(ten_min); vmax=_os.getenv(ten_max)
        if vmin is not None and vmax is not None: return int(vmin), int(vmax)
        try:
            import config as _cfg
            a=getattr(_cfg,ten_min,None); b=getattr(_cfg,ten_max,None)
            if a is not None and b is not None: return int(a), int(b)
        except: pass
        return dmin, dmax
    if ck1_min is None or ck1_max is None: ck1_min, ck1_max = _lay('CK1_MIN','CK1_MAX',700,1300)
    if ck2_min is None or ck2_max is None: ck2_min, ck2_max = _lay('CK2_MIN','CK2_MAX',70,150)
    if ck3_min is None or ck3_max is None: ck3_min, ck3_max = _lay('CK3_MIN','CK3_MAX',5,15)
    if ck1_nghin is None: ck1_nghin = random.randint(ck1_min, ck1_max)
    if ck2_nghin is None: ck2_nghin = random.randint(ck2_min, ck2_max)
    if ck3_nghin is None: ck3_nghin = random.randint(ck3_min, ck3_max)
    ids=[c1,c2,c3]
    cks=[ck1_nghin,ck2_nghin,ck3_nghin]
    from collections import defaultdict
    gom=defaultdict(list)
    for idx, (i,c) in enumerate(zip(ids,cks)): gom[i].append(idx)
    for i, idxs in gom.items():
        tong=sum(cks[j] for j in idxs)
        if tong>1000:
            lo=tong-1000
            lon=max(idxs, key=lambda j: cks[j])
            print(f'[TRUNG LO] Cua {i}: CK {[cks[j] for j in idxs]} tong {tong} lo {lo} -> tru {lo} khoi CK lon nhat {cks[lon]}', flush=True)
            cks[lon]-=lo
            if cks[lon]<1: cks[lon]=1
            print(f'[TRUNG LO] Sau khi tru: CK {[cks[j] for j in idxs]} tong {sum(cks[j] for j in idxs)}', flush=True)
    idc="-".join(str(i) for i in ids)
    ck="-".join(str(c) for c in cks)
    pairs=[(i,c*1000) for i,c in zip(ids,cks)]
    return idc, ck, pairs
