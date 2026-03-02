declare module 'razorpay' {
  export interface RazorpayConfig {
    key_id: string;
    key_secret: string;
  }

  export default class Razorpay {
    constructor(config: RazorpayConfig);
    
    customers: {
      create(params: any): Promise<any>;
      fetch(customerId: string): Promise<any>;
    };
    
    subscriptions: {
      create(params: any): Promise<any>;
      fetch(subscriptionId: string): Promise<any>;
      cancel(subscriptionId: string): Promise<any>;
    };
    
    plans: {
      create(params: any): Promise<any>;
      fetch(planId: string): Promise<any>;
    };
    
    orders: {
      create(params: any): Promise<any>;
      fetch(orderId: string): Promise<any>;
    };
    
    payments: {
      fetch(paymentId: string): Promise<any>;
      refund(paymentId: string, params?: any): Promise<any>;
    };
  }
}

