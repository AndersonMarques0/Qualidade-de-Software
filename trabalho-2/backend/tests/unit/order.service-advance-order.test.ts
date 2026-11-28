import { beforeEach, describe, expect, it, vi } from "vitest";
import { OrderStatus } from "../../src/domain/enums.js";

const repositoryState = vi.hoisted(() => ({
  orders: [] as Array<{ status: string }>,
}));

vi.mock("../../src/repositories/order.repository.js", () => ({
  OrderRepository: class {
    async advanceAll(from: string, to: string): Promise<number> {
      let advanced = 0;

      for (const order of repositoryState.orders) {
        if (order.status === from) {
          order.status = to;
          advanced += 1;
        }
      }

      return advanced;
    }
  },
}));

import { OrderService } from "../../src/services/order.service.js";

describe("OrderService.advanceOrders", () => {
  const service = new OrderService();

  beforeEach(() => {
    repositoryState.orders.length = 0;
  });

  it("avança CONFIRMED para DELIVERED e, na execução seguinte, para FINISHED", async () => {
    const order = { status: OrderStatus.CONFIRMED };
    repositoryState.orders.push(order);

    const firstExecution = await service.advanceOrders();

    expect(firstExecution).toBe(1);
    expect(order.status).toBe(OrderStatus.DELIVERED);

    const secondExecution = await service.advanceOrders();

    expect(secondExecution).toBe(1);
    expect(order.status).toBe(OrderStatus.FINISHED);
  });

  it("avança CANCELLED diretamente para FINISHED", async () => {
    const order = { status: OrderStatus.CANCELLED };
    repositoryState.orders.push(order);

    const advanced = await service.advanceOrders();

    expect(advanced).toBe(1);
    expect(order.status).toBe(OrderStatus.FINISHED);
  });

  it("não altera pedidos em estados sem avanço automático configurado", async () => {
    const createdOrder = { status: OrderStatus.CREATED };
    const processingOrder = { status: OrderStatus.PROCESSING };
    repositoryState.orders.push(createdOrder, processingOrder);

    const advanced = await service.advanceOrders();

    expect(advanced).toBe(0);
    expect(createdOrder.status).toBe(OrderStatus.CREATED);
    expect(processingOrder.status).toBe(OrderStatus.PROCESSING);
  });
});
