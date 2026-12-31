"""Field case: every object is modelled here, nothing is imported. Unit = 10 cm.
usage: python scene.py case|phone OUT RES SPP frame[,frame|a-b|a-b:step] [threads]"""
import bpy, bmesh, math, sys, os, json
from mathutils import Vector, Matrix, Euler
from bpy_extras.object_utils import world_to_camera_view
MODE,OUT,RES,SPP,FR=sys.argv[1],sys.argv[2],int(sys.argv[3]),int(sys.argv[4]),sys.argv[5]
TH=int(sys.argv[6]) if len(sys.argv)>6 else 0
FONT=os.environ.get('CASE_FONT',os.path.join(os.path.dirname(os.path.abspath(__file__)),'SofiaSansExtraCondensed.ttf'))
bpy.ops.wm.read_factory_settings(use_empty=True)
S=bpy.context.scene; C=bpy.context.collection
rad=math.radians
# ---------------------------------------------------------------- materials
def mat(name,color,metal=0,rough=.5,**k):
    m=bpy.data.materials.new(name); m.use_nodes=True
    nt=m.node_tree; b=nt.nodes.get('Principled BSDF')
    b.inputs['Base Color'].default_value=(*color,1); b.inputs['Metallic'].default_value=metal; b.inputs['Roughness'].default_value=rough
    for kk,v in k.items():
        kk=kk.replace('_',' ')
        if kk in b.inputs: b.inputs[kk].default_value=v
    return m
def N(m,t,**inp):
    n=m.node_tree.nodes.new(t)
    for k,v in inp.items(): n.inputs[k.replace('_',' ')].default_value=v
    return n
def bump(m,scale,strength,dist=.01,stretch=None,rough_var=0,detail=4):
    nt=m.node_tree; b=nt.nodes['Principled BSDF']
    tc=N(m,'ShaderNodeTexCoord'); mp=N(m,'ShaderNodeMapping'); 
    if stretch: mp.inputs['Scale'].default_value=stretch
    no=N(m,'ShaderNodeTexNoise',Scale=scale,Detail=detail); bu=N(m,'ShaderNodeBump',Strength=strength,Distance=dist)
    nt.links.new(tc.outputs['Object'],mp.inputs[0]); nt.links.new(mp.outputs[0],no.inputs['Vector'])
    nt.links.new(no.outputs[0],bu.inputs['Height']); nt.links.new(bu.outputs[0],b.inputs['Normal'])
    if rough_var:
        r0=b.inputs['Roughness'].default_value
        big=N(m,'ShaderNodeTexNoise',Scale=1.7,Detail=6); nt.links.new(tc.outputs['Object'],big.inputs['Vector'])
        mr=N(m,'ShaderNodeMapRange'); mr.inputs[1].default_value=.3; mr.inputs[2].default_value=.7
        mr.inputs[3].default_value=r0-rough_var; mr.inputs[4].default_value=r0+rough_var
        nt.links.new(big.outputs[0],mr.inputs[0]); nt.links.new(mr.outputs[0],b.inputs['Roughness'])
    return m
ALU=bump(mat('alu',(.66,.675,.69),1,.30),60,.05,.003,(.6,16,16),.006)
ALU2=bump(mat('alu2',(.72,.73,.745),1,.19),70,.035,.003,(1,18,18),.005)
STEEL=mat('steel',(.62,.63,.64),1,.16)
BRASS=mat('brass',(.80,.58,.27),1,.24)
RUB=bump(mat('rubber',(.012,.012,.013),0,.6),60,.15,.01)
LEATHER=bump(mat('leather',(.018,.017,.017),0,.42),26,.5,.03,None,.06)
LEATHER2=bump(mat('leather2',(.105,.022,.022),0,.40),75,.22,.012,None,.04)
BLACK=mat('blackpaint',(.012,.012,.013),0,.32)
INK=mat('ink',(.05,.05,.05),0,.6)
GLASS=mat('screen',(.003,.003,.004),0,.05,Specular_IOR_Level=.34)
LENS=mat('lens',(.004,.006,.012),0,.02,Coat_Weight=1.0,Coat_Roughness=.0,Coat_Tint=(.55,.7,1,1))
PAPER=bump(mat('paper',(.74,.72,.66),0,.8),40,.1,.005)
CREAM=mat('cream',(.80,.77,.68),0,.45)
PHONE=bump(mat('phoneback',(.30,.40,.355),.85,.36),240,.05,.002)
TITAN=bump(mat('titan',(.36,.385,.375),1,.28),60,.04,.003,(12,12,1))
SHADE=mat('shade',(.008,.009,.009),0,.03,Coat_Weight=1.0,Coat_Roughness=.01)
SHADEG=mat('coverglass',(1,1,1),0,.0,Transmission_Weight=1.0,IOR=1.12)
def baize():
    m=mat('baize',(.02,.115,.083),0,.95,Sheen_Weight=.55,Sheen_Roughness=.4,Sheen_Tint=(.45,.8,.66,1))
    nt=m.node_tree; b=nt.nodes['Principled BSDF']
    tc=N(m,'ShaderNodeTexCoord'); a=N(m,'ShaderNodeTexNoise',Scale=46,Detail=8,Roughness=.75); c=N(m,'ShaderNodeTexNoise',Scale=5,Detail=3)
    for x in(a,c): nt.links.new(tc.outputs['Object'],x.inputs['Vector'])
    r=N(m,'ShaderNodeValToRGB'); r.color_ramp.elements[0].position=.3; r.color_ramp.elements[1].position=.72
    r.color_ramp.elements[0].color=(.004,.034,.025,1); r.color_ramp.elements[1].color=(.013,.088,.064,1)
    nt.links.new(a.outputs[0],r.inputs[0]); nt.links.new(r.outputs[0],b.inputs['Base Color'])
    bu=N(m,'ShaderNodeBump',Strength=.55,Distance=.02); nt.links.new(a.outputs[0],bu.inputs['Height'])
    bu2=N(m,'ShaderNodeBump',Strength=.2,Distance=.08); nt.links.new(c.outputs[0],bu2.inputs['Height']); nt.links.new(bu.outputs[0],bu2.inputs['Normal'])
    nt.links.new(bu2.outputs[0],b.inputs['Normal']); return m
