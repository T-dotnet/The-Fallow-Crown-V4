"""Render synthetic English dialogue locally with Kokoro-82M. No cloud API.
Provide KOKORO_DIR containing kokoro-v1.0.int8.onnx and voices-v1.0.bin.
WAV line takes are local build products. Only the mixed scene tracks ship.
"""
import json, os, sys, pathlib, subprocess, hashlib
import numpy as np
from scipy.io import wavfile
import onnxruntime as rt
from kokoro_onnx import Kokoro
path = pathlib.Path
here = path(__file__).resolve().parent
models = path(os.environ.get("KOKORO_DIR", "."))
work = models / 'takes'
work.mkdir(exist_ok=True, parents=True)
heroic = bool(os.environ.get('HEROIC_VOICE'))
lantern = heroic or bool(os.environ.get('LANTERN_VOICE'))
if heroic:
 work = models / 'heroic-takes'
 work.mkdir(exist_ok=True, parents=True)
scripts = json.loads(subprocess.check_output(['node',here/('heroic.mjs' if heroic else 'lantern.mjs' if lantern else 'script.mjs')]))
# British Isles and North American language packs. Blends are for the
# fictional cast. No recordings of the player or impersonations are used.
cast = {
 "Kamen":("am_fenrir","bm_george",.48,.825),
 "Iney":("bm_lewis","bf_lily",.24,.878),
 "Volnya":("af_kore","bf_emma",.39,.842),
 # Keep the two returning Foreshore voices from Three Last Gates.
 "Petar":("am_puck","am_echo",.27,.734),
 "Dask":("am_onyx","am_fenrir",.14,.886),
 "Borin":("am_onyx","am_echo",.32,.958),
 "Zora":("bf_lily","bf_emma",.31,1.04),
 "Sima":("bf_lily","bf_alice",.35,1.03),
 "Councillor":("bm_daniel","bm_george",.33,.93),
 "Sela":("bf_lily","bf_isabella",.55,.89),
 "Marko":("am_michael","am_onyx",.41,.93),
 "Lida":("af_kore","af_bella",.47,.98),
 "Veyra":("bf_alice","bf_isabella",.3,.87),
 "Surveyor":("bm_fable","bm_lewis",.56,.99),
 "Boatman":("bm_fable","bm_george",.36,.91),
 "Mara":("bf_emma","bf_isabella",.18,.92),
 "Fen Warden":("bm_george","bm_daniel",.21,.95),
 "Captain":("am_onyx","am_michael",.50,.95),
 "Tovin":("bm_lewis","bm_george",.56,.91),
 "Sera":("bf_alice","bf_lily",.40,.97),
 "Potter":("af_sarah","af_heart",.27,.93),
 "Gatekeeper":("am_fenrir","am_eric",.58,.95),
 "Vesna":("bf_isabella","bf_alice",.26,.87),
 "First claimant":("am_michael","am_echo",.22,.96),
 "Second claimant":("af_kore","af_heart",.30,.95),
 "Ana":("af_heart","af_bella",.28,.97),
 "Ivo":("bm_daniel","bm_fable",.31,.91)
}
rt.disable_telemetry_events()
cfg=rt.SessionOptions()
cfg.inter_op_num_threads=1
cfg.intra_op_num_threads=1
cfg.add_session_config_entry('session.intra_op.allow_spinning','0')
session=rt.InferenceSession(str(models/'kokoro-v1.0.int8.onnx'),sess_options=cfg,providers=['CPUExecutionProvider'])
k=Kokoro.from_session(session,str(models/'voices-v1.0.bin'))
for clip in scripts:
 for part in clip['lines']:
  key,speaker,seconds=part['id'],part['speaker'],part.get('duration',0)
  if sys.argv[1:] and not any(key.startswith(s) for s in sys.argv[1:]): continue
  first,second,amount,speed=cast[speaker]
  style=(1.-amount)*k.get_voice_style(first)+amount*k.get_voice_style(second)
  line=part["line"].replace("’","'").replace('—',', ').replace('Vesna','Vessna').replace('Tovin','Tohvin')
  if os.environ.get('VARDA_VOICE') or lantern or os.environ.get('AFTERMATH_VOICE'):
   line=line.replace('Veyra','Vaira').replace('Sela','Sella').replace('Sera','Serra').replace('Ivo','Eevo').replace('Lida','Leeda').replace('Ana','Anna')
  lang='en-gb' if first.startswith('b') else 'en-us'
  if clip['id'].endswith('-out') and speaker!='Petar':speed-=.045
  stamp=hashlib.sha256(json.dumps([line,cast[speaker],speed]).encode()).hexdigest()
  track=work/(key+'.wav')
  manifest=work/(key+'.txt')
  if track.exists() and manifest.exists() and manifest.read_text()==stamp: continue
  pcm,rate=k.create(line,style,speed=speed,lang=lang,sentence_pause=.26,clause_pause=.09)
  assert rate==24000 and np.isfinite(pcm).all() and len(pcm)>rate*.5
  wavfile.write(track,rate,pcm.astype(np.float32))
  manifest.write_text(stamp)
  print(key,speaker,round(len(pcm)/rate,2),'of',seconds,'s',flush=True)
