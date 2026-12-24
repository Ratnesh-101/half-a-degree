// MRG 2002 double cable, 10um fibre. Units: uF, mS, mV, ms, uA, cm
#include <stdio.h>
#include <math.h>
#include <stdlib.h>
#include <string.h>
#define P 11
static double lin(double x,double k){return fabs(x/k)<1e-6?k:x/(1-exp(-x/k));}
double PRE=2;int SM=0;double PX=1,QG=1,GN=1;double HY=0;double Z1=-1,Z2=-1,Z3=-1,QS=1;
typedef struct{double cv,pk;int ok;} Res;
// f = fraction of wraps left in nles internodes; gs = Na scale; stim=0 -> spontaneous check
Res run(double T,double f,int nles,double gs,double dt,double stim){
  enum{NN=31,N=30*P+1}; int L0=14;
  static double Ca[N],Ga[N],Cm[N],Gm[N],Ri[N],Rp[N],E[N]; static int nd[N];
  double q1=pow(2.2,((Z1>0?Z1:T)-20)/10),q2=pow(2.9,((Z2>0?Z2:T)-20)/10),q3=pow(3.0,((Z3>0?Z3:T)-36)/10); double qa=pow(QS,(T-37)/10);q1*=qa;q2*=qa;q3*=qa;
  double len[P]={1,3,46,175.1667,175.1667,175.1667,175.1667,175.1667,175.1667,46,3};
  double dia[P]={3.3,3.3,6.9,6.9,6.9,6.9,6.9,6.9,6.9,6.9,3.3};
  double sp[P]={.002,.002,.004,.004,.004,.004,.004,.004,.004,.004,.002};
  double FD=10,DX=1150,NLM=120;
  if(SM){FD=5.7;DX=500;NLM=80;double st=(500-1-6-70)/6.;for(int j=0;j<P;j++){dia[j]=(j<2||j==10)?1.9:3.4;if(j==2||j==9)len[j]=35;if(j>2&&j<9)len[j]=st;}}
  double sh=-HY*(T>37?T-37:0);
  for(int i=0;i<N;i++){int j=i%P,k=i/P;double l=len[j]*1e-4,d=dia[j]*1e-4,A=M_PI*d*l,les=(k>=L0&&k<L0+nles),Am=M_PI*(les?dia[4]+(FD-dia[4])*f:FD)*1e-4*l,qg=pow(QG,(T-37)/10);
    nd[i]=j==0; double nl=NLM*((k>=L0&&k<L0+nles)?f:1);
    Ca[i]=2*A; Ga[i]=(j==1||j==10?1e-3:1e-4)*1e3*A; E[i]=-80+sh;
    Cm[i]=.1/(2*nl)*Am; Gm[i]=1e-3/(2*nl)*1e3*Am;
    double r=d/2,s=sp[j]*1e-4*(les?PX:1); Ri[i]=70*l/(M_PI*r*r); Rp[i]=70*l/(M_PI*((r+s)*(r+s)-r*r));Ga[i]*=qg;Gm[i]*=qg;Ri[i]/=qg;Rp[i]/=qg;}
  static double vi[N],vp[N],m[N],p[N],h[N],s[N];
  double pk[NN],tc[NN];for(int k=0;k<NN;k++){pk[k]=-1e9;tc[k]=-1;}
  double An=Ca[0]/2; static double cp[N][4],dp[N][2];
  for(int i=0;i<N;i++){vi[i]=-80;vp[i]=0;}
  int n0=(int)(PRE/dt),nt=(int)(8/dt);
  for(int it=-n0;it<nt;it++){double t=it*dt;
    for(int i=0;i<N;i++){
      double g=Ga[i],I=g*E[i];
      if(nd[i]){double u=vi[i];
        double am=q1*1.86*lin(u+21.4,10.3),bm=q1*.086*lin(-(u+25.7),9.16);
        double ap=q1*.01*lin(u+27,10.2),bp=q1*.00025*lin(-(u+34),10);
        double ah=q2*.062*lin(-(u+114),11),bh=q2*2.3/(1+exp(-(u+31.8)/13.4));
        double as=q3*.3/(exp((u+53)/-5)+1),bs=q3*.03/(exp(-(u+90))+1);
        #define G(x,a,b) x=(it==-n0)?a/(a+b):x+(a/(a+b)-x)*(1-exp(-dt*(a+b)))
        G(m[i],am,bm);G(p[i],ap,bp);G(h[i],ah,bh);G(s[i],as,bs);
        double gn=(3*gs*m[i]*m[i]*m[i]*h[i]+.01*p[i]*p[i]*p[i])*An*1e3,gk=.08*s[i]*An*1e3,gl=.007*An*1e3;
        g=gn+gk+gl;I=gn*50-gk*90+gl*(-90+sh); if(i==0&&t>=0&&t<.1)I+=stim;}
      double ca=Ca[i]/dt,cm=Cm[i]/dt,w=vi[i]-vp[i];
      double gL=i?2/(Ri[i]+Ri[i-1])*1e3:0,gR=i<N-1?2/(Ri[i]+Ri[i+1])*1e3:0;
      double hL=i?2/(Rp[i]+Rp[i-1])*1e3:0,hR=i<N-1?2/(Rp[i]+Rp[i+1])*1e3:0;
      double B00=ca+g+gL+gR,B01=-(ca+g),B10=-(ca+g),B11=ca+g+cm+Gm[i]+hL+hR;
      double D0=ca*w+I,D1=-ca*w-I+cm*vp[i];
      double aL0=-gL,aL1=-hL;
      if(nd[i]){B10=0;B11=1;D1=0;aL1=0;hR=0;B01=0;}
      if(i){B00-=aL0*cp[i-1][0];B01-=aL0*cp[i-1][1];B10-=aL1*cp[i-1][2];B11-=aL1*cp[i-1][3];
        D0-=aL0*dp[i-1][0];D1-=aL1*dp[i-1][1];}
      double de=B00*B11-B01*B10;
      cp[i][0]=B11*-gR/de;cp[i][1]=B01*hR/de;cp[i][2]=B10*gR/de;cp[i][3]=B00*-hR/de;
      dp[i][0]=(B11*D0-B01*D1)/de;dp[i][1]=(B00*D1-B10*D0)/de;}
    vi[N-1]=dp[N-1][0];vp[N-1]=dp[N-1][1];
    for(int i=N-2;i>=0;i--){vi[i]=dp[i][0]-cp[i][0]*vi[i+1]-cp[i][1]*vp[i+1];vp[i]=dp[i][1]-cp[i][2]*vi[i+1]-cp[i][3]*vp[i+1];}
    if(t>=0)for(int k=0;k<NN;k++){double x=vi[k*P];if(x>pk[k])pk[k]=x;if(x>-20&&tc[k]<0)tc[k]=t;}
  }
  Res r;r.ok=tc[27]>0;r.cv=8*DX*1e-3/(tc[12]-tc[4]);r.pk=pk[8];return r;}
