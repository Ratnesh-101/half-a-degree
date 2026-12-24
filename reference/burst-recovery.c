// Does resetting one gate before each signal restore a burst? Built from mrg.c. Prints csv.
// MRG 2002 double cable, 10um fibre. Units: uF, mS, mV, ms, uA, cm
#include <stdio.h>
#include <math.h>
#include <stdlib.h>
#include <string.h>
#define P 11
static double lin(double x,double k){return fabs(x/k)<1e-6?k:x/(1-exp(-x/k));}
int DBG=0,RS=0,RH=0;double PRE=2,PER=0;int NP=1,SENT,ARR,MASK;int SM=0;double PX=1,QG=1,GN=1;double HY=0;double Z1=-1,Z2=-1,Z3=-1,QS=1;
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
  static double vi[N],vp[N],m[N],p[N],h[N],s[N];static double h0[N],s0[N];
  double pk[NN],tc[NN];for(int k=0;k<NN;k++){pk[k]=-1e9;tc[k]=-1;}
  int u6=0,u27=0;SENT=ARR=MASK=0; double An=Ca[0]/2; static double cp[N][4],dp[N][2];
  for(int i=0;i<N;i++){vi[i]=-80;vp[i]=0;}
  int lastq=-1;int n0=(int)(PRE/dt),nt=(int)((8+PER*(NP-1))/dt);
  for(int it=-n0;it<nt;it++){double t=it*dt;
  if(t>=0&&PER>0){int q=(int)(t/PER+1e-9);if(q!=lastq&&q<NP){lastq=q;if(q==0)for(int i=0;i<N;i+=P){h0[i]=h[i];s0[i]=s[i];}
    if(DBG)printf("  pulse %d: node15 V %.2f h %.4f s %.4f | node3 V %.2f h %.4f s %.4f\n",q+1,vi[15*P],h[15*P],s[15*P],vi[3*P],h[3*P],s[3*P]);
    if(q)for(int i=0;i<N;i+=P){if(RS)s[i]=s0[i];if(RH)h[i]=h0[i];}}}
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
        g=gn+gk+gl;I=gn*50-gk*90+gl*(-90+sh); if(i==0&&t>=0){int q=PER>0?(int)(t/PER+1e-9):0;if(q<NP&&t-q*PER<.1)I+=stim;}}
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
    if(t>=0){double a=vi[6*P],b=vi[27*P];
      if(!u6&&a>-20){u6=1;SENT++;}else if(u6&&a<-55)u6=0;
      if(!u27&&b>-20){u27=1;ARR++;MASK|=1<<(PER>0?(int)(t/PER):0);}else if(u27&&b<-55)u27=0;}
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
int main(int c,char**a){
 // page h|k rate: page fibre, one gate reset before each signal. arrived can exceed 10 when the fibre adds signals
 if(c>3&&!strcmp(a[1],"page")){double hz=atof(a[3]);NP=10;RH=a[2][0]=='h';RS=a[2][0]=='k';PER=1000/hz;
  for(int i=360;i<=400;i++){run(i/10.,.021,2,1,hz<20?.001:.0005,2e-3);printf("%.0f,%.1f,%d,%d,%d\n",hz,i/10.,SENT,ARR,MASK&1023);fflush(stdout);}return 0;}
 if(c>3&&!strcmp(a[1],"healthyreset")){double hz=atof(a[3]);NP=10;RH=a[2][0]=='h';RS=a[2][0]=='k';PER=1000/hz;
  for(int i=360;i<=400;i++){run(i/10.,1,0,1,.002,2e-3);printf("%.0f,%.1f,%d,%d,%d\n",hz,i/10.,SENT,ARR,MASK&1023);fflush(stdout);}return 0;}
 if(c>1&&!strcmp(a[1],"healthy")){double hz[]={10,50,100,150,200};NP=10;
  for(int q=0;q<5;q++)for(int i=360;i<=400;i+=5){PER=1000/hz[q];run(i/10.,1,0,1,.002,2e-3);printf("%.0f,%.1f,%d,%d,%d\n",hz[q],i/10.,SENT,ARR,MASK);fflush(stdout);}return 0;}
puts("diameter_um,assumptions,damaged_segments,per_second,temp_c,arrived,arrived_shut_gate_reset");
 for(SM=0;SM<2;SM++)for(int v=0;v<4;v++){PX=v==1?5:1;QG=v==2?1.3:1;GN=v==3?.8:1;for(int n=1;n<=3;n++){NP=1;PER=0;RH=0;double f=crit(39,n);NP=10;
  for(int q=0;q<2;q++){PER=q?5:10;double T=38.5;RH=0;run(T,f,n,GN,.001,2e-3);int a=ARR;RH=1;run(T,f,n,GN,.001,2e-3);printf("%s,%d,%d,%.0f,%.1f,%d/%d,%d/%d\n",SM?"5.7":"10",v,n,1000/PER,T,a,10,ARR,SENT);fflush(stdout);}}}}
