cd /home/claude/kara && python3 build.py ../rushpaca/index.html /tmp/kara.html ${2:-test} && python3 ../son/build.py /tmp/kara.html /tmp/son.html && sed 's#/tmp/kara.html#/tmp/son.html#' dbg.py > /tmp/dbg8.py && python3 /tmp/dbg8.py && node -e "
const h=require('fs').readFileSync('/tmp/son.html','utf8');new (require('vm').Script)(h.match(/<script>([\s\S]*?)<\/script>/)[1])" || exit 1
cd /tmp/karadbg; python3 -m http.server 8932 --bind 127.0.0.1 >/dev/null 2>&1 & S=$!
sleep 1; timeout 480 python3 /home/claude/son/$1 2>&1 | grep -v "agent-proxy\|accounts.google\|If a host\|Allowed domains\|Use the Read"; kill $S
