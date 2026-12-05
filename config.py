# CONFIG - CHI DOC TU RENDER, KHONG CO SO MAC DINH TRONG CODE
import os

def lay_bien(ten):
    v = os.environ.get(ten, "")
    if v == "" or v is None:
        raise RuntimeError(f"THIEU BIEN {ten} tren Render. Vao Render -> Environment -> Add {ten} roi deploy lai.")
    return v

def lay_so(ten):
    return int(lay_bien(ten))

API_ID = lay_so("API_ID")
API_HASH = lay_bien("API_HASH")
SESSION_STRING = lay_bien("SESSION_STRING")
NGUON_BOT = lay_bien("NGUON_BOT")
NOI_TRA_KQ = lay_bien("NOI_TRA_KQ")
try:
    NOI_TRA_KQ = int(NOI_TRA_KQ)
except:
    pass
PORT = int(os.environ.get("PORT", "10000"))
NGUOI_QUAN_LY = os.environ.get("NGUOI_QUAN_LY", "")
# CK RANDOM - CHI DOC TU RENDER, KHONG CO 700/1300 TRONG CODE NUA
CK1_MIN = lay_so("CK1_MIN")
CK1_MAX = lay_so("CK1_MAX")
CK2_MIN = lay_so("CK2_MIN")
CK2_MAX = lay_so("CK2_MAX")
CK3_MIN = lay_so("CK3_MIN")
CK3_MAX = lay_so("CK3_MAX")
