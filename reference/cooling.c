// Cooling test: fibres that already fail at 37 C (insulation set so they fail at 36.7 C), cooled with one kind of gate kept at its 37 C speed.
// gcc -O3 -march=native reference/cooling.c -o cooling -lm && ./cooling > data/cooling.csv
#define main unused
#include "gate-variants.c"
#undef main
int main(){puts("diameter_um,assumptions,damaged_segments,held,conducts_37_to_33");
  const char*nm[]={"none","open","potassium","shut"};
  for(SM=0;SM<2;SM++)for(int v=0;v<5;v++){PX=v==1?5:1;QG=v==2?1.3:1;GN=v==3?.8:v==4?1.2:1;
    for(int n=1;n<=3;n++){Z1=Z2=Z3=-1;double f=crit(36.7,n);
      for(int z=0;z<4;z++){Z1=z==1?37:-1;Z3=z==2?37:-1;Z2=z==3?37:-1;
        printf("%s,%d,%d,%s,",SM?"5.7":"10",v,n,nm[z]);for(int T=37;T>=33;T--)putchar(run(T,f,n,GN,.002,2e-3).ok?'1':'0');puts("");}}}}
