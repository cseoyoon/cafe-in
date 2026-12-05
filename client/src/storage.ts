import {useState,useEffect} from 'react';
export function useStored<T>(key:string,initial:T){const [value,setValue]=useState<T>(()=>{try{return JSON.parse(localStorage.getItem(key)??'null')??initial}catch{return initial}});useEffect(()=>{try{localStorage.setItem(key,JSON.stringify(value))}catch{/* storage unavailable */}},[key,value]);return [value,setValue] as const;}
