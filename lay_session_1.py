# LAY SESSION_STRING - CHAY 1 LAN TREN MAY TINH CUA BAN, KHONG CHAY TREN RENDER
# Buoc: python lay_session.py -> nhap so +84... -> nhap OTP -> no in ra SESSION_STRING -> copy len Render
from telethon import TelegramClient
from telethon.sessions import StringSession
import os
from dotenv import load_dotenv
load_dotenv()
API_ID = int(os.environ.get("API_ID", "0"))
API_HASH = os.environ.get("API_HASH", "")
with TelegramClient(StringSession(), API_ID, API_HASH) as client:
    print("\n===== COPY DONG DUOI DAY LEN RENDER, BIEN SESSION_STRING =====")
    print(client.session.save())
    print("==============================================================\n")
    print("Khong gui dong nay cho ai.")
