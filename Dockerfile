FROM nginx:1.13

COPY dist /usr/share/nginx/html

RUN chmod -R 755 /usr/share/nginx/html

COPY default.conf /etc/nginx/nginx.conf

CMD ["sh", "-c", "nginx -g 'daemon off;'"]