BAIZE=baize()
# ---------------------------------------------------------------- geometry helpers
def obj(name,me,m,parent=None,smooth=35):
    o=bpy.data.objects.new(name,me); C.objects.link(o)
    if m: me.materials.append(m)
    if parent: o.parent=parent
    if smooth:
        me.shade_smooth(); 
        try: me.set_sharp_from_angle(angle=rad(smooth))
        except Exception as e: print(e)
        w=o.modifiers.new('wn','WEIGHTED_NORMAL'); w.mode='FACE_AREA'; w.weight=100; w.keep_sharp=True
    return o
def empty(name,parent=None,loc=(0,0,0)):
    o=bpy.data.objects.new(name,None); C.objects.link(o); o.parent=parent; o.location=loc; return o
def rr(w,d,r,seg=14):
    r=max(min(r,w/2-1e-4,d/2-1e-4),1e-3); p=[]
    for cx,cy,a0 in((w/2-r,d/2-r,0),(-w/2+r,d/2-r,90),(-w/2+r,-d/2+r,180),(w/2-r,-d/2+r,270)):
        for i in range(seg+1):
            a=rad(a0+90*i/seg); p.append((cx+r*math.cos(a),cy+r*math.sin(a)))
    return p
def loft(name,loops,m,parent=None,cap0=True,cap1=True,smooth=35):
    bm=bmesh.new(); V=[[bm.verts.new(p) for p in l] for l in loops]; n=len(V[0])
    for a,b in zip(V,V[1:]):
        for i in range(n): bm.faces.new((a[i],a[(i+1)%n],b[(i+1)%n],b[i]))
    if cap0: bm.faces.new(V[0][::-1])
    if cap1: bm.faces.new(V[-1])
    bmesh.ops.recalc_face_normals(bm,faces=bm.faces)
    me=bpy.data.meshes.new(name); bm.to_mesh(me); bm.free(); return obj(name,me,m,parent,smooth)
def at(l,z): return [(x,y,z) for x,y in l]
def tray(name,w,d,h,r,f,t,m,parent,up=1):
    """open box: rim at z=0, closed face at z=up*h"""
    L=[]; k=10
    for i in range(k,-1,-1):
        a=rad(90*i/k); ins=f*(1-math.cos(a)); L.append(at(rr(w-2*ins,d-2*ins,r-ins),up*(h-f+f*math.sin(a))))
    L.append(at(rr(w,d,r),0)); L.append(at(rr(w-2*t,d-2*t,r-t),0)); L.append(at(rr(w-2*t,d-2*t,r-t),up*(h-t)))
    return loft(name,L,m,parent)
def rbox(name,w,d,h,r,f,m,parent=None,loc=(0,0,0),rot=(0,0,0),k=5,seg=10):
    L=[]
    for i in range(k,-1,-1):
        a=rad(90*i/k); ins=f*(1-math.cos(a)); L.append(at(rr(w-2*ins,d-2*ins,r-ins,seg),f-f*math.sin(a)))
    for i in range(k+1):
        a=rad(90*i/k); ins=f*(1-math.cos(a)); L.append(at(rr(w-2*ins,d-2*ins,r-ins,seg),h-f+f*math.sin(a)))
    o=loft(name,L,m,parent); o.location=loc; o.rotation_euler=[rad(a) for a in rot]; return o
def lathe(name,prof,m,parent=None,loc=(0,0,0),rot=(0,0,0),n=64):
    L=[[(r*math.cos(2*math.pi*i/n),r*math.sin(2*math.pi*i/n),z) for i in range(n)] for r,z in prof]
    o=loft(name,L,m,parent); o.location=loc; o.rotation_euler=[rad(a) for a in rot]; return o
