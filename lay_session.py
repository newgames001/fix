# LAY SESSION_STRING - CHAY 1 LAN TREN TERMUX / MAY TINH, KHONG CHAY TREN RENDER
# Buoc: python lay_session.py -> nhap so +84... -> nhap OTP -> copy SESSION_STRING len Render
import asyncio, os
from telethon import TelegramClient
from telethon.sessions import StringSession
from dotenv import load_dotenv
load_dotenv()

API_ID = int(os.environ.get("API_ID", "0") or 0)
API_HASH = os.environ.get("API_HASH", "")

async def main():
    if not API_ID or not API_HASH:
        print("LOI: .env chua co API_ID / API_HASH. Tao file .env truoc:")
        print("API_ID=20401234")
        print("API_HASH=a1b2c3...")
        return
    client = TelegramClient(StringSession(), API_ID, API_HASH)
    await client.start()
    print("\n===== COPY DONG DUOI DAY LEN RENDER, BIEN SESSION_STRING =====")
    print(client.session.save())
    print("==============================================================\n")
    print("Khong gui dong nay cho ai.")
    await client.disconnect()

if __name__ == "__main__":
    asyncio.run(main())
