# 3D 互动课件 · 静态网页镜像（nginx）
FROM nginx:1.27-alpine
LABEL org.opencontainers.image.source="https://github.com/zlj0110/3d-courseware" \
      org.opencontainers.image.description="3D 互动网页课件（three.js）· 11 份课件与数字孪生校园" \
      org.opencontainers.image.licenses="NOASSERTION"
COPY nginx.conf /etc/nginx/conf.d/default.conf
COPY . /usr/share/nginx/html
RUN rm -rf /usr/share/nginx/html/.git /usr/share/nginx/html/.github /usr/share/nginx/html/Dockerfile /usr/share/nginx/html/nginx.conf
EXPOSE 80