def tube(name,pts,r,m,parent=None,cyclic=False,flat=1,loc=(0,0,0),rot=(0,0,0),res=6,poly=False):
    cu=bpy.data.curves.new(name,'CURVE'); cu.dimensions='3D'; cu.resolution_u=16
    if poly:
        sp=cu.splines.new('POLY'); sp.points.add(len(pts)-1)
        for q,p in zip(sp.points,pts): q.co=(*p,1)
    else:
        sp=cu.splines.new('NURBS'); sp.points.add(len(pts)-1); sp.order_u=4; sp.use_endpoint_u=True
        for q,p in zip(sp.points,pts): q.co=(*p,1)
    sp.use_cyclic_u=cyclic; sp.use_smooth=True
    cu.bevel_depth=r; cu.bevel_resolution=res; cu.use_fill_caps=True; cu.materials.append(m)
    o=bpy.data.objects.new(name,cu); C.objects.link(o); o.parent=parent; o.location=loc; o.rotation_euler=[rad(a) for a in rot]; return o
def text(s,size,m,parent,loc,rot=(0,0,0),ext=.004,align='CENTER',sp=1):
    cu=bpy.data.curves.new('t','FONT'); cu.body=s; cu.size=size; cu.extrude=ext; cu.align_x=align; cu.align_y='CENTER'; cu.space_character=sp
    cu.font=bpy.data.fonts.load(FONT,check_existing=True); cu.materials.append(m)
    o=bpy.data.objects.new('t',cu); C.objects.link(o); o.parent=parent; o.location=loc; o.rotation_euler=[rad(a) for a in rot]; return o
def cut(target,cutters):
    w=target.modifiers.get('wn')
    if w: target.modifiers.remove(w)
    for c in cutters:
        md=target.modifiers.new('b','BOOLEAN'); md.object=c; md.operation='DIFFERENCE'; md.solver='EXACT'; c.hide_render=True; c.display_type='WIRE'
# ---------------------------------------------------------------- props
def phone(parent,loc=(0,0,0),rot=(0,0,0)):
    """screen faces +Z, long side on Y"""
    p=empty('phone',parent,loc); p.rotation_euler=[rad(a) for a in rot]
    W,H,T=.735,1.565,.082
    rbox('ph_frame',W,H,T,.125,.022,TITAN,p,k=7,seg=18)
    rbox('ph_back',W-.03,H-.03,.01,.112,.004,PHONE,p,(0,0,-.003),seg=18)
    rbox('ph_glass',W-.022,H-.022,.012,.115,.006,GLASS,p,(0,0,T-.0095),seg=18)
    # three separate lens rings in a column, flash beside them; seen from the back they sit top left
    cx=W/2-.155
    for y in(H/2-.165,H/2-.365,H/2-.565):
        lathe('ring',[(.082,0),(.0865,.004),(.0865,.021),(.0835,.0255),(.071,.0265),(.069,.022),(.069,.012)],ALU2,p,(cx,y,-.001),(180,0,0),72)
        lathe('well',[(.0695,0),(.0695,.0175),(.05,.0175),(.046,.013),(.030,.012)],BLACK,p,(cx,y,-.001),(180,0,0),72)
        lathe('ln',[(.031,0),(.027,.0045),(.017,.0075),(.001,.0088)],LENS,p,(cx,y,-.0125),(180,0,0),56)
        lathe('cover',[(.0685,0),(.068,.0008),(.0675,.001)],SHADEG,p,(cx,y,-.0235),(180,0,0),72)
    lathe('flr',[(.034,0),(.034,.003),(.030,.004)],ALU2,p,(cx-.165,H/2-.215,-.002),(180,0,0),40); lathe('fl',[(.029,0),(.027,.002),(.001,.003)],CREAM,p,(cx-.165,H/2-.215,-.005),(180,0,0),40)
    text('IkanAsinn',.075,ALU2,p,(0,-.05,-.0045),(180,0,180),.0008,sp=1.02)
    rbox('btn',.012,.16,.03,.006,.003,TITAN,p,(W/2+.002,.26,.026)); rbox('btn2',.012,.3,.03,.006,.003,TITAN,p,(-W/2-.002,.3,.026))
    return p,(W-.05,H-.05,T+.0028)
def shades(parent,loc,rot):
    g=empty('shades',parent,loc); g.rotation_euler=[rad(a) for a in rot]
    # aviator outline, one lens
    out=[(.09,.17),(.22,.215),(.42,.215),(.575,.175),(.625,.05),(.58,-.12),(.45,-.255),(.29,-.27),(.16,-.17),(.095,0)]
    def smooth(pts,n=200):
        P=[]; k=len(pts)
        for i in range(n):
            t=i*k/n; a=int(t); f=t-a; p0,p1,p2,p3=[pts[(a+j)%k] for j in(-1,0,1,2)]
            P.append(tuple(.5*((2*p1[c])+(-p0[c]+p2[c])*f+(2*p0[c]-5*p1[c]+4*p2[c]-p3[c])*f*f+(-p0[c]+3*p1[c]-3*p2[c]+p3[c])*f**3) for c in(0,1)))
        for _ in range(60): P=[tuple((P[i-1][c]+2*P[i][c]+P[(i+1)%n][c])/4 for c in(0,1)) for i in range(n)]
        return P
    o=smooth(out)
    for s in(-1,1):
        q=[(s*x,y) for x,y in o]; cx=sum(p[0] for p in q)/200; cy=sum(p[1] for p in q)/200
        z=lambda x,y:.0-.12*(abs(x)**2)
        tube('rim',[(x,y,z(x,y)) for x,y in q],.0135,STEEL,g,True,poly=True)
        L=[]
        for k,d in[(1-i/12*.98,.04*(1-(1-i/12*.98)**2)) for i in range(13)]: L.append([(cx+(x-cx)*k,cy+(y-cy)*k,z(cx+(x-cx)*k,0)+d*.8) for x,y in q])
        loft('lens',L,SHADE,g,False,True)
        tube('pad',[(s*.085,-.02,-.02),(s*.07,-.05,-.06),(s*.06,-.09,-.07)],.012,STEEL,g)
        # temple folded behind
        tube('temple',[(s*.63,.1,-.05),(s*.665,.1,-.075),(s*.63,.1,-.12),(s*.2,.09,-.125),(-s*.3,.07,-.13),(-s*.45,-.02,-.13)],.0125,STEEL,g)
        tube('tip',[(-s*.12,.078,-.128),(-s*.3,.07,-.13),(-s*.44,-.0,-.13),(-s*.47,-.05,-.13)],.022,BLACK,g)
    tube('bridge',[(-.1,.08,.0),(-.05,.105,.02),(.05,.105,.02),(.1,.08,.0)],.012,STEEL,g)
    tube('bridge2',[(-.17,.2,-.005),(-.08,.205,.012),(.08,.205,.012),(.17,.2,-.005)],.012,STEEL,g)
    return g
def camera_prop(parent,loc,rot):
    """compact 35 mm camera lying on its back, lens up (+Z)"""
    g=empty('cam',parent,loc); g.rotation_euler=[rad(a) for a in rot]
    rbox('c_body',1.18,.52,.3,.1,.02,LEATHER,g,(0,0,0),seg=10)
    rbox('c_top',1.2,.2,.31,.07,.02,ALU2,g,(0,.24,-.002),seg=10); rbox('c_bot',1.2,.07,.31,.03,.015,ALU2,g,(0,-.25,-.002))
    lathe('mount',[(.235,0),(.24,.01),(.24,.05),(.225,.06)],ALU2,g,(.02,-.02,.29))
    kn=[]; 
    lathe('barrel',[(.2,0),(.2,.1),(.205,.105),(.205,.16),(.19,.17),(.185,.19),(.17,.195),(.15,.17),(.135,.165)],BLACK,g,(.02,-.02,.33))
    lathe('ringl',[(.207,0),(.21,.003),(.21,.022),(.207,.025)],ALU2,g,(.02,-.02,.365))
    lathe('front',[(.14,0),(.12,.02),(.07,.036),(.001,.042)],LENS,g,(.02,-.02,.47))
    rbox('vf',.2,.1,.02,.02,.005,LENS,g,(-.33,.25,.3)); rbox('vf0',.23,.13,.016,.03,.005,BLACK,g,(-.33,.25,.298)); rbox('rf',.07,.05,.02,.015,.004,LENS,g,(.05,.26,.3)); rbox('fl',.24,.11,.02,.02,.005,CREAM,g,(.4,.25,.298))
    lathe('dial',[(.09,0),(.095,.005),(.095,.06),(.088,.065)],ALU2,g,(.42,.335,.15),(-90,0,0)); lathe('sh',[(.035,0),(.035,.05),(.03,.055)],STEEL,g,(.2,.335,.15),(-90,0,0)); lathe('rew',[(.075,0),(.075,.03),(.05,.034)],STEEL,g,(-.45,.335,.15),(-90,0,0))
    text('35',.07,ALU2,g,(.47,-.13,.302),ext=.002)
    return g
def tape(parent,loc,rot):
    g=empty('tape',parent,loc); g.rotation_euler=[rad(a) for a in rot]
    rbox('t_body',.95,.6,.13,.035,.012,BLACK,g)
    lab=rbox('t_label',.86,.17,.006,.02,.002,PAPER,g,(0,.185,.128)); text('RETROTAPE  VHS 88',.085,INK,g,(-.39,.185,.1345),ext=.0008,align='LEFT',sp=1.05)
    rbox('t_win',.62,.2,.006,.03,.002,GLASS,g,(0,-.055,.1275))
    for x in(-.2,.2):
        lathe('hub',[(.075,0),(.075,.004),(.045,.005),(.043,.001)],CREAM,g,(x,-.055,.133),n=48)
        lathe('hole',[(.05,0),(.05,.0045),(.03,.005)],BLACK,g,(x,-.055,.1335),n=40)
        for a in range(6): rbox('tooth',.022,.013,.007,.003,.001,CREAM,g,(x+.04*math.cos(rad(a*60)),-.055+.04*math.sin(rad(a*60)),.1345),(0,0,a*60),k=2,seg=3)
    for x in(-.42,.42):
        for y in(-.25,.0): lathe('scr',[(.018,0),(.016,.003),(.004,.001)],STEEL,g,(x,y,.129),n=24)
    return g
