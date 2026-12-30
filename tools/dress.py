"""Blender 4.3, run from the repository root. Units are metres, Z points up."""
import bpy
from math import sin, cos, pi
from pathlib import Path
bpy.ops.wm.read_factory_settings(use_empty=True)

def material(name, color, metallic=0, roughness=.65):
    mat=bpy.data.materials.new(name)
    mat.diffuse_color=(*color,1)
    mat.metallic=metallic
    mat.roughness=roughness
    return mat

ceramic=material('Porcelain',(.86,.75,.62))
wine=material('Velvet',(.195,.004,.019),.04,.63)
trim=material('Satin',(.105,.003,.009),.18,.37)
gold=material('Brass',(.66,.39,.16),.62,.32)
shoe=material('Espresso',(.036,.021,.019))

def loft(name,mat,rows,n=16,side=1):
    # z, half width, half depth, x, y, amplitude of pleats
    vertices=[]
    faces=[]
    for i,row in enumerate(rows):
        z,w,d,x,y,amp=(*row,*([0]*(6-len(row))))
        for j in range(n):
            a=2*pi*j/n
            r=1+amp*(sin(10*a+z*.8)+.36*cos(15*a-z))
            vertices.append((side*x+w*cos(a)*r,y+d*sin(a)*r,z))
            if i:
                k=(i-1)*n
                a1=k+j
                a2=k+(j+1)%n
                faces.append((a1,a2,a2+n,a1+n))
    faces.extend([tuple(reversed(range(n))),tuple(range(len(vertices)-n,len(vertices)))])
    mesh=bpy.data.meshes.new(name)
    mesh.from_pydata(vertices,[],faces)
    for p in mesh.polygons:
        p.use_smooth=len(p.vertices)==4
    obj=bpy.data.objects.new(name,mesh)
    bpy.context.collection.objects.link(obj)
    obj.data.materials.append(mat)
    return obj

loft('Bust',ceramic,[(1.32,.144,.1),(1.405,.156,.085),(1.434,.167,.076),(1.455,.15,.066),(1.47,.093,.055),(1.49,.051,.048),(1.57,.043,.042)],24)
loft('Head',ceramic,[(1.526,.023,.03,0,-.05),(1.55,.048,.06,0,-.025),(1.585,.065,.082,0,-.009),(1.63,.074,.094),(1.68,.073,.088),(1.705,.065,.078),(1.728,.048,.06),(1.741,.026,.035),(1.745,.008,.009)],24)
loft('Dress',wine,[(.36,.292,.243,0,0,.091),(.37,.29,.242,0,0,.09),(.52,.241,.21,0,0,.08),(.71,.202,.164,0,0,.065),(.86,.183,.133,0,0,.035),(.94,.179,.124,0,.009,.019),(1,.164,.115,0,.009,.009),(1.10,.121,.088),(1.135,.117,.084),(1.19,.128,.09),(1.248,.145,.109,0,-.009),(1.30,.161,.121,0,-.015),(1.348,.163,.108,0,-.013),(1.355,.158,.104,0,-.011)],64)
loft('Waistband',trim,[(1.106,.123,.089),(1.12,.121,.088),(1.14,.121,.087)],32)
for s in (-1,1):
    loft('Sleeve',wine,[(.86,.032,.031,.245,-.023),(.94,.038,.035,.24,-.015),(1.07,.045,.044,.222),(1.155,.043,.046,.215,.012),(1.33,.054,.059,.184),(1.405,.061,.074,.155),(1.438,.051,.063,.153),(1.45,.034,.046,.15),(1.453,.013,.022,.15)],20,s)
    loft('Cuff',trim,[(.846,.033,.033,.245,-.023),(.88,.035,.035,.244,-.021)],16,s)
    loft('Hand',ceramic,[(.707,.008,.01,.225,-.054),(.729,.015,.025,.23,-.052),(.785,.021,.038,.245,-.044),(.817,.021,.032,.248,-.036),(.864,.023,.028,.245,-.024)],14,s)
    loft('Thumb',ceramic,[(.747,.006,.006,.231,-.087),(.77,.011,.012,.237,-.083),(.807,.013,.016,.245,-.061)],10,s)
    loft('Calf',ceramic,[(.078,.029,.032,.068),(.15,.024,.028,.069),(.21,.028,.034,.073),(.349,.049,.055,.079,.012),(.46,.051,.052,.081)],16,s)
    loft('Pump',shoe,[(.028,.032,.098,.068,-.076),(.051,.041,.109,.068,-.07),(.068,.036,.084,.068,-.054),(.093,.032,.048,.068,-.003),(.118,.03,.037,.068,.003)],16,s)
    loft('Earring',gold,[(1.551,.003,.003,.073),(1.565,.009,.009,.073),(1.598,.003,.003,.073)],10,s)
loft('Plinth',gold,[(0,.27,.27),(.026,.27,.27),(.03,.264,.264)],48)
bpy.ops.export_scene.gltf(filepath=str(Path('public/assets/velvet.glb').resolve()),export_format='GLB',export_yup=True)
