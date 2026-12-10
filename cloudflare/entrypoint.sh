set -e
mkdir -p /data
# Container disk is ephemeral: the database lives in R2 and is restored on every boot.
litestream restore -config cloudflare/litestream.yml -if-replica-exists /data/inventory.sqlite3
python manage.py migrate --noinput
python manage.py cleanup_drafts
exec litestream replicate -config cloudflare/litestream.yml -exec "gunicorn config.wsgi:application --workers 1 --threads 4 --bind 0.0.0.0:8000 --timeout 200 --access-logfile -"