def pen(parent,loc,rot):
    g=empty('pen',parent,loc); g.rotation_euler=[rad(a) for a in rot]
    lathe('p1',[(.02,0),(.05,.02),(.062,.12),(.066,.62)],BLACK,g); lathe('p2',[(.069,.62),(.07,.625),(.07,.66),(.069,.665)],BRASS,g)
    lathe('p3',[(.07,.665),(.069,1.2),(.058,1.32),(.03,1.36)],BLACK,g); lathe('p4',[(.0715,.7),(.0715,.72)],BRASS,g)
    tube('clip',[(0,.058,1.29),(0,.1,1.29),(0,.1,1.1),(0,.088,.86)],.011,BRASS,g); return g
def notebook(parent,loc,rot):
    g=empty('book',parent,loc); g.rotation_euler=[rad(a) for a in rot]
    rbox('n_pages',.86,1.2,.085,.05,.004,PAPER,g,(.01,0,.018)); rbox('n_c1',.9,1.25,.02,.06,.008,LEATHER2,g,(0,0,.0)); rbox('n_c2',.9,1.25,.02,.06,.008,LEATHER2,g,(0,0,.102))
    rbox('n_sp',.03,1.25,.12,.014,.012,LEATHER2,g,(-.442,0,.001)); rbox('n_el',.035,1.262,.014,.006,.004,BLACK,g,(.33,0,.115))
    text('BH',.17,BRASS,g,(-.02,.0,.1225),ext=.0012,sp=1.08); text('Field notes',.075,BRASS,g,(-.02,-.42,.1225),ext=.0012); return g
# ---------------------------------------------------------------- case
W,D,HB,HL=4.6,3.3,.74,.52; R,F,TK=.4,.2,.045
def ribs(parent,h,up):
    for y in(-.62,-.44,.44,.62):
        z=lambda v:up*v
        f=F; P=[(-W/2,y,z(.09)),(-W/2,y,z(h-f))]
        for i in range(1,8): a=rad(90*i/8); P.append((-W/2+f-f*math.cos(a),y,z(h-f+f*math.sin(a))))
        P+= [(-W/2+f,y,z(h)),(W/2-f,y,z(h))]
        for i in range(1,8): a=rad(90-90*i/8); P.append((W/2-f+f*math.cos(a),y,z(h-f+f*math.sin(a))))
        P+=[(W/2,y,z(h-f)),(W/2,y,z(.09))]
        o=tube('rib',P,.052,ALU,parent,poly=True,res=8)
def rim(parent,up,m,w,out):
    L=[]; prof=[(0,0),(out,0),(out+.012,up*.012),(out+.012,up*(w-.012)),(out,up*w),(0,up*w)]
    for o,z in prof: L.append(at(rr(W+2*o,D+2*o,R+o),z))
    loft('rim',L,m,parent,False,False)
def build_case():
    root=empty('case'); base=empty('base',root,(0,0,HB)); hinge=empty('hinge',root,(0,D/2+.03,HB)); lid=empty('lid',hinge,(0,-D/2-.03,.012))
    tray('bshell',W,D,HB,R,F,TK,ALU,base,-1); tray('lshell',W,D,HL,R,F,TK,ALU,lid,1)
    ribs(base,HB,-1); ribs(lid,HL,1); rim(base,-1,ALU2,.085,.018); rim(lid,1,ALU2,.085,.018)
    # gasket tongue
    L=[at(rr(W-.12,D-.12,R-.06),-.02),at(rr(W-.12,D-.12,R-.06),.03),at(rr(W-.17,D-.17,R-.085),.03),at(rr(W-.17,D-.17,R-.085),-.02)]; loft('gasket',L,RUB,base,False,False)
    # hinges
    for x in(-1.35,1.35): lathe('hng',[(.04,0),(.042,.005),(.042,.595),(.04,.6)],STEEL,root,(x-.3,D/2+.045,HB),(0,90,0),32)
    # rubber feet on the hinge side (it stands on them)
    for x in(-1.85,1.85):
        lathe('foot',[(.12,0),(.12,.03),(.1,.045)],RUB,base,(x,D/2+.012,-.37),(-90,0,0),40)
        pass
    fy=-D/2
    # handle
    hd=empty('handle',base,(0,fy-.02,-.36))
    for x in(-.62,.62):
        rbox('hp',.3,.24,.05,.05,.015,STEEL,hd,(x,.01,0),(90,0,0)); rbox('hl',.12,.13,.17,.04,.02,STEEL,hd,(x,-.03,0),(90,0,0))
    grip=empty('gripp',hd,(0,-.12,0))
    tube('grip',[(-.62,0,0),(-.62,-.12,0),(-.56,-.26,0),(-.35,-.3,0),(0,-.31,0),(.35,-.3,0),(.56,-.26,0),(.62,-.12,0),(.62,0,0)],.07,STEEL,grip)
    tube('gripl',[(-.5,-.275,0),(-.3,-.305,0),(0,-.31,0),(.3,-.305,0),(.5,-.275,0)],.112,LEATHER,grip,res=10)
    for x in(-.47,.47): lathe('gr',[(.118,0),(.122,.004),(.122,.03),(.118,.034)],STEEL,grip,(x-.017,-.283,0),(0,90,0),40)
    levers=[]
    for x in(-1.45,1.45):
        rbox('lp',.52,.4,.035,.05,.012,ALU2,base,(x,fy-.005,-.27),(90,0,0))
        lv=empty('lever',base,(x,fy-.05,-.40)); levers.append(lv)
        rbox('lv',.3,.44,.045,.05,.016,STEEL,lv,(0,-.0,.2),(90,0,0)); rbox('lvt',.2,.05,.03,.02,.01,STEEL,lv,(0,-.05,.06),(90,0,0))
        rbox('keeper',.36,.15,.04,.04,.012,ALU2,lid,(x,fy-.005,.12),(90,0,0)); 
    # combination dials beside each latch
    for sx in(-1,1):
        x0=sx*.98; rbox('dp',.3,.2,.03,.03,.01,BLACK,base,(x0,fy-.008,-.27),(90,0,0))
        for i in(-1,0,1):
            lathe('dw',[(.062,0),(.066,.004),(.066,.056),(.062,.06)],STEEL,base,(x0+i*.075-.03,fy-.005,-.27),(0,90,0),30)
            text(str((4,0,7)[i+1] if sx<0 else (2,5,0)[i+1]),.07,BLACK,base,(x0+i*.075,fy-.0725,-.27),(90,0,0),.001)
    # name plate on the outside face of the base
    pl=empty('plate',base,(1.42,1.22,-HB)); rbox('np',1.0,.3,.018,.04,.006,BRASS,pl,(0,0,0),(180,0,0))
    text('B. HERMAWAN',.17,INK,pl,(0,0,-.0185),(180,0,0),.0015,sp=1.08)
    for x in(-.45,.45): lathe('sc',[(.022,0),(.02,.006),(.005,.004)],STEEL,pl,(x,0,-.017),(180,0,0),20)
    # lining
    IW,ID=W-2*TK-.03,D-2*TK-.03
    slab=rbox('slab',IW,ID,.5,R-TK,.04,BAIZE,base,(0,0,-.60),seg=14)
    lid_l=rbox('lidlining',IW,ID,.05,R-TK,.03,BAIZE,lid,(0,0,HL-TK-.05)); 
    wall=[at(rr(IW,ID,R-TK),.06),at(rr(IW,ID,R-TK),HL-.06),at(rr(IW-.05,ID-.05,R-TK-.02),HL-.06),at(rr(IW-.05,ID-.05,R-TK-.02),.06)]; loft('lidwall',wall,BAIZE,lid,False,False)
    # lid document pocket with folded brief
    pk=rbox('pocket',3.7,1.35,.05,.14,.02,BAIZE,lid,(0,.66,HL-.17)); rbox('pband',3.7,.09,.056,.03,.02,LEATHER,lid,(0,.01,HL-.175))
    rbox('doc1',1.45,1.8,.006,.02,.002,PAPER,lid,(-.75,.2,HL-.112),(0,0,4)); rbox('doc2',1.4,1.75,.006,.02,.002,PAPER,lid,(.62,.3,HL-.108),(0,0,-6))
    for i in range(9): rbox('ln',(.9,.75,.95,.6,.82)[i%5],.022,.002,.004,.0005,INK,lid,(-.78+.04*i*0+((.9,.75,.95,.6,.82)[i%5]-.95)/2,-.56+.085*i,HL-.116),(0,0,4),k=2,seg=2)
    top=-.10
    ph,_=phone(base,(.0,-.12,top-.055))
    items=[]
    cp=camera_prop(base,(-1.36,.74,top-.2),(0,0,0)); cp.scale=(1.2,)*3; tp=tape(base,(-1.36,-.44,top-.085),(0,0,0)); tp.scale=(1.18,)*3; nb=notebook(base,(1.42,.6,top-.07),(0,0,0)); nb.scale=(1.12,)*3
    sg=shades(base,(1.36,-.72,top+.05),(0,0,0)); sg.scale=(1.1,)*3; pn=pen(base,(-.82,-1.2,top-.0),(0,90,0)); pn.scale=(1.15,)*3
    # beds
    def bed(w,d,depth,r,loc): 
        return rbox('cut',w,d,1,r,.01,None,base,(loc[0],loc[1],top-depth),k=2)
    cs=[bed(.80,1.63,.062,.14,(0,-.12)),bed(1.52,.92,.21,.13,(-1.36,.775)),bed(1.19,.78,.095,.05,(-1.36,-.44)),bed(1.08,1.47,.08,.08,(1.42,.6)),bed(1.58,.68,.14,.26,(1.36,-.74)),bed(1.7,.2,.085,.09,(-.04,-1.2)),
        lathe('cut',[(.16,0),(.16,1)],None,base,(0,.72,top-.09)),lathe('cut',[(.14,0),(.14,1)],None,base,(-1.36,-.05,top-.085)),lathe('cut',[(.14,0),(.14,1)],None,base,(.62,-1.2,top-.085))]
    cut(slab,cs)
    bv=slab.modifiers.new('bv','BEVEL'); bv.width=.014; bv.segments=2; bv.limit_method='ANGLE'; bv.angle_limit=rad(50)
    w=slab.modifiers.new('wn','WEIGHTED_NORMAL'); w.weight=100; w.keep_sharp=True
    return dict(root=root,hinge=hinge,levers=levers,phone=ph,base=base,ph0=Vector(ph.location))
