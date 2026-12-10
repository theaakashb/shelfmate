FROM python:3.13-slim
ADD https://github.com/benbjohnson/litestream/releases/download/v0.3.13/litestream-v0.3.13-linux-amd64.tar.gz /tmp/ls.tgz
RUN tar -xzf /tmp/ls.tgz -C /usr/local/bin && rm /tmp/ls.tgz
WORKDIR /app
COPY requirements.txt .
RUN pip install --no-cache-dir -r requirements.txt
COPY . .
RUN SECRET_KEY=build python manage.py collectstatic --noinput
ENV DATA_DIR=/data TRUST_PROXY=1 FORWARDED_ALLOW_IPS=*
EXPOSE 8000
CMD ["sh", "cloudflare/entrypoint.sh"]
