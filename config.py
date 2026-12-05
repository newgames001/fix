# CONFIG RENDER - DOC TU BIEN MOI TRUONG (Environment Variables)
# Tren may tinh: sua file .env (copy tu .env.example)
# Tren Render: vao Dashboard -> Service -> Environment -> Add
import os
API_ID = int(os.environ.get("API_ID", "0"))
API_HASH = os.environ.get("API_HASH", "")
SESSION_STRING = os.environ.get("SESSION_STRING", "")
NGUON_BOT = os.environ.get("NGUON_BOT", "CafeSuaDa_bot")
NOI_TRA_KQ = os.environ.get("NOI_TRA_KQ", "me")
# NOI_TRA_KQ la chu: "me" hoac "-100xxxxxxxxxx" (id nhom) hoac "username"
# Render se tu chuyen "-100..." thanh so
try:
    NOI_TRA_KQ = int(NOI_TRA_KQ)
except:
    pass
PORT = int(os.environ.get("PORT", "10000"))

NGUOI_QUAN_LY = os.environ.get("NGUOI_QUAN_LY", "")
CK1_MIN = int(os.environ.get("CK1_MIN", "700"))
CK1_MAX = int(os.environ.get("CK1_MAX", "1300"))
CK2_MIN = int(os.environ.get("CK2_MIN", "70"))
CK2_MAX = int(os.environ.get("CK2_MAX", "150"))
CK3_MIN = int(os.environ.get("CK3_MIN", "5"))
CK3_MAX = int(os.environ.get("CK3_MAX", "15"))
