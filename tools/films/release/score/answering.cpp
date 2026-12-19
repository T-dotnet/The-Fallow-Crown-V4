// The Answering Bell  •  original trailer score and location sound.
// Run the executable in dist/shrine/sound. render.py sets the directory,
// builds the orchestra, measures the master and verifies an AAC encode.
#include "master.hpp"
#include "act1.hpp"
#include "act2.hpp"

int main(int argc,char** argv) try {
    using namespace bell;
    if(argc!=2 && argc!=3)throw std::runtime_error("Usage: answering OUTPUT.wav [SECONDS]");
    if(argc==3) {
        int n=std::stoi(argv[2]);
        if(n<3 || n>seconds)throw std::runtime_error("Invalid duration");
        length=n*SR;
    }
#if defined(__SSE__)
    _MM_SET_FLUSH_ZERO_MODE(_MM_FLUSH_ZERO_ON);
#endif
    for(auto stage:{&orchestra,&singers,&skins,&gallery,&field,&close,&answer})stage->init();
    std::cerr<<"Concert pitch A436. "<<length/SR<<" seconds at 48 kHz.\n";
    river(); gildedRoad(); openingSounds();
    if(length>47*SR) {
        std::cerr<<"The Ferryman and the Drowned Bell.\n";
        oath(); drownedBell(); vesna(); boatAndQueen();
    }
    if(length>75*SR) {
        std::cerr<<"The north road.\n";
        loafbridge(); northRoad(); contracts(); ivo(); winterSounds();
    }
    if(length>127*SR) {
        std::cerr<<"Bellfounder and the Thresher.\n";
        bellfounder(); thresher(); finalBattle(); title();
        secondSummon(); bossAndBattle();
    }
    std::cerr<<"Balancing stages.\n";
    mixdown();
    master();
    save(argv[1]);
    return 0;
} catch(const std::exception& e) {
    std::cerr<<e.what()<<"\n";
    return 1;
}
