// The reverse of gate-variants.c: warm one kind of gate and hold the other two at their 37 C speed.
// gcc -O3 -march=native reference/gate-only.c -o gate-only -lm && ./gate-only > data/gate-only.csv
#define main unused
#include "gate-variants.c"
#undef main
int main(){puts("diameter_um,assumptions,damaged_segments,warmed,conducts_37_to_44");
  const char*nm[]={"shut","open","potassium","all","none"};
  for(SM=0;SM<2;SM++)for(int v=0;v<5;v++){PX=v==1?5:1;QG=v==2?1.3:1;GN=v==3?.8:v==4?1.2:1;
    for(int n=1;n<=3;n++){Z1=Z2=Z3=-1;double f=crit(37.3,n);
      for(int z=0;z<5;z++){Z1=(z==1||z==3)?-1:37;Z2=(z==0||z==3)?-1:37;Z3=(z==2||z==3)?-1:37;
        printf("%s,%d,%d,%s,",SM?"5.7":"10",v,n,nm[z]);for(int T=37;T<=44;T++)putchar(run(T,f,n,GN,.002,2e-3).ok?'1':'0');puts("");fflush(stdout);}}}}
