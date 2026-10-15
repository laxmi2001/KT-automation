"""
Launcher for KT-Genius Platform.
Runs FastAPI backend with Uvicorn and automatically launches the web browser.
"""

import os
import sys
import webbrowser
import threading
import time

try:
    import truststore
    truststore.inject_into_ssl()
except Exception:
    pass

# Ensure backend directory is in path
backend_dir = os.path.join(os.path.dirname(__file__), "backend")
sys.path.insert(0, backend_dir)

import uvicorn


def open_browser():
    time.sleep(1.5)
    url = "http://127.0.0.1:8000"
    print(f"\n🚀 KT-Genius platform active at: {url}")
    print("Opening browser automatically...\n")
    webbrowser.open(url)


if __name__ == "__main__":
    print("=" * 60)
    print("  KT-GENIUS • Autonomous AI Knowledge Transfer & Sandbox")
    print("=" * 60)
    print("Starting FastAPI backend server...")

    # Launch browser in separate thread
    threading.Thread(target=open_browser, daemon=True).start()

    # Run Uvicorn server
    uvicorn.run("main:app", host="127.0.0.1", port=8000, reload=False, app_dir=backend_dir)
