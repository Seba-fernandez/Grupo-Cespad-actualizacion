import onnxruntime as ort,numpy as np,cv2,sys,os,time
S='/tmp/claude-0/s/876599025206/scratchpad'
o=ort.SessionOptions();o.intra_op_num_threads=4;o.enable_cpu_mem_arena=False;o.enable_mem_pattern=False
s=ort.InferenceSession('/root/.u2net/BiRefNet-general-lite.onnx',o)
M=np.array([.485,.456,.406]);D=np.array([.229,.224,.225])
c,a,b=sys.argv[1],int(sys.argv[2]),int(sys.argv[3]);os.makedirs(f'{S}/mt/{c}',exist_ok=True)
for i in range(a,b):
    if os.path.exists(f"{S}/mt/{c}/{i:03d}.png"): continue
    t=time.time();im=cv2.imread(f'{S}/fr/{c}/{i:03d}.jpg')[:,:,::-1];h,w=im.shape[:2]
    x=((cv2.resize(im,(1024,1024),interpolation=cv2.INTER_AREA)/255.-M)/D).transpose(2,0,1)[None].astype('f')
    y=s.run(None,{s.get_inputs()[0].name:x})[-1][0,0];y=1/(1+np.exp(-y))
    cv2.imwrite(f'{S}/mt/{c}/{i:03d}.png',(cv2.resize(y,(w,h),interpolation=cv2.INTER_CUBIC).clip(0,1)*255).astype('u1'))
    print(c,i,round(time.time()-t,1),flush=True)
