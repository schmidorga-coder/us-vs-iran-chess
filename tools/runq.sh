#!/bin/bash
# usage: tools/runq.sh TAG n1 n2 ...  -> /tmp/q-TAG-<n>.log, summary in /tmp/q-TAG.sum (written at the end)
cd "$(dirname "$0")/..";T=$1;shift;rm -f /tmp/q-$T.sum
for n in "$@";do timeout 900 node test-game$n.mjs >/tmp/q-$T-$n.log 2>&1;e=$?;echo "$n P=$(grep -c '^PASS' /tmp/q-$T-$n.log) F=$(grep -c '^FAIL' /tmp/q-$T-$n.log) exit=$e" >>/tmp/q-$T.part;grep '^FAIL' /tmp/q-$T-$n.log>>/tmp/q-$T.part;done
mv /tmp/q-$T.part /tmp/q-$T.sum
