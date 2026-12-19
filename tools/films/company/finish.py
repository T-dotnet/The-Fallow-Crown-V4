"""Resume an interrupted two-pass build and make the size-limited delivery.

Run on Linux after a completed first pass. An optional PID list lets a
detached process wait for encodes already in progress, without polling.
"""
import fcntl
import os
import select
import subprocess
import sys
from pathlib import Path
from plan import OUT,WORK,END

def wait_for(pid):
    try:
        fd=os.pidfd_open(pid)
    except ProcessLookupError:
        return
    print('Waiting for current encoder or verifier',pid,flush=True)
    try:select.select([fd],[],[])
    finally:os.close(fd)

def check(file,web=False):
    log=WORK/('web-verified.log' if web else 'verified.log')
    print(file,file.stat().st_size,'bytes',flush=True)
    if log.exists() and log.stat().st_mtime>=file.stat().st_mtime and 'Playback checks passed.' in log.read_text():
        return True
    args=[sys.executable,'-B',Path(__file__).with_name('verify.py')]
    if web:args.append('web')
    with log.open('w') as stream:
        result=subprocess.run(args,stdout=stream,stderr=subprocess.STDOUT)
    print('Verification',result.returncode,log,flush=True)
    return result.returncode==0

def finish():
    for pid in sys.argv[1:]:wait_for(int(pid))
    import film
    master=OUT/'gameplay-2.mp4'
    web=OUT/'gameplay-2-web.mp4'
    if not master.exists():
        print('Rebuilding master from the motion pass',flush=True)
        film.verify_sources()
        film.caption_file()
        stats=WORK/'rate-0.log'
        ready=(stats.exists() and sum(line.startswith('in:') for line in stats.read_text().splitlines())==END
               and (WORK/'rate-0.log.mbtree').exists())
        if ready:
            partial=WORK/'company-resumed.mp4'
            film.encode_pass(2,partial,os.environ.get('VIDEO_RATE','3780k'))
            film.finish(partial,master)
        else:
            film.master()
    valid=check(master)
    if master.stat().st_size>25*1024*1024:
        if not web.exists() or web.stat().st_mtime<master.stat().st_mtime:
            print('Encoding web version from source frames',flush=True)
            film.web()
        valid=check(web,True) and valid
    if not valid:raise SystemExit('Check the verification logs')
    print('All deliveries verified.',flush=True)

if __name__=='__main__':
    WORK.mkdir(exist_ok=True,parents=True)
    with (WORK/'finish.lock').open('a') as lock:
        fcntl.flock(lock,fcntl.LOCK_EX|fcntl.LOCK_NB)
        finish()
