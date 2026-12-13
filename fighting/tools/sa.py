import os,sys,time,wave
from pathlib import Path
os.environ.update(HF_HUB_OFFLINE="1",TRANSFORMERS_OFFLINE="1", PYTORCH_CUDA_ALLOC_CONF="expandable_segments:True")
import torch
torch.set_num_threads(4)
from stable_audio_3 import StableAudioModel
out=Path('sounds')
out.mkdir(exist_ok=True)
sets={
'music':[
('wing',85,'Epic symphonic space opera battle soundtrack. Magnificent heroic soaring French horn melody over powerful ostinato strings, snare and timpani, cinematic orchestral action music, urgent rhythm, sweeping violins, massive brass, instrumental, film score.'),
('war',78,'Instrumental dark cinematic hybrid orchestral trailer music, fast driving spiccato strings, huge dramatic taiko percussion, majestic brass fanfare, futuristic analog bass synth, high energy space battle, powerful epic climax, pristine mix.'),
('void',60,'Slow majestic instrumental science fiction film score, deep atmospheric synth pads, distant noble french horns, gentle arpeggio, warm strings, reflective, vast space exploration, ethereal and awe inspiring, lush orchestral ambience.'),
('end',48,'Cinematic space opera orchestral trailer cue. Instrumental. Opening with ominous brass swells and ticking, escalating intense orchestral strings, thundering drums, triumphant brass theme and epic final hit. High fidelity film score.'),
('run',75,'Fast futuristic electronic breakbeat with pounding war drums and tense orchestral ostinato strings, intense dark epic action chase, cinematic sci fi soundtrack, energetic pulse, huge synth bass, instrumental.')] ,
'sfx':[
('boom',4,'A single massive cinematic science fiction explosion, sharp initial crack slamming into a huge deep bass boom, crackling debris crumbling and rolling thunderous rumble fading into silence.'),
('laser',2,'A single punchy sci-fi plasma blaster sound effect, a zap with a very sharp attack and a fast descending electronic pitch, futuristic arcade game.'),
('drive',10,'Continuous powerful sci-fi spaceship engine humming and vibrating, smooth deep turbine rumble, low drone and subtle electrical whine in a spacecraft cockpit.'),
('pass',5,'A fast futuristic spaceship flyby whooshes violently past the camera with powerful doppler effect and screaming turbine jet engines receding in the distance.'),
('warp',6,'Massive sci fi hyperdrive charging with a rising electronic whine followed by a sonic boom and a huge rushing whoosh, cinematic sound design.'),
('hit',2,'Sharp heavy metallic impact on a large sheet of metal, deep resonant clank with a short tail.'),
('alarm',3,'Futuristic spaceship cockpit electronic alert sounds, short high pitched digital beeps.'),
('ion',5,'Cinematic sci-fi energy pulse, huge low bass drop with electric thunder and long shimmering metallic resonance.'),
('thrust',5,'Rocket engine ignition deep heavy roaring blast followed by powerful rumbling jet whoosh, intense low frequency.'),
('radio',2,'Radio squelch and a short burst of walkie talkie static, then a beep.'),
('blast',4,'Intense multiple distant explosions in a raging space battle, heavy thumping booms and distant rumbling, cinematic impact.')]
}
kind=sys.argv[1]
model=StableAudioModel.from_pretrained('small-'+kind, device='cuda')
for i,(name,dur,p) in enumerate(sets[kind]):
 for j in range(3):
  file=out/f'{name}{j}.wav'
  if file.exists():continue
  print(file,flush=True)
  with torch.inference_mode():
   x=model.generate(prompt=p,duration=dur,steps=8,seed=7280+i*13+j)[0].float().cpu()
  x=(x*30100/x.abs().max().clamp(min=0.01)).short().T.contiguous()
  with wave.open(str(file),'wb') as w:
   w.setparams((2,2,44100,0,'NONE','NONE'))
   w.writeframes(x.numpy().tobytes())
  print(x.shape,round(torch.cuda.max_memory_allocated()/1e9,2),flush=True)
  torch.cuda.empty_cache()
