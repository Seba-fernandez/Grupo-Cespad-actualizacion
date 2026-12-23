import onnxruntime as ort,numpy as np,cv2,sys,os,time
S='/tmp/claude-0/s/876599025206/scratchpad'
s=ort.InferenceSession('/root/.u2net/isnet-general-use.onnx')
c=sys.argv[1];r=eval(sys.argv[2]);d=sys.argv[3];os.makedirs(f'{S}/{d}/{c}',exist_ok=True)
t=time.time()
for i in r:
    im=cv2.imread(f'{S}/fr/{c}/{i:03d}.jpg')[:,:,::-1];h,w=im.shape[:2]
    x=(cv2.resize(im,(1024,1024),interpolation=cv2.INTER_AREA)/255.-.5).transpose(2,0,1)[None].astype('f')
    y=s.run(None,{s.get_inputs()[0].name:x})[0][0,0]
    cv2.imwrite(f'{S}/{d}/{c}/{i:03d}.png',(cv2.resize(y,(w,h),interpolation=cv2.INTER_CUBIC).clip(0,1)*255).astype('u1'))
print(c,(time.time()-t)/len(list(r)))
