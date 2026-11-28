import { describe, expect, it } from "vitest";
import { OrderStatus } from "../../src/domain/enums.js";
import {
  AUTO_ADVANCE_STEPS,
  assertOrderTransition,
} from "../../src/domain/services/order-status.service.js";

describe("máquina de estados do pedido", () => {
  it("permite o fluxo de pedido confirmado, entregue e finalizado", () => {
    const path = [
      OrderStatus.CREATED,
      OrderStatus.PROCESSING,
      OrderStatus.CONFIRMED,
      OrderStatus.DELIVERED,
      OrderStatus.FINISHED,
    ];

    for (let index = 0; index < path.length - 1; index += 1) {
      expect(() =>
        assertOrderTransition(path[index], path[index + 1]),
      ).not.toThrow();
    }

    expect(path[0]).toBe(OrderStatus.CREATED);
    expect(path.at(-1)).toBe(OrderStatus.FINISHED);
  });

  it("permite o fluxo de pedido cancelado e finalizado", () => {
    const path = [
      OrderStatus.CREATED,
      OrderStatus.PROCESSING,
      OrderStatus.CANCELLED,
      OrderStatus.FINISHED,
    ];

    for (let index = 0; index < path.length - 1; index += 1) {
      expect(() =>
        assertOrderTransition(path[index], path[index + 1]),
      ).not.toThrow();
    }

    expect(path[0]).toBe(OrderStatus.CREATED);
    expect(path.at(-1)).toBe(OrderStatus.FINISHED);
  });

  it("rejeita transições que não existem no diagrama", () => {
    expect(() =>
      assertOrderTransition(OrderStatus.CREATED, OrderStatus.FINISHED),
    ).toThrow("Transição inválida");

    expect(() =>
      assertOrderTransition(OrderStatus.DELIVERED, OrderStatus.CANCELLED),
    ).toThrow("Transição inválida");

    expect(() =>
      assertOrderTransition(OrderStatus.FINISHED, OrderStatus.CREATED),
    ).toThrow("Transição inválida");
  });

  it("define as transições automáticas de entrega e finalização", () => {
    expect(AUTO_ADVANCE_STEPS).toEqual([
      [OrderStatus.DELIVERED, OrderStatus.FINISHED],
      [OrderStatus.CANCELLED, OrderStatus.FINISHED],
      [OrderStatus.CONFIRMED, OrderStatus.DELIVERED],
    ]);
  });
});
