import Foundation
import WatchConnectivity
import React

@objc(RetrofitWatchBridge)
class RetrofitWatchBridge: RCTEventEmitter, WCSessionDelegate {
  override init(){
    super.init()
    if WCSession.isSupported() {
      WCSession.default.delegate = self
      WCSession.default.activate()
    }
  }
  override func supportedEvents() -> [String]! { return ["watch_message","watch_reachable","watch_activated"] }
  @objc override static func requiresMainQueueSetup() -> Bool { true }
  @objc(sendMessage:)
  func sendMessage(_ payload:NSDictionary){
    if WCSession.default.isReachable {
      WCSession.default.sendMessage(payload as! [String:Any], replyHandler:nil, errorHandler:nil)
    }
  }
  func session(_ session: WCSession, didReceiveMessage message: [String : Any]) {
    sendEvent(withName:"watch_message", body: message)
  }
}
