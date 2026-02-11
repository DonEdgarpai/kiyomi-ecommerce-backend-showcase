import { EventEmitter } from "events";

export const sharedEventBus = new EventEmitter();

export const DOMAIN_EVENTS = {
	ORDER_PAID: "order.paid",
	ORDER_FAILED: "order.failed",
};
