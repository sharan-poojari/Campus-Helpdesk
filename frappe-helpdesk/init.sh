#!/bin/bash

if [ -d "/home/frappe/frappe-bench/apps/frappe" ]; then
    echo "Bench already exists, skipping init"
    cd frappe-bench
    bench start
else
    echo "Creating new bench..."
fi

bench init --skip-redis-config-generation frappe-bench --version v15.132.1

cd frappe-bench

bench set-mariadb-host mariadb
bench set-redis-cache-host redis://redis:6379
bench set-redis-queue-host redis://redis:6379
bench set-redis-socketio-host redis://redis:6379

sed -i '/redis/d' ./Procfile
sed -i '/watch/d' ./Procfile

bench get-app telephony
bench get-app helpdesk --branch main
git -C apps/helpdesk fetch --depth 1 https://github.com/frappe/helpdesk 0503116a499ed38fcf290c3f270753f1fdd0c6ad
git -C apps/helpdesk checkout 0503116a499ed38fcf290c3f270753f1fdd0c6ad
bench setup requirements

bench new-site helpdesk.localhost \
--force \
--mariadb-root-password "$MYSQL_ROOT_PASSWORD" \
--admin-password "$FRAPPE_ADMIN_PASSWORD" \
--no-mariadb-socket

bench --site helpdesk.localhost install-app telephony
bench --site helpdesk.localhost install-app helpdesk
bench --site helpdesk.localhost set-config developer_mode 1
bench --site helpdesk.localhost set-config mute_emails 1
bench --site helpdesk.localhost set-config server_script_enabled 1
bench --site helpdesk.localhost clear-cache
bench use helpdesk.localhost
bench build --app helpdesk

bench start