# ---------------------------------------------------------------- light, camera, render
def area(loc,tgt,sx,sy,e,col=(1,1,1),soft=1.0):
    l=bpy.data.lights.new('a','AREA'); l.shape='RECTANGLE'; l.size=sx; l.size_y=sy; l.energy=e; l.color=col
    l.use_nodes=True; nt=l.node_tree; em=nt.nodes.get('Emission'); g=nt.nodes.new('ShaderNodeNewGeometry'); sp=nt.nodes.new('ShaderNodeSeparateXYZ'); nt.links.new(g.outputs['Parametric'],sp.inputs[0])
    def M(op,a,b):
        n=nt.nodes.new('ShaderNodeMath'); n.operation=op
        for i,v in enumerate((a,b)):
            if hasattr(v,'node') or hasattr(v,'links'): nt.links.new(v,n.inputs[i])
            else: n.inputs[i].default_value=v
        return n.outputs[0]
    q=lambda c:M('POWER',M('MULTIPLY',M('MULTIPLY',c,M('SUBTRACT',1.0,c)),4.0),soft)
    k=M('MULTIPLY',M('MULTIPLY',q(sp.outputs[0]),q(sp.outputs[1])),(1+soft)**2*.62)
    nt.links.new(k,em.inputs['Strength'])
    o=bpy.data.objects.new('a',l); C.objects.link(o); o.location=loc; o.rotation_euler=(Vector(tgt)-Vector(loc)).to_track_quat('-Z','Y').to_euler(); return o
def world(top,bot):
    w=bpy.data.worlds.new('w'); S.world=w; w.use_nodes=True; nt=w.node_tree; bg=nt.nodes['Background']
    tc=nt.nodes.new('ShaderNodeTexCoord'); sx=nt.nodes.new('ShaderNodeSeparateXYZ'); r=nt.nodes.new('ShaderNodeValToRGB')
    nt.links.new(tc.outputs['Generated'],sx.inputs[0]); mr=nt.nodes.new('ShaderNodeMapRange'); mr.inputs[1].default_value=-1; nt.links.new(sx.outputs[2],mr.inputs[0]); nt.links.new(mr.outputs[0],r.inputs[0])
    e=r.color_ramp.elements; e[0].position=.42; e[1].position=.8; e[0].color=(*bot,1); e[1].color=(*top,1); nt.links.new(r.outputs[0],bg.inputs[0]); bg.inputs[1].default_value=1
S.render.engine='CYCLES'; S.cycles.device='CPU'; S.cycles.samples=SPP; S.cycles.use_adaptive_sampling=True; S.cycles.adaptive_threshold=.03
S.cycles.use_denoising=True; S.cycles.denoiser='OPENIMAGEDENOISE'; S.cycles.max_bounces=7; S.cycles.diffuse_bounces=3; S.cycles.glossy_bounces=4; S.cycles.caustics_reflective=False; S.cycles.caustics_refractive=False; S.cycles.sample_clamp_indirect=6
S.render.film_transparent=True; S.render.resolution_x=S.render.resolution_y=RES; S.render.image_settings.file_format='PNG'; S.render.image_settings.color_mode='RGBA'; S.render.use_persistent_data=True
S.view_settings.view_transform='AgX'
try: S.view_settings.look='AgX - Medium High Contrast'
except Exception as e: print('look',e)
if TH: S.render.threads_mode='FIXED'; S.render.threads=TH
cd=bpy.data.cameras.new('cam'); cam=bpy.data.objects.new('camera',cd); C.objects.link(cam); S.camera=cam
def look(pos,tgt,lens):
    cam.location=pos; cam.rotation_euler=(Vector(tgt)-Vector(pos)).to_track_quat('-Z','Y').to_euler(); cd.lens=lens
def ease(t): t=max(0,min(1,t)); return t*t*t*(t*(6*t-15)+10)
def seg(f,a,b): return ease((f-a)/(b-a))
def mix(a,b,t): return a+(b-a)*t
def vmix(a,b,t): return Vector(a).lerp(Vector(b),t)
frames=[]
for p in FR.split(','):
    if '-' in p:
        a,b=p.split('-'); st=1
        if ':' in b: b,st=b.split(':')
        frames+=range(int(a),int(b)+1,int(st))
    else: frames.append(int(p))
