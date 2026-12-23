# homografía del césped de fútbol, cuadro a cuadro, contra el cuadro A
import cv2,numpy as np
S='/tmp/claude-0/s/876599025206/scratchpad';A,B=48,100
g=lambda i:cv2.createCLAHE(3,(8,8)).apply(cv2.imread(f'{S}/fr/futbol/{i:03d}.jpg',0))
H=np.eye(3);out={A:H};p=g(A);mask=np.zeros_like(p);mask[620:1900]=255
for i in range(A+1,B):
    c=g(i);q=cv2.goodFeaturesToTrack(p,2500,.005,9,mask=mask)
    n,s,_=cv2.calcOpticalFlowPyrLK(p,c,q,None,winSize=(31,31),maxLevel=4)
    b,s2,_=cv2.calcOpticalFlowPyrLK(c,p,n,None,winSize=(31,31),maxLevel=4)
    ok=(s[:,0]>0)&(s2[:,0]>0)&(np.linalg.norm(b-q,axis=2)[:,0]<.6)
    h,inl=cv2.findHomography(q[ok],n[ok],cv2.RANSAC,1.0)
    H=h@H;out[i]=H/H[2,2];p=c
    if i%8==0:
        P=cv2.perspectiveTransform(np.float32([[[100,700],[980,700],[980,1250],[100,1250]]]),out[i])[0].round(0).tolist();print(i,ok.sum(),int(inl.sum()),P)
np.save(S+'/H.npy',np.array([out[i] for i in range(A,B)]))
