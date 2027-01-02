#!/bin/bash
# 让服务器在丢包的线路上发得更快：换用 BBR 发送方式。用 root 运行一次，重启后仍有效
set -e
modprobe tcp_bbr
echo tcp_bbr > /etc/modules-load.d/evo-bbr.conf
printf 'net.core.default_qdisc=fq\nnet.ipv4.tcp_congestion_control=bbr\nnet.ipv4.tcp_slow_start_after_idle=0\nnet.ipv4.tcp_notsent_lowat=16384\n' > /etc/sysctl.d/99-evo.conf
sysctl -p /etc/sysctl.d/99-evo.conf
systemctl restart caddy
echo "完成，现在用的是：$(sysctl -n net.ipv4.tcp_congestion_control)"