os.makedirs(OUT,exist_ok=True)
if MODE=='case':
    K=build_case(); world((.20,.215,.225),(.035,.038,.04))
    area((-6.2,-2.2,4.4),(0,0,.7),2.8,5.8,520,(1,.982,.955))      # lateral key
    area((5.6,-2.6,2.6),(0,0,.8),.55,5.5,210,(.93,.97,1))         # strip, draws the edge line
    area((1.2,4.6,6.4),(0,.4,.6),6.5,1.5,430)                     # top-back sweep over the ribs
    area((0,-8.5,6.5),(0,0,.6),3.6,1.2,150)                       # low fill
    def flag(loc,sx,sz):
        bpy.ops.mesh.primitive_plane_add(size=1); o=bpy.context.object; o.scale=(sx,sz,1); o.location=loc
        o.rotation_euler=(Vector((0,0,.8))-Vector(loc)).to_track_quat('Z','Y').to_euler(); o.data.materials.append(RUB); o.visible_camera=False; o.visible_shadow=False; o.visible_diffuse=False
    flag((-2.2,-8.5,1.6),2.2,5); flag((3.4,-7.6,3.2),1.6,5); flag((-1.5,.4,8.5),1.3,6)
    bpy.ops.mesh.primitive_plane_add(size=60); fl=bpy.context.object; fl.is_shadow_catcher=True
    N_F=120
    def pose(f):
        f=f*89/119
        lay=seg(f,2,31); th=mix(-90,0,lay); yaw=mix(-31,0,seg(f,0,36))
        r=K['root']; r.rotation_mode='XYZ'
        M=Matrix.Rotation(rad(yaw),4,'Z')@Matrix.Rotation(rad(th),4,'X')
        zs=[(M@Vector((0,y,z))).z for y in(-D/2-.02,D/2+.055) for z in(-.0,HB+HL)]
        r.rotation_euler=M.to_euler()
        c=M@Vector((0,0,(HB+HL)/2)); r.location=(-c.x*(1-lay),-c.y*(1-lay),-min(zs))
        for i,l in enumerate(K['levers']): l.rotation_euler=(rad(118*seg(f,31+i*3,39+i*3)),0,0)
        K['hinge'].rotation_euler=(rad(-103*seg(f,40,68)),0,0)
        up=seg(f,68,89); p=K['phone']; b=K['ph0']; p.location=(b.x,b.y-.5*up,b.z+1.35*up); p.rotation_euler=(rad(50*up),0,0)
        a=seg(f,0,38); o=seg(f,36,70)
        pos=vmix(vmix((0,-15.2,2.7),(0,-13.6,5.4),a),(0,-11.6,9.4),o); tgt=vmix(vmix((0,0,1.86),(0,-.1,.7),a),(0,.46,1.42),o)
        look(pos,tgt,mix(mix(92,88,a),70,o))
else:
    root=empty('spin'); ph,(sw,sh,sz)=phone(root,(0,0,-.041)); world((.55,.57,.58),(.10,.11,.115))
    area((-3.4,-3.2,2.4),(0,0,0),1.5,4.6,120,(1,.985,.96),1.4); area((3.4,-1.6,.8),(0,0,0),.8,4.6,95,(.92,.97,1),1.2)
    area((0,2.2,3.6),(0,0,0),3.4,1.2,130); area((-2.8,2.6,.4),(0,0,0),.7,4,70); area((0,-4.6,-2.4),(0,0,0),3,1,22)
    N_F=60
    def pose(f):
        t=f/N_F; e=t
        root.rotation_euler=(Matrix.Rotation(rad(-16+360*e),4,'Z')@Matrix.Rotation(rad(90-4),4,'X')).to_euler()
        look((0,-7.4,.5),(0,0,0),148)
        root.location=(0,0,0)
corners={}
if os.environ.get('BORDER'):
    b=[float(v) for v in os.environ['BORDER'].split(',')]; S.render.use_border=True; S.render.use_crop_to_border=True; S.render.border_min_x,S.render.border_min_y,S.render.border_max_x,S.render.border_max_y=b
for f in frames:
    pose(f); bpy.context.view_layer.update()
    if MODE=='phone':
        q=[ph.matrix_world@Vector((x*sw/2,y*sh/2,sz)) for x,y in((-1,1),(1,1),(1,-1),(-1,-1))]
        n=(ph.matrix_world.to_3x3()@Vector((0,0,1))); vis=n.dot(cam.location-ph.matrix_world.translation)>0
        corners[f]=dict(v=bool(vis),p=[[round(c.x,5),round(1-c.y,5)] for c in(world_to_camera_view(S,cam,k) for k in q)])
    S.render.filepath=os.path.join(OUT,f'{f:04d}.png')
    if SPP==0: continue
    if not os.path.exists(S.render.filepath): bpy.ops.render.render(write_still=True)
if corners and os.environ.get('CORNERS'): json.dump(corners,open(os.environ['CORNERS'],'w'))
