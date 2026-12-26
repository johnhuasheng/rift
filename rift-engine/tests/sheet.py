import sys
from PIL import Image
out,cols,w=sys.argv[1],int(sys.argv[2]),int(sys.argv[3]); ims=[Image.open(f+'.jpg') for f in sys.argv[4:]]
h=int(w*ims[0].height/ims[0].width); r=-(-len(ims)//cols); S=Image.new('RGB',(cols*w,r*h))
for i,m in enumerate(ims): S.paste(m.resize((w,h),Image.LANCZOS),((i%cols)*w,(i//cols)*h))
S.save(out,quality=92)
