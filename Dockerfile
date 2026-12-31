FROM nginx:stable-alpine
COPY nginx.conf /etc/nginx/conf.d/default.conf
COPY assets /usr/share/nginx/html/assets
COPY css /usr/share/nginx/html/css
COPY js /usr/share/nginx/html/js
COPY index.html sw.js /usr/share/nginx/html/
# Stamp the CSS and JS links with a hash of their contents, so nobody gets an old copy after a deploy.
RUN cd /usr/share/nginx/html \
 && v=$(cat css/*.css js/*.js | md5sum | cut -c1-8) \
 && sed -i -E "s#(\"(css|js)/[a-z]+\.(css|js))\?v=[0-9]+#\1?v=$v#g" index.html
