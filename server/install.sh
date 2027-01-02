#!/bin/bash
# 《进化纪元》联机服务器一键安装（Ubuntu 22.04 / 24.04，用 root 运行，可重复运行）
# 网址自动用“IP 域名”（例 1-2-3-4.sslip.io），证书免费自动续期；有自己的域名：DOMAIN=game.example.com bash install.sh
set -euo pipefail
exec > >(tee -a /var/log/evo-install.log) 2>&1
export DEBIAN_FRONTEND=noninteractive
REPO=${REPO:-https://github.com/BigMing123/evolution-era.git}; APP=/opt/evo; DATA=/var/lib/evo
echo "== $(date) 开始安装"
for i in $(seq 1 30); do curl -fsS -m 5 https://api.ipify.org >/dev/null && break; sleep 4; done
# 小内存机器加 1GB 交换区，防止内存不够
if [ ! -f /swapfile ] && [ "$(free -m | awk '/Mem:/{print $2}')" -lt 1900 ]; then fallocate -l 1G /swapfile && chmod 600 /swapfile && mkswap /swapfile >/dev/null && swapon /swapfile && echo '/swapfile none swap sw 0 0' >> /etc/fstab; fi
apt-get -o DPkg::Lock::Timeout=600 update -q; apt-get -o DPkg::Lock::Timeout=600 install -yq git curl xz-utils ufw debian-keyring debian-archive-keyring apt-transport-https gnupg
# Node.js 22 官方版，核对校验码
if ! /usr/local/bin/node -e 'process.exit(+process.versions.node.split(".")[0]>=22?0:1)' 2>/dev/null; then
 T=$(mktemp -d); cd "$T"; B=https://nodejs.org/dist/latest-v22.x; curl -fsSLO $B/SHASUMS256.txt; F=$(grep -o 'node-v22[^ ]*linux-x64.tar.xz' SHASUMS256.txt | head -1); curl -fsSLO "$B/$F"; grep " $F\$" SHASUMS256.txt | sha256sum -c -; tar -xJf "$F" -C /usr/local --strip-components=1 --exclude='*.md' --exclude=LICENSE; cd /; rm -rf "$T"; fi
# Caddy：负责加密连接和证书
if ! command -v caddy >/dev/null; then curl -fsSL https://dl.cloudsmith.io/public/caddy/stable/gpg.key | gpg --dearmor --yes -o /usr/share/keyrings/caddy-stable-archive-keyring.gpg; curl -fsSL https://dl.cloudsmith.io/public/caddy/stable/debian.deb.txt > /etc/apt/sources.list.d/caddy-stable.list; chmod o+r /usr/share/keyrings/caddy-stable-archive-keyring.gpg /etc/apt/sources.list.d/caddy-stable.list; apt-get -o DPkg::Lock::Timeout=600 update -q; apt-get -o DPkg::Lock::Timeout=600 install -yq caddy; fi
id evo >/dev/null 2>&1 || useradd -r -s /usr/sbin/nologin evo
mkdir -p $DATA; chown evo:evo $DATA; chmod 700 $DATA
[ -d $APP/.git ] && git -C $APP pull -q --ff-only || { rm -rf $APP; git clone -q --depth 1 "$REPO" $APP; }
IP=$(curl -fsS4 https://api.ipify.org); DOMAIN=${DOMAIN:-${IP//./-}.sslip.io}; EXTRA=${EXTRA-, evo.bannerweave.com}
cat > /etc/caddy/Caddyfile <<C
$DOMAIN$EXTRA {
	encode gzip
	reverse_proxy 127.0.0.1:8080
}
C
cat > /etc/systemd/system/evo.service <<C
[Unit]
Description=Evolution Era server
After=network-online.target
Wants=network-online.target
[Service]
User=evo
WorkingDirectory=$APP/server
Environment=PORT=8080 HOST=127.0.0.1 DATA=$DATA WEB=$APP MAX=200
ExecStart=/usr/local/bin/node --max-semi-space-size=4 --max-old-space-size=384 index.js
Restart=always
RestartSec=2
LimitNOFILE=65536
NoNewPrivileges=yes
ProtectSystem=strict
ProtectHome=yes
PrivateTmp=yes
ReadWritePaths=$DATA
[Install]
WantedBy=multi-user.target
C
# 每 5 分钟看一次 GitHub：服务器代码变了才重启（重启前会自动存档）
cat > /usr/local/bin/evo-update <<'C'
#!/bin/bash
set -e; cd /opt/evo; a=$(git rev-parse HEAD:server); git fetch -q --depth 1 origin main; git reset -q --hard origin/main; b=$(git rev-parse HEAD:server)
if [ "$a" != "$b" ]; then /usr/local/bin/node --check server/index.js && systemctl restart evo && echo "已更新并重启"; fi
C
chmod +x /usr/local/bin/evo-update
printf '[Unit]\nDescription=Evolution Era update\n[Service]\nType=oneshot\nExecStart=/usr/local/bin/evo-update\n' > /etc/systemd/system/evo-update.service
printf '[Unit]\nDescription=Evolution Era update timer\n[Timer]\nOnBootSec=3min\nOnUnitActiveSec=5min\n[Install]\nWantedBy=timers.target\n' > /etc/systemd/system/evo-update.timer
ufw allow OpenSSH >/dev/null; ufw allow 80/tcp >/dev/null; ufw allow 443 >/dev/null; ufw --force enable >/dev/null
bash $APP/server/tune.sh || true
systemctl daemon-reload; systemctl enable -q evo evo-update.timer caddy; systemctl restart evo caddy; systemctl start evo-update.timer
for i in $(seq 1 40); do curl -fsS -m 5 "https://$DOMAIN/health" && break; sleep 3; done
echo; echo "== 完成：https://$DOMAIN   游戏服务器地址：wss://$DOMAIN/ws"
