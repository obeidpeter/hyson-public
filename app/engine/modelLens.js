import {clamp,minZoom,maxZoom} from './framing.js'
export const fitted={x:0,y:0,zoom:1}

// Centre offsets are fractions of the *unzoomed* viewport. Keep panning
// inside the model's footprint even on very wide or tall screens.
export function constrainLens(value,w,h){
 const zoom=clamp(value.zoom,minZoom,maxZoom)
 if(zoom<=1)return {...fitted,zoom}
 const travel=1-1/zoom
 const maxX=travel*Math.min(.48,.78*h/w),maxY=travel*Math.min(.4,.34*w/h)
 const x=clamp(value.x,-maxX,maxX),y=clamp(value.y,-maxY,maxY)
 const unit=Math.max(1,Math.hypot(x/maxX,y/maxY))
 return {x:x/unit,y:y/unit,zoom}
}

// A pinch can translate and magnify at once. Keep its starting point
// under the moving midpoint unless the camera reaches a pan limit.
export function adjustLens(view,w,h,scale,dx=0,dy=0,moveX=0,moveY=0){
 const zoom=clamp(scale,minZoom,maxZoom)
 const x=view.x+(dx/view.zoom-(dx+moveX)/zoom)/w
 const y=view.y+(dy/view.zoom-(dy+moveY)/zoom)/h
 return constrainLens({zoom,x,y},w,h)
}
