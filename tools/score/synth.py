"""Small deterministic sample-free instrument and location recorder for The Fallow Crown.
All oscillators, resonances, impulse responses and field sounds are generated here.
Dependencies: Python 3, NumPy, SciPy, ffmpeg with libmp3lame.
"""
import os
for k in ["OPENBLAS_NUM_THREADS","OMP_NUM_THREADS","MKL_NUM_THREADS"]:
    os.environ[k]="1"
import subprocess
from pathlib import Path
import numpy as np
from scipy import signal
from functools import lru_cache

R=32000
TAU=2*np.pi
OUT=Path(__file__).resolve().parents[2]/'dist'/'shrine'/'sound'
rng=np.random.default_rng(413670)
def seed(i):
    global rng
    rng=np.random.default_rng(i)
def ran(a=0,b=1):return rng.uniform(a,b)
def tline(d):return np.arange(int(round(R*d)),dtype=np.float64)/R
def smooth(t,a,b):
    v=np.clip((t-a)/(b-a),0,1)
    return v*v*(3-2*v)
def gate(t,a=.002,r=.04,d=None):
    if d is None: d=t[-1]
    return smooth(t,0,a)*smooth(t,d,d-r)
def fb(x,lo=30,hi=14200,order=2):
    if lo==0:sos=signal.butter(order,hi,btype='lowpass',fs=R,output='sos')
    elif hi==0:sos=signal.butter(order,lo,btype='highpass',fs=R,output='sos')
    else:sos=signal.butter(order,[lo,hi],btype='bandpass',fs=R,output='sos')
    return signal.sosfilt(sos,x,axis=0)
def rms(x):return np.sqrt(np.mean(np.square(x,dtype=float))+1.e-16)
def unit(x):return x/rms(x)
def white(n):return rng.standard_normal(n)
def noise(n,lo=40,hi=12000):
    return unit(fb(white(n),lo,hi))
def flutter(t,hz):
    n=max(4,int(t[-1]*hz)+2)
    return np.interp(t,np.linspace(0,t[-1],n),white(n))
def hz(note):return 436*2**((note-69)/12)
def wave(t,f,phase=0):
    return np.sin(TAU*f*t+phase)
def chirp(t,f1,f2,decay):
    return wave(t,f2,TAU*(f1-f2)*decay*(1-np.exp(-t/decay)))
def tint(n,colors):
    return sum(g*noise(n,lo,hi) for lo,hi,g in colors)
def wrapped(n,t,a):
    # Offset a mono or stereo section, wrapping the tail to the head.
    i=round(t*R)%n
    while len(a)>0:
        k=min(len(a),n-i)
        yield slice(i,i+k), a[:k]
        a=a[k:]; i=0
def stereo(x,pan):
    return np.column_stack((x*np.sqrt(1-pan),x*np.sqrt(1+pan)))

# Hall and near-field stone impulse responses, with different decay by octave.
@lru_cache(maxsize=3)
def room(hall):
    old=rng.bit_generator.state
    rng.bit_generator.state=np.random.default_rng(7338+hall).bit_generator.state
    length=[.74,2.46,4.52][hall]
    t=tline(length)
    pre=[.009,.019,.041][hall]
    ans=[]
    for channel in range(2):
        comb=np.zeros_like(t)
        for k,g in enumerate([.81,-.55,.61,-.44,-.38,.35,.32,-.31,.29,.26]):
            comb[round(R*pre*(1+.33*k+ran(-.1,.11)))]=g
        tail=(noise(len(t),105,1250)*np.exp(-5.4*t/length)+
              noise(len(t),1150,4800)*np.exp(-9*t/length)*.69+
              noise(len(t),4750,10000)*np.exp(-14*t/length)*.29)
        tail*=smooth(t,pre,pre*2)*smooth(t,length,length-.09)
        impulse=tail/np.sqrt(np.sum(tail**2))+fb(comb,50,6800)*[.53,.39,.2][hall]
        ans.append(impulse/np.sqrt(np.sum(impulse**2)))
    rng.bit_generator.state=old
    return np.column_stack(ans)
def space(dry,wet,hall,cyclic=False):
    ir=room(hall)
    y=dry.copy()
    for ch in range(2):
        x=signal.oaconvolve(.72*dry[:,ch]+.28*dry[:,1-ch],ir[:,ch])
        if cyclic:
            for region,data in wrapped(len(y),0,x):y[region,ch]+=data*wet
        else:y[:,ch]+=wet*x[:len(y)]
    return y
