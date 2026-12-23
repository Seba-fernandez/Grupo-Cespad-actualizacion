import onnxruntime as ort,numpy as np,cv2,sys,os
S='/tmp/claude-0/s/876599025206/scratchpad/r2'; o=ort.SessionOptions(); o.intra_op_num_threads=2
s=ort.InferenceSession('/root/.u2net/isnet-general-use.onnx',o)
for a in sys.argv[1:]:
    c,r=a.split(':'); os.makedirs(f'{S}/mat/{c}',exist_ok=True)
    for i in eval(r):
        im=cv2.imread(f'{S}/fr/{c}/{i+1:03d}.jpg'); x=(cv2.resize(im[:,:,::-1],(1024,1024),interpolation=cv2.INTER_AREA)/255.-.5).transpose(2,0,1)[None].astype('f')
        cv2.imwrite(f'{S}/mat/{c}/{i:03d}.png',(cv2.resize(s.run(None,{s.get_inputs()[0].name:x})[0][0,0],(1080,1920),interpolation=cv2.INTER_CUBIC).clip(0,1)*255).astype('u1'))
