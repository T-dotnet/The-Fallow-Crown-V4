// Homecoming • render the 108 second score and effects in a single pass.
// Build with a C++17 compiler. No external sound libraries are required.
//   c++ -O3 -std=c++17 homecoming.cpp -o /tmp/homecoming
//   /tmp/homecoming /tmp/films/homecoming-score.wav
#include "music.hpp"
#include "foley.hpp"

namespace score {

// An eight-path stone room. Diffuse the returns with a normalized
// Hadamard matrix. Individual wall lengths and absorption set the pitch
// dependence of the decay. Leave a centre image for phone playback.
void room(Bus& bus,float size,float decay,float send,float cutoff){
 int primes[]={1531,1847,2131,2311,2633,2837,3241,3833};
 array<vector<float>,8> delay;
 int head[8]={};
 float loss[8],lp[8]={},lo[8]={};
 for(int i=0;i<8;i++){
  int n=int(primes[i]*size)|1;
  delay[i].assign(n,0);
  loss[i]=std::pow(.001f,n*step/decay)*.353553391f;
 }
 for(auto& dry:bus.samples){
  float m[8];
  for(int j=0;j<8;j++){
   float in=delay[j][head[j]];
   lp[j]+=cutoff*(in-lp[j]);
   lo[j]+=.0048f*(lp[j]-lo[j]);
   m[j]=lp[j]-.8f*lo[j];
  }
  Stereo out{m[0]-m[2]+m[5]-m[6],m[1]+m[3]-m[4]-m[7]};
  for(int h=1;h<=4;h*=2)for(int base=0;base<8;base+=h*2)for(int n=0;n<h;n++){
   int i=base+n;
   float x=m[i],y=m[i+h];
   m[i]=x+y;m[i+h]=x-y;
  }
  for(int j=0;j<8;j++){
   float x=(j%2?dry.r:dry.l)*(j%4<2?.484f:-.484f);
   delay[j][head[j]]=x+m[j]*loss[j];
   if(++head[j]==int(delay[j].size()))head[j]=0;
  }
  dry+=out*(send*.5f);
 }
}

struct Filter {
 double a,b,c,d,e,u=0,v=0;
 double operator()(double x){
  double y=a*x+u;
  u=b*x-d*y+v;v=c*x-e*y;
  return y;
 }
};
struct Meter {
 // The two 48 kHz K-weighting stages, before the 400 ms gated sum.
 Filter shelf{1.53512485958697,-2.69169618940638,1.19839281085285,-1.69065929318241,.73248077421585};
 Filter high{1,-2,1,-1.99004745483398,.99007225036621};
 double energy(float x){double y=high(shelf(x));return y*y;}
};
float loudness(const Bus& mix){
 Meter l,r;
 vector<double> windows;
 array<double,4>sums{};
 for(int block=0;block<1080;block++){
  double e=0;
  for(int n=block*4800;n<(block+1)*4800;n++){
   Stereo x=mix.samples[n];
   e+=l.energy(x.l)+r.energy(x.r);
  }
  sums[block%4]=e;
  if(block>=3)windows.push_back((sums[0]+sums[1]+sums[2]+sums[3])/19200.);
 }
 auto gated=[&](double floor){
  double sum=0;int accepted=0;
  for(double e:windows)if(e>floor){sum+=e;accepted++;}
  return sum/max(1,accepted);
 };
 double gate=std::pow(10.,(-70.+.691)*.1);
 return -0.691f+10*std::log10(gated(max(gate,.1*gated(gate))));
}
struct ColorFilter {
 float bass=0,body=0,mid=0;
 float next(float x){
  bass+=.00416f*(x-bass);
  body+=.037f*(x-body);
  mid+=.226f*(x-mid);
  return x-bass-.064f*(body-bass)+.086f*(x-mid);
 }
};
float saturation(float x){
 float y=std::fabs(x);
 if(y<.565f)return x;
 return std::copysign(.565f+.238f*std::tanh((y-.565f)/.238f),x);
}
void mix(){
 std::cerr<<"Stone reflections\n";
 room(ensemble,.86f,2.32f,.393f,.428f);
 room(chapel,1.38f,4.52f,.653f,.341f);
 room(skins,.59f,1.65f,.285f,.523f);
 room(exterior,1.09f,3.38f,.46f,.371f);
 room(foley,.343f,1.13f,.209f,.611f);

 float dynamics=0,mono=0;
 ColorFilter left,right;
 for(int n=0;n<frames;n++){
  float t=n*step;
  auto field=foley.samples[n]+exterior.samples[n];
  float text=hold(t,9.71f,10.23f,14.97f,15.61f)
            +hold(t,19.73f,20.22f,23.96f,24.85f)
            +hold(t,65.93f,66.65f,69.97f,70.67f)
            +hold(t,73.11f,73.61f,77.73f,78.49f);
  // Music yields to short contact transients. The quieter cloth, rope
  // and pen details remain close without raising the orchestral wash.
  float peak=max(std::abs(field.l),std::abs(field.r));
  dynamics=max(peak,dynamics*.99983f);
  float duck=1-.26f*ramp(.139f,.67f,dynamics);
  float lift=1+.22f*hold(t,.1f,.77f,24.f,25.17f)
              +.18f*hold(t,40.86f,41.72f,47.41f,48.26f)
              +.29f*hold(t,56.9f,57.82f,60.76f,61.64f)
              +.3f*hold(t,65.95f,66.31f,77.56f,78.4f);
  float intensity=lift*duck*(1-.19f*text);
  auto band=(ensemble.samples[n]+chapel.samples[n]*.928f+skins.samples[n]*.88f)*intensity;
  // Cut the entire nave, including its return, on the little high ring.
  // Leave the far bank standing in the silence after it.
  float silence=hold(t,96.343f,96.382f,97.61f,98.04f);
  Stereo x=(band+field*(1.f+.089f*text))*(1-silence)+release.samples[n];
  float center=(x.l+x.r)*.5f;
  mono+=.0187f*(center-mono);
  float side=(x.l-x.r)*.61f;
  float mid=center-.071f*mono;
  float f=fade(t,108,.117f,.946f);
  ensemble.samples[n]=Stereo{left.next(mid+side),right.next(mid-side)}*f;
 }
 float input=loudness(ensemble);
 float gain=std::pow(10.f,(-14.86f-input)/20);
 std::cerr<<"Premaster "<<input<<" LUFS, trim "<<db(gain)<<" dB\n";
 // A 7 ms lookahead and a long release preserve the leading edge of
 // weapons. The curved final half volt leaves headroom for AAC overshoot.
 vector<float> peak(frames);
 float x=0;
 for(int n=frames-1;n>=0;n--){
  auto a=ensemble.samples[n];
  x=max(max(std::fabs(a.l),std::fabs(a.r))*gain,.99705f*x);
  peak[n]=x;
 }
 x=0;
 for(int n=0;n<frames;n++){
  x=max(x*.999807f,peak[n]);
  float level=gain*min(1.f,.942f/max(x,.001f));
  auto& v=ensemble.samples[n];
  // Only the two close lightning forks have strong intersample peaks.
  // Leave their low rumble and every other contact at concert level.
  float t=n*step;
  float margin=1-.19f*hold(t,36.287f,36.299f,36.398f,36.489f)
                -.116f*hold(t,5.008f,5.02f,5.103f,5.183f);
  v={margin*saturation(v.l*level),margin*saturation(v.r*level)};
 }
 std::cerr<<"Integrated "<<loudness(ensemble)<<" LUFS\n";
}
void save(const char* name){
 // Packed 24-bit PCM stereo with triangular dither.
 std::ofstream out(name,std::ios::binary);
 if(!out)throw std::runtime_error("Can't open WAV output");
 auto token=[&](const char* v){out.write(v,4);};
 auto le=[&](uint32_t x,int bytes=4){for(int i=0;i<bytes;i++)out.put(char((x>>(i*8))&255));};
 token("RIFF");le(36+6*frames);token("WAVE");token("fmt ");le(16);le(1,2);le(2,2);
 le(rate);le(6*rate);le(6,2);le(24,2);token("data");le(6*frames);
 auto pcm=[&](float x){
  int value=int(std::lround(8388607.*x+rnd()-rnd()));
  if(value<-8388608||value>8388607)throw std::runtime_error("PCM overflow");
  le(uint32_t(value),3);
 };
 std::cout<<"second,rms_db,peak_db,correlation\n";
 for(int i=0;i<108;i++){
  double power=0,cross=0,peak=0;
  for(int n=i*rate;n<(i+1)*rate;n++){
   auto v=ensemble.samples[n];pcm(v.l);pcm(v.r);
   power+=.5*(v.l*v.l+v.r*v.r);cross+=v.l*v.r;
   peak=max(peak,double(max(std::fabs(v.l),std::fabs(v.r))));
  }
  std::cout<<i<<","<<db(std::sqrt(power/rate))<<","<<db(peak)<<","<<cross/power<<"\n";
 }
 out.close();
 if(!out)throw std::runtime_error("WAV write interrupted");
}
} // namespace score

int main(int argc,char** argv){
 if(argc!=2){std::cerr<<"Usage: homecoming file.wav\n";return 2;}
 std::cerr<<"Musicians\n";score::music();
 std::cerr<<"Locations\n";score::places();
 score::mix();
 score::save(argv[1]);
}
