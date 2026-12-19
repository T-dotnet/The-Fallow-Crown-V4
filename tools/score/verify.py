"""Signal checks for the decoded game assets. Uses the exact resources shipped to players."""
import re
from effects import KEYS
from mix import load,NOMINAL,BELL
from synth import np,OUT,R,rms

def verify():
    js=(OUT.parent/'audio.mjs').read_text(encoding='utf-8')
    expected=set(KEYS)|set(BELL)|{'music','ambient','vesna','vesna-fast'}
    actual={p.stem for p in OUT.glob('*.mp3')}
    assert actual==expected,(expected-actual,actual-expected)
    for k in expected:
        assert re.search(r"['\"]"+re.escape(k)+r"['\"]",js),k
    print('All cue names match.')
    for k in sorted(actual):
        a=load(k)
        assert np.isfinite(a).all() and len(a)>R*.18 and a.shape[1]==2,k
        peak=float(np.max(abs(a)))
        assert peak<.988 and rms(a)>.014,(k,peak,rms(a))
        if k in ('music','ambient'):
            assert len(a)==R*(90 if k=='music' else 30)
            jump=float(np.max(abs(a[0]-a[-1])))
            diff=np.max(abs(np.diff(a,axis=0)),axis=1)
            assert jump<np.quantile(diff,.999),(k,jump,np.quantile(diff,.999))
            mono=rms(a.mean(axis=1))/rms(a)
            assert mono>.59,(k,mono)
            print(f'{k} loop {len(a)/R:g}s, seam {jump:.6f}, mono compatibility {mono:.3f}.')
        if k in BELL:
            mono=rms(a.mean(axis=1))/rms(a)
            assert mono>.64,(k,mono)
            if k=='break':
                assert rms(a[:R//16])>rms(a),k
        if k in ('move','enemy-move','plank','skate','wade','earth','powder','hoof'):
            tick=round(R*.117)
            assert rms(a[tick:tick+R//22])>rms(a[:tick])*1.4,k
        if k in ('defeat','jump','strike','bash','spear','lightning','ember','frost','arrow','arrow-fast','charge','counter','counter-fast','parry','beacon') or (k in BELL and k!='break'):
            for fraction in ([.785] if k=='defeat' else [.46,.61] if k.startswith('counter') else [.76] if k=='jump' else [.46]):
                tick=round(R*NOMINAL[k]*fraction)
                impact=rms(a[tick:tick+R//14])
                base=rms(a[:max(1,tick-R//12)])
                assert impact>base*1.16,(k,impact,base)
                print(f'{k} {tick/R:.3f}s body {impact:.4f}, contrast {20*np.log10(impact/base):.1f} dB')
    print(f'{len(expected)} scores and effects, {sum(p.stat().st_size for p in OUT.glob("*.mp3"))/1024/1024:.2f} MiB. All checks passed.')
if __name__=='__main__':verify()
