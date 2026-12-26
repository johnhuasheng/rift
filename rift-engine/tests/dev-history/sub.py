def sub(p,pairs,root='/home/claude/rift-engine/src/'):
    s=open(root+p).read()
    for a,b in pairs:
        if a not in s: print('MISS',p,a[:80]); continue
        s=s.replace(a,b)
    open(root+p,'w').write(s)
