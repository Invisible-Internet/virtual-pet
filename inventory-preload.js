const { contextBridge, ipcRenderer } = require("electron");

contextBridge.exposeInMainWorld("inventoryAPI", {
  onOpen: callback => ipcRenderer.on("inventory:open", (_event, tab) => callback(tab)),
  review: page => ipcRenderer.invoke("inventory:review", page),
  today: () => ipcRenderer.invoke("inventory:today"),
  history: () => ipcRenderer.invoke("pet:getDialogHistory").then(entries =>
    entries.map(({ role, text, ts }) => ({ role, text, ts }))),
  activity: stateId => {
    if (["MusicChill", "WatchMode", "Reading", "MusicDance"].includes(stateId)) {
      return ipcRenderer.invoke("pet:triggerBehaviorState", {
        stateId, durationMs: 30000, onCompleteStateId: "Idle", reason: "companion_journal",
      });
    }
    return Promise.resolve({ ok: false });
  },
  getShellState: () => ipcRenderer.invoke("pet:getShellState"),
  getObservabilitySnapshot: () => ipcRenderer.invoke("pet:getObservabilitySnapshot"),
  getObservabilityDetail: (subjectId) =>
    ipcRenderer.invoke("pet:getObservabilityDetail", { subjectId }),
  runObservabilityAction: (actionId, subjectId) =>
    ipcRenderer.invoke("pet:runObservabilityAction", { actionId, subjectId }),
  getSetupBootstrapSnapshot: () => ipcRenderer.invoke("pet:getSetupBootstrapSnapshot"),
  previewSetupBootstrap: (input) => ipcRenderer.invoke("pet:previewSetupBootstrap", { input }),
  applySetupBootstrap: (input) => ipcRenderer.invoke("pet:applySetupBootstrap", { input }),
  getShellSettingsSnapshot: () => ipcRenderer.invoke("pet:getShellSettingsSnapshot"),
  applyShellSettingsPatch: (patch) => ipcRenderer.invoke("pet:applyShellSettingsPatch", { patch }),
  runShellAction: (actionId) => ipcRenderer.invoke("pet:runShellAction", { actionId }),
  setActiveTab: (tabId) => ipcRenderer.invoke("inventory:setActiveTab", { tabId }),
  beginPropPlacement: (propId) => ipcRenderer.invoke("inventory:beginPropPlacement", { propId }),
  updatePropPlacement: (propId) => ipcRenderer.invoke("inventory:updatePropPlacement", { propId }),
  endPropPlacement: (propId, commit = true) =>
    ipcRenderer.invoke("inventory:endPropPlacement", { propId, commit }),
  onShellState: (callback) => {
    if (typeof callback !== "function") {
      return () => {};
    }

    const listener = (_event, payload) => callback(payload);
    ipcRenderer.on("pet:shell-state", listener);
    return () => {
      ipcRenderer.removeListener("pet:shell-state", listener);
    };
  },
});
