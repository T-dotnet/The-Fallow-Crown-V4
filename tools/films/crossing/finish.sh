#!/usr/bin/env bash
# Resume a Glassfen film session. Safe to run again after an interrupted
# capture or encode. A second invocation never duplicates a running job.
set -Eeuo pipefail
cd "$(dirname "$0")/../../.."
scripts=tools/films/crossing
export CROSSING="${CROSSING:-/tmp/films/crossing}"
mkdir -p "$CROSSING"
export MOVIE="${MOVIE:-$(dirname "$CROSSING")/gameplay-1}"
if [[ -s "$CROSSING/game/glassfen-3d.html" ]]; then
  export GAME="${GAME:-$CROSSING/game}"
else
  export GAME="${GAME:-$PWD/dist}"
fi
export SERVER=http://127.0.0.1:3126
exec 9>"$CROSSING/run.lock"
if ! flock -n 9; then
  echo "The Crossing is running. See $CROSSING/run.log"
  exit 0
fi
echo "Progress goes to $CROSSING/run.log"
exec >>"$CROSSING/run.log" 2>&1
log(){ printf '%s  %s\n' "$(date -u +%FT%TZ)" "$*"; }
server_pid=
cleanup(){
  local rc=$?
  if [[ -n "$server_pid" ]]; then kill "$server_pid" 2>/dev/null || true; fi
  if ((rc)); then log "FAILED at line $1, exit $rc. Run bash $scripts/finish.sh to resume."; fi
}
trap 'cleanup $LINENO' EXIT
log "Starting The Crossing in $GAME"
nice -n 8 node "$scripts/check.cjs" --plan

# The live capture may have been started independently. Wait for that
# session before examining frame files or trying to resume it.
active=$(pgrep -f '^node (.*\/)?tools/films/crossing/capture\.cjs( |$)' | head -n 1 || true)
if [[ -n "$active" ]]; then
  log "Following existing capture PID $active"
  touch "$CROSSING/full.log"
  tail --pid="$active" -n 5 -f "$CROSSING/full.log"
fi

complete(){
  [[ -s "$CROSSING/events.json" ]] || return 1
  nice -n 8 node <<'JS'
const fs=require('node:fs'),path=require('node:path');
const {reel,frameName}=require('./tools/films/crossing/cut.cjs');
let count=0,lost=0;
const root=process.env.CROSSING,tail=Buffer.alloc(2);
for(const s of reel){
  if(!s.route)continue;
  const end=['hud','review','defence','submenu'].includes(s.framing)?s.start+1:s.end;
  for(let f=s.start;f<end;f++){
    const file=path.join(root,'raw',frameName(f));count++;
    if(!fs.existsSync(file)){lost++;continue}
    const fd=fs.openSync(file,'r'),bytes=fs.fstatSync(fd).size;
    if(bytes>2)fs.readSync(fd,tail,0,2,bytes-2);
    fs.closeSync(fd);
    if(bytes<5000||tail.readUInt16BE()!==0xffd9){
      fs.renameSync(file,file+'.incomplete-'+Date.now());lost++;
    }
  }
}
console.log(count-lost,'of',count,'required camera and UI frames ready');
if(lost)process.exitCode=1;
JS
}
if ! complete; then
  log "Resuming missing camera frames"
  if ! curl -fsS -o /dev/null --max-time 10 "$SERVER/glassfen-3d.html"; then
    python3 -m http.server 3126 --directory "$GAME" --bind 127.0.0.1 9>&- >>"$CROSSING/server.log" 2>&1 &
    server_pid=$!
    curl -fsS -o /dev/null --retry 8 --retry-connrefused --retry-delay 1 "$SERVER/glassfen-3d.html"
  fi
  camera=(node "$scripts/capture.cjs")
  if [[ -f /tmp/fg-display/run126-camera ]]; then
    camera=(bash /tmp/fg-display/run126-camera "${camera[@]}")
  else
    unset DISPLAY
  fi
  PASS=layers nice -n 8 "${camera[@]}" 2>&1 | tee -a "$CROSSING/full.log"
  complete
fi
if [[ ! -s "$CROSSING/score.wav" ]]; then
  log "Mixing original score and native effects"
  OPENBLAS_NUM_THREADS=1 nice -n 8 python3 -B "$scripts/music.py"
fi
if [[ -s "$MOVIE.mp4" && -s "$CROSSING/master.mp4" && -s "$MOVIE.md" ]] &&
   nice -n 8 node "$scripts/check.cjs"; then
  log "Both current prints passed. Reusing the verified files."
else
  log "Encoding the web copy and high-bitrate master from the original frames"
  nice -n 8 node --max-old-space-size=160 --expose-gc "$scripts/edit.cjs"
  log "Verifying frame count, sound, size, captions, poster and complete decode"
  nice -n 8 node "$scripts/check.cjs"
fi
log "Checking loudness and sampling the web print"
frames=(18 76 147 204 245 388 437 484 562 637 673 763 796 841 884 936 978 1029 1077 1125 1173 1220 1286 1335 1368 1392 1431 1470)
select=
for f in "${frames[@]}"; do select+="${select:++}eq(n,$f)"; done
nice -n 8 ffmpeg -hide_banner -nostats -y -nostdin -threads 1 -filter_threads 1 -i "$MOVIE.mp4" \
  -map 0:v:0 -vf "select='$select',scale=352:-1,tile=4x7:padding=2" -frames:v 1 -c:v mjpeg -threads 1 -q:v 3 -update 1 "$CROSSING/export.jpg" \
  -map 0:a:0 -af 'ebur128=peak=true:framelog=verbose' -f null - 2>"$CROSSING/qc.log"
grep -A13 'Summary:' "$CROSSING/qc.log" || tail -n 14 "$CROSSING/qc.log"
log "COMPLETE $MOVIE.mp4 $MOVIE.jpg $MOVIE.vtt $MOVIE.md $CROSSING/master.mp4 $CROSSING/export.jpg"
