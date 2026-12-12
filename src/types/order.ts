export interface Order {
  id: string;
  userId: string;
  planId: string;
  price: string;
  datetime: string;
  amount: string;
  cost: string;
}

export interface CreateOrderInput {
  planId: string;
  price: string;
  datetime: string;
  amount: string;
  cost: string;
}

export interface UpdateOrderInput {
  planId: string;
  price: string;
  datetime: string;
  amount: string;
  cost: string;
}
