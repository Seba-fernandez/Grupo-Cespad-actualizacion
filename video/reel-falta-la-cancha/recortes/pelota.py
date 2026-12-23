"""Recorta la pelota: python3 -I pelota.py clip "range(..)" cx cy lado   (centro y lado del recorte en 1080x1920; sigue a la pelota)"""
import json,onnxruntime as ort,numpy as np,cv2,sys,os
S='/tmp/claude-0/s/876599025206/scratchpad/r2'
s=ort.InferenceSession('/root/.u2net/isnet-general-use.onnx'); c=sys.argv[1]; cx,cy,L=map(float,sys.argv[3:6]); os.makedirs(f'{S}/pel/{c}',exist_ok=True)
C={}
for i in eval(sys.argv[2]):
    C[i]=(cx,cy,L); im=cv2.imread(f'{S}/fr/{c}/{i+1:03d}.jpg'); M=np.float32([[1,0,L/2-cx],[0,1,L/2-cy]]); q=cv2.warpAffine(im,M,(int(L),int(L)),borderMode=cv2.BORDER_REPLICATE)
    x=(cv2.resize(q[:,:,::-1],(1024,1024),interpolation=cv2.INTER_AREA)/255.-.5).transpose(2,0,1)[None].astype('f')
    y=cv2.resize(s.run(None,{s.get_inputs()[0].name:x})[0][0,0],(int(L),int(L)),interpolation=cv2.INTER_CUBIC).clip(0,1)
    n,lab,st,ce=cv2.connectedComponentsWithStats((y>.5).astype('u1')); k=lab[int(L/2),int(L/2)] or 1+np.argmax(st[1:,4])
    y=y*cv2.GaussianBlur(cv2.dilate((lab==k).astype('f'),np.ones((25,25))),(0,0),4)
    cv2.imwrite(f'{S}/pel/{c}/{i:03d}.png',np.dstack([q,(y*255).astype('u1')])); dx,dy=ce[k][0]-L/2,ce[k][1]-L/2; cx+=dx; cy+=dy; print(i,round(cx),round(cy),st[k][2:4],flush=True)
json.dump(C,open(f'{S}/pel/{c}/centros.json','w'))
