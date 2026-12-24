import{j as e}from"./index-CR7Fc4r3.js";var t=e=>Math.round(e*1e5)/1e5;function n(e){let n=e instanceof Uint8Array?e:new Uint8Array(e),r=new DataView(n.buffer,n.byteOffset,n.byteLength),i=n.byteLength>=84?r.getUint32(80,!0):0,a=[],o=[],s=new Map,c=[1/0,1/0,1/0],l=[-1/0,-1/0,-1/0],u=(e,n,r)=>{e=t(e),n=t(n),r=t(r);let i=`${e},${n},${r}`,o=s.get(i);return o===void 0&&(o=a.length/3,s.set(i,o),a.push(e,n,r),e<c[0]&&(c[0]=e),e>l[0]&&(l[0]=e),n<c[1]&&(c[1]=n),n>l[1]&&(l[1]=n),r<c[2]&&(c[2]=r),r>l[2]&&(l[2]=r)),o},d=(e,t,n)=>{e!==t&&t!==n&&e!==n&&o.push(e,t,n)};if(i>0&&n.byteLength===84+i*50)for(let e=0;e<i;e++){let t=84+e*50+12,n=e=>u(r.getFloat32(t+e*12,!0),r.getFloat32(t+e*12+4,!0),r.getFloat32(t+e*12+8,!0));d(n(0),n(1),n(2))}else{let e=new TextDecoder().decode(n);if(!e.trimStart().startsWith(`solid`))throw Error(`Not an STL file.`);let t=/vertex\s+(\S+)\s+(\S+)\s+(\S+)/g,r=[];for(let n;n=t.exec(e);)r.push(u(+n[1],+n[2],+n[3])),r.length===3&&(d(r[0],r[1],r[2]),r.length=0)}if(!o.length)throw Error(`STL has no triangles.`);return{vertices:Float64Array.from(a),triangles:Uint32Array.from(o),min:c,max:l}}var r=e=>e.replace(/[<>&"']/g,e=>`&#${e.charCodeAt(0)};`),i=10;function a(e){let t=e.flatMap((e,t)=>Array.from({length:e.copies},()=>t));if(!t.length)return[];let n=Math.max(...e.map(e=>Math.max(e.mesh.max[0]-e.mesh.min[0],e.mesh.max[1]-e.mesh.min[1])))+i,r=Math.ceil(Math.sqrt(t.length));return t.map((t,i)=>{let a=e[t].mesh;return{objectId:t+1,tx:i%r*n-a.min[0],ty:Math.floor(i/r)*n-a.min[1],tz:-a.min[2]}})}function o(e,n=``){let i=[`<?xml version="1.0" encoding="UTF-8"?>
`,`<model unit="millimeter" xml:lang="en-US" xmlns="http://schemas.microsoft.com/3dmanufacturing/core/2015/02">
`];n&&i.push(` <metadata name="Title">${r(n)}</metadata>
`),i.push(` <resources>
`),e.forEach((e,t)=>{i.push(`  <object id="${t+1}" type="model" name="${r(e.name)}"><mesh><vertices>
`);let n=e.mesh.vertices;for(let e=0;e<n.length;e+=3)i.push(`<vertex x="${n[e]}" y="${n[e+1]}" z="${n[e+2]}"/>
`);i.push(`</vertices><triangles>
`);let a=e.mesh.triangles;for(let e=0;e<a.length;e+=3)i.push(`<triangle v1="${a[e]}" v2="${a[e+1]}" v3="${a[e+2]}"/>
`);i.push(`</triangles></mesh></object>
`)}),i.push(` </resources>
 <build>
`);for(let n of a(e))i.push(`  <item objectid="${n.objectId}" transform="1 0 0 0 1 0 0 0 1 ${t(n.tx)} ${t(n.ty)} ${t(n.tz)}"/>
`);return i.push(` </build>
</model>
`),i.join(``)}var s=`<?xml version="1.0" encoding="UTF-8"?>
<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="model" ContentType="application/vnd.ms-package.3dmanufacturing-3dmodel+xml"/></Types>
`,c=`<?xml version="1.0" encoding="UTF-8"?>
<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Target="/3D/3dmodel.model" Id="rel0" Type="http://schemas.microsoft.com/3dmanufacturing/2013/01/3dmodel"/></Relationships>
`;async function l(t,n=``){let r=new TextEncoder,i=await e([{name:`[Content_Types].xml`,data:r.encode(s)},{name:`_rels/.rels`,data:r.encode(c)},{name:`3D/3dmodel.model`,data:r.encode(o(t,n))}]);return new Blob([i],{type:`model/3mf`})}export{n as parseStl,l as threeMf};