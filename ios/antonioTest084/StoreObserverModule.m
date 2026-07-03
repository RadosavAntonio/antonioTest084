#import <React/RCTBridgeModule.h>
#import <React/RCTEventEmitter.h>

@interface RCT_EXTERN_MODULE(StoreObserverModule, RCTEventEmitter)

RCT_EXTERN_METHOD(updateState:(NSString *)key value:(NSString *)value)
RCT_EXTERN_METHOD(getState:(NSString *)key
                  resolve:(RCTPromiseResolveBlock)resolve
                  reject:(RCTPromiseRejectBlock)reject)

@end
