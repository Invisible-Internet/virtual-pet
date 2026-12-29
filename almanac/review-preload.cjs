"use strict";
const {contextBridge,ipcRenderer}=require("electron");
contextBridge.exposeInMainWorld("reader",{
  request:(action,input)=>ipcRenderer.invoke("journal:review",action,input),
});
