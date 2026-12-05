# TEST - chay khong can Telegram: python test_phien033.py
# Dung dung tin mau phien 033 ban gui de kiem tra logic
from logic_3cau import tinh_ket_qua, ten, TEN
st = {"gioPhienTruoc": "08:23", "ketQuaPhienTruoc": [0,10,9], "N": 1,
      "cuocHienTai": [0]*12, "quyHienTai": 1101050, "quyBanDau": 0}
c1, c2, c3, (f1,f2,r1,r2) = tinh_ket_qua(st)
print(f"Cau 1: {ten(f1)} | DAO={c1['dao']} | tg={c1['tg']} is={c1['is']} tong0={c1['tong0']} N={c1['N']} vm={c1['viTri']}")
print(f"Cau 2: {ten(f2)} | {c2['side']} | hi={c2['hi']} lo={c2['lo']}")
print(f"Cau 3: {ten(c3['id'])} | {c3['m']}")
print(f"Chot: [{f1}, {f2}, {c3['id']}] = {TEN[f1]} - {TEN[f2]} - {TEN[c3['id']]}")
print("Luu y: quyBanDau=0 -> DAO=False, bao ve quy tat. Sua nguon gui quyBanDau that.")