class Track:
    def __init__(self,length,loop=False):
        self.x=np.zeros((round(R*length),2),dtype=np.float64)
        self.loop=loop
    def add(self,time,signal,vol=1,pan=0):
        s=stereo(signal,pan) if signal.ndim==1 else signal
        if self.loop:
            for i,data in wrapped(len(self.x),time,s):self.x[i]+=data*vol
        else:
            start=round(time*R)
            a,b=max(0,start),min(len(self.x),start+len(s))
            if b>a:self.x[a:b]+=s[a-start:b-start]*vol
    def echo(self,delay,feedback,n=3):
        raw=self.x.copy()
        for k in range(1,n+1):
            self.add(k*delay,raw[:,::-1] if k%2 else raw,feedback**k)
    def reverb(self,wet,hall):
        self.x=space(self.x,wet,hall,self.loop)
        return self.x
def save(name,x,loudness=-21,peak=-2,loop=False,rate=112):
    if not np.all(np.isfinite(x)):raise ValueError(name)
    if loop:
        x=fb(np.vstack((x[-R//2:],x)),33,13900)[R//2:]
    else:
        x=fb(x,35,13500)*gate(tline(len(x)/R),.001,min(.125,len(x)/R*.22))[:,None]
    # K-like weighting with per-cue crest control, retaining the score's dynamics.
    w=fb(x,71,0)+.37*fb(x,1730,0)
    target=10**(loudness/20)
    gain=target/rms(w)
    ceiling=10**(peak/20)
    gain=min(gain,ceiling*1.52/max(1e-8,np.max(np.abs(x))))
    x=np.tanh(x*gain/ceiling)*ceiling
    if not loop:x=x*min(1.09,ceiling/(1.e-8+np.max(np.abs(x))))
    OUT.mkdir(parents=True,exist_ok=True)
    path=OUT/(name+'.mp3')
    cmd=['ffmpeg','-hide_banner','-loglevel','error','-y','-f','f32le','-ar',str(R),'-ac','2','-i','pipe:0',
      '-codec:a','libmp3lame','-b:a',str(rate)+'k','-write_xing','1','-map_metadata','-1',str(path)]
    subprocess.run(cmd,input=x.astype('<f4').tobytes(),check=True)
    print(f'{name:12} {len(x)/R:5.2f}s  peak {20*np.log10(abs(x).max()):5.1f}  rms {20*np.log10(rms(x)):5.1f}  {path.stat().st_size/1024:5.1f} KiB',flush=True)

def bell(f,d,sub=.29,scale=1):
    t=tline(d)
    y=np.zeros_like(t)
    for r,a,k in [(.501,sub,.54),(1,.57,.45),(1.198,.25,.32),(1.481,.13,.26),(2.005,.63,.36),
                  (2.513,.13,.31),(2.996,.12,.19),(3.179,.31,.16),(4.07,.15,.12),(4.72,.08,.08),(5.37,.088,.05),(6.09,.076,.064)]:
        if f*r>13200:break
        phase=ran(-.45,.45)
        for split,g in [(0,.68),(r*ran(.29,1.15),.42)]:
            y+=wave(t,f*r+split,phase)*a*g*np.exp(-t/(k*d*scale))
    return (y+.083*noise(len(t),580,5300)*np.exp(-t/.016))*gate(t,.0026,d*.24)
def psaltery(note,d=2.15,bright=1):
    t=tline(d)
    f=hz(note);y=np.zeros_like(t)
    hit=ran(.128,.198)
    for k in range(1,min(31,int(12400/f))):
        q=k*(1+.000018*k*k)*f
        amp=np.sin(k*hit*np.pi)/k**.94
        drop=d*(.12+.4/k**.66)*bright
        for detune,vol in [(-.0014,.46),(.0006,.62)]:
            y+=amp*vol*wave(t,q*(1+detune),ran(-.14,.14))*np.exp(-t/drop)
    y+=.091*noise(len(t),1400,9400)*np.exp(-t/.007)
    return y*gate(t,.0016,.25)
def drum(f=68,d=1,bright=1):
    t=tline(d)
    freqs=[(1,1,.29),(1.48,.46,.24),(1.78,.44,.17),(2.29,.21,.19),(2.73,.19,.12),(3.6,.18,.091),(4.88,.17,.13)]
    a=sum(amp*chirp(t,f*k*1.88,f*k,.028)*np.exp(-t/(tau*d)) for k,amp,tau in freqs)
    b=.5*noise(len(t),163,612)*np.exp(-t/.057)+.16*bright*noise(len(t),1130,9730)*np.exp(-t/.014)
    return np.tanh((a+b)*1.13)*gate(t,.0014,d*.24)
