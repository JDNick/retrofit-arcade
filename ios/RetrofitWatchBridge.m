#import <React/RCTBridgeModule.h>
#import <React/RCTEventEmitter.h>
@interface RCT_EXTERN_MODULE(RetrofitWatchBridge, RCTEventEmitter)
RCT_EXTERN_METHOD(sendMessage:(NSDictionary *)payload)
@end
