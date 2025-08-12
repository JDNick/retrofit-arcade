import { NativeEventEmitter, NativeModules, EmitterSubscription } from 'react-native';
const { RetrofitWatchBridge } = NativeModules as { RetrofitWatchBridge?: { sendMessage: (p:any)=>void } };
const emitter = new NativeEventEmitter(NativeModules.RetrofitWatchBridge);
export function sendToWatch(payload:any){ RetrofitWatchBridge?.sendMessage?.(payload); }
export function addWatchListener(handler:(e:any)=>void):EmitterSubscription{ return emitter.addListener('watch_message', handler); }
