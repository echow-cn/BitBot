# 项目台账大屏（纯标准库 Python，零第三方依赖）
FROM python:3.12-slim

ENV TZ=Asia/Shanghai \
    PYTHONUNBUFFERED=1 \
    PORT=8000 \
    DB_PATH=/data/ledger.db

WORKDIR /app
COPY . /app

EXPOSE 8000
CMD ["python3", "-u", "/app/main.py"]
