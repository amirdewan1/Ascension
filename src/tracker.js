let HandLandmarker,FaceLandmarker,ImageSegmenter
let hands,face,body,n=0
const path=f=>new URL('../vendor/'+f,location.href).href
const wasm={wasmLoaderPath:path('vision_wasm_internal.js'),wasmBinaryPath:path('vision_wasm_internal.wasm')}
const init=(type,f,opts={})=>type.createFromOptions(wasm,{runningMode:'VIDEO',baseOptions:{modelAssetPath:path(f)},...opts})
onmessage=async({data:d})=>{
 try{
 if(d==='init'){
 ;({HandLandmarker,FaceLandmarker,ImageSegmenter}=await import('../vendor/vision.mjs'))
 hands=await init(HandLandmarker,'hand.task',{numHands:2,minTrackingConfidence:.45})
 face=await init(FaceLandmarker,'face.task')
 body=await init(ImageSegmenter,'person.tflite',{outputConfidenceMasks:true,outputCategoryMask:false})
 postMessage('ready');return
 }
 const {frame,time,gold}=d
 const h=hands.detectForVideo(frame,time).landmarks
 const f=face.detectForVideo(frame,time).faceLandmarks[0]
 let mask
 if(gold&&n++%2===0)body.segmentForVideo(frame,time,r=>{
 const m=r.confidenceMasks[0];mask={w:m.width,h:m.height,p:m.getAsFloat32Array().slice()}
 })
 frame.close();postMessage({h,f,mask})
 }catch(e){postMessage({error:String(e)})}
}
