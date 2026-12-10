"use client";
import { useEffect, useRef } from "react";

// Original, lightweight canvas texture inspired by the tiny symbol field in the
// reference. It is decorative: no external images, requests, or user data.
export default function WorkspacePattern() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const canvas = canvasRef.current;
    const panel = canvas?.parentElement;
    const context = canvas?.getContext("2d");
    if (!canvas || !panel || !context) return;
    const reducedMotion = matchMedia("(prefers-reduced-motion: reduce)").matches;
    const state = { x: 0, y: 0, opacity: 0, targetX: 0, targetY: 0, targetOpacity: 0 };
    let width = 0, height = 0, frame = 0;

    function glyph(x: number, y: number, kind: number, alpha: number) {
      const ctx = context!;
      ctx.strokeStyle = `rgba(246,246,250,${alpha})`;
      ctx.fillStyle = ctx.strokeStyle;
      ctx.lineWidth = .8;
      ctx.beginPath();
      switch (kind) {
        case 0: // plus
          ctx.moveTo(x-3,y);ctx.lineTo(x+3,y);ctx.moveTo(x,y-3);ctx.lineTo(x,y+3);break;
        case 1: // four dots
          for(const dx of [-2,2])for(const dy of [-2,2])ctx.fillRect(x+dx,y+dy,1,1);return;
        case 2: // diagonal
          ctx.moveTo(x-3,y+3);ctx.lineTo(x+3,y-3);break;
        case 3: // x
          ctx.moveTo(x-2.5,y-2.5);ctx.lineTo(x+2.5,y+2.5);
          ctx.moveTo(x+2.5,y-2.5);ctx.lineTo(x-2.5,y+2.5);break;
        case 4: // small ring
          ctx.arc(x,y,2.7,0,Math.PI*2);break;
        default: // dotted cross
          for(const [dx,dy] of [[0,-4],[0,0],[0,4],[-4,0],[4,0]])ctx.fillRect(x+dx,y+dy,1,1);return;
      }
      ctx.stroke();
    }
    function draw() {
      const ctx = context!;
      ctx.clearRect(0,0,width,height);
      const pitch = 30;
      for (let row=0;row<=Math.ceil(height/pitch);row++) {
        for (let col=0;col<=Math.ceil(width/pitch);col++) {
          const x=col*pitch+14,y=row*pitch+13;
          const center=Math.hypot((x-width*.49)/230,(y-height*.42)/170);
          const defaultLight=.014+.16*Math.exp(-center*center*1.4);
          const hover=Math.hypot(x-state.x,y-state.y);
          const pointerLight=state.opacity*.72*Math.exp(-(hover*hover)/(2*105*105));
          const alpha=Math.min(.87,defaultLight+pointerLight);
          const kind=((col*17+row*37+col*row*7)%6+6)%6;
          glyph(x,y,kind,alpha);
        }
      }
    }
    function animate() {
      frame=0;
      state.x+=(state.targetX-state.x)*.23;
      state.y+=(state.targetY-state.y)*.23;
      state.opacity+=(state.targetOpacity-state.opacity)*.17;
      draw();
      if(Math.abs(state.opacity-state.targetOpacity)>.008 ||
         (state.targetOpacity>0 && Math.hypot(state.x-state.targetX,state.y-state.targetY)>1)) {
        frame=requestAnimationFrame(animate);
      }
    }
    function schedule() { if(!frame)frame=requestAnimationFrame(animate) }
    function resize() {
      const bounds=canvas!.getBoundingClientRect();
      width=bounds.width;height=bounds.height;
      const scale=Math.min(devicePixelRatio||1,2);
      canvas!.width=Math.ceil(width*scale);canvas!.height=Math.ceil(height*scale);
      context!.setTransform(scale,0,0,scale,0,0);
      state.x=state.targetX=width*.5;state.y=state.targetY=height*.42;
      draw();
    }
    function move(event:PointerEvent) {
      if(reducedMotion)return;
      const rect=canvas!.getBoundingClientRect();
      if(event.clientX<rect.left||event.clientX>rect.right||event.clientY<rect.top||event.clientY>rect.bottom){
        leave();return;
      }
      state.targetX=event.clientX-rect.left;
      state.targetY=event.clientY-rect.top;
      state.targetOpacity=1;
      state.x=state.targetX;state.y=state.targetY;state.opacity=1;
      draw();
      schedule();
    }
    function leave() {state.targetOpacity=0;schedule()}
    const observer=new ResizeObserver(resize);
    observer.observe(canvas);
    document.addEventListener("pointermove",move);
    panel.addEventListener("pointerleave",leave);
    resize();
    return ()=>{observer.disconnect();document.removeEventListener("pointermove",move);panel.removeEventListener("pointerleave",leave);cancelAnimationFrame(frame)};
  },[]);
  return <canvas className="studio-pattern" ref={canvasRef} aria-hidden="true"/>;
}
