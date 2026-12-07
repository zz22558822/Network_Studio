from pathlib import Path
from fastapi import FastAPI, Request
from fastapi.responses import HTMLResponse
from fastapi.staticfiles import StaticFiles
import uvicorn

BASE_DIR = Path(__file__).resolve().parent

app = FastAPI()

app.mount("/css", StaticFiles(directory=BASE_DIR / "css"), name="css")
app.mount("/js", StaticFiles(directory=BASE_DIR / "js"), name="js")


@app.get("/")
async def index(request: Request):
    # 明確宣告 UTF-8（LINE / FB 等爬蟲不一定讀 <meta charset>，否則中文預覽會亂碼），並補上 og:url。
    proto = request.headers.get("x-forwarded-proto", request.url.scheme)
    host = request.headers.get("x-forwarded-host", request.headers.get("host", request.url.netloc))
    base = f"{proto}://{host}/"
    html = (BASE_DIR / "index.html").read_text(encoding="utf-8")
    html = html.replace('<meta property="og:type"', f'<meta property="og:url" content="{base}">\n<meta property="og:type"', 1)
    return HTMLResponse(html, media_type="text/html; charset=utf-8")


if __name__ == "__main__":
    uvicorn.run(app, host="0.0.0.0", port=8000)