double blockT(double f,int n,double gs,double dt){ // -1 blocked at 25, 99 never by 46
  if(!run(25,f,n,gs,dt,2e-3).ok)return -1; if(run(46,f,n,gs,dt,2e-3).ok)return 99;
  double a=25,b=46;while(b-a>.03){double c=(a+b)/2;if(run(c,f,n,gs,dt,2e-3).ok)a=c;else b=c;}return a;}
int main0(){double dt=.002;
  for(double T=30;T<=46;T+=4){Res r=run(T,1,0,1,dt,2e-3);printf("healthy T%.0f ok%d cv%.1f pk%.1f\n",T,r.ok,r.cv,r.pk);}
  printf("no stim fires? healthy %d lesion %d\n",run(37,1,0,1,dt,0).ok,run(37,.02,1,1,dt,0).ok);
  double fs[]={.2,.1,.05,.035,.025,.02,.017,.015,.013,.011,.01,.009,.008,.007,.006,.005,.004,.003,.002,.001};
  for(int n=1;n<=3;n++){printf("lesioned internodes %d\n",n);for(int i=0;i<20;i++)printf(" %.1f%%:%.1f",fs[i]*100,blockT(fs[i],n,1,dt));puts("");}
  printf("dt/2 check n=2:");for(int i=3;i<16;i++)printf(" %.1f%%:%.1f",fs[i]*100,blockT(fs[i],2,1,dt/2));puts("");}



double crit(double T,int n){double a=.001,b=.3;for(int k=0;k<18;k++){double c=sqrt(a*b);if(run(T,c,n,GN,.002,2e-3).ok)b=c;else a=c;}return b;}
void line(const char*nm){double w=SM?80:120;for(int n=1;n<=3;n++){double c=crit(37,n);printf(" %-14s %s n=%d crit37 %.3f%% (%.2fw) crit37.5 %.3f%%  +0.5w %.1f +1w %.1f\n",nm,SM?"5.7":"10 ",n,c*100,c*w,crit(37.5,n)*100,blockT(c+.5/w,n,GN,.002),blockT(c+1/w,n,GN,.002));}}

int main(){puts("test,diameter_um,assumptions,damaged_segments,setting,result"); // gate rows: 1 = conducts, 37 to 44 C
for(SM=0;SM<2;SM++)for(int v=0;v<5;v++){PX=v==1?5:1;QG=v==2?1.3:1;GN=v==3?.8:v==4?1.2:1;for(int n=1;n<=3;n++){double f=crit(37.3,n);const char*nm[]={"none","shut","open","potassium"};
for(int z=0;z<4;z++){Z1=Z2=Z3=-1;if(z==1)Z2=37;if(z==2)Z1=37;if(z==3)Z3=37;printf("gate,%s,%d,%d,%s,",SM?"5.7":"10",v,n,nm[z]);for(int T=37;T<=44;T++)putchar(run(T,f,n,GN,.002,2e-3).ok?'1':'0');puts("");}Z1=Z2=Z3=-1;}}
PX=QG=GN=1;PRE=60;for(SM=0;SM<2;SM++){double f=crit(37,1)*1.08;for(HY=0;HY<=3;HY++)printf("voltage,%s,0,1,%.0f,%.2f\n",SM?"5.7":"10",HY,blockT(f,1,1,.004));HY=0;}}
