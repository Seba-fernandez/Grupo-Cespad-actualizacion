# segunda pasada: recorta alrededor del jugador lejano y suma a la máscara
import onnxruntime as ort,numpy as np,cv2,sys
S='/tmp/claude-0/s/876599025206/scratchpad/r2'; o=ort.SessionOptions(); o.intra_op_num_threads=2; s=ort.InferenceSession('/root/.u2net/isnet-general-use.onnx',o)
for a in sys.argv[1:]:
    c,r,b=a.split(':'); x0,y0,x1,y1=map(int,b.split(','))
    for i in eval(r):
        im=cv2.imread(f'{S}/fr/{c}/{i+1:03d}.jpg')[y0:y1,x0:x1]; x=(cv2.resize(im[:,:,::-1],(1024,1024),interpolation=cv2.INTER_CUBIC)/255.-.5).transpose(2,0,1)[None].astype('f')
        y=cv2.resize(s.run(None,{s.get_inputs()[0].name:x})[0][0,0],(x1-x0,y1-y0),interpolation=cv2.INTER_AREA).clip(0,1); y=np.clip((y-.25)/.5,0,1)
        p=f'{S}/mat/{c}/{i:03d}.png'; m=cv2.imread(p,0); m[y0:y1,x0:x1]=np.maximum(m[y0:y1,x0:x1],(y*255).astype('u1')); cv2.imwrite(p,m)
