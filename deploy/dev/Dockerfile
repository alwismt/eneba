FROM nginx:1.30

EXPOSE 80
EXPOSE 443
EXPOSE 443/udp

COPY conf/nginx.conf /etc/nginx/nginx.conf
COPY conf/trusted-proxy-nginx.conf /etc/nginx/proxy.conf

COPY cert/live/enebadev.alwiz.tech/cert.pem /etc/ssl/cert.pem
COPY cert/live/enebadev.alwiz.tech/privkey.pem /etc/ssl/privkey.pem
COPY cert/live/enebadev.alwiz.tech/fullchain.pem /etc/ssl/fullchain.pem


CMD ["nginx", "-g", "daemon off;"]
