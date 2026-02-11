export interface OrderEmailItem {
	productId: string;
	productName: string;
	productImage?: string;
	quantity: number;
	price: number;
}

export interface EmailService {
	sendPasswordResetEmail(
		email: string,
		token: string,
		name: string,
	): Promise<void>;
	sendVerificationEmail(
		email: string,
		token: string,
		name: string,
	): Promise<void>;

	sendAdminNewOrderNotification(
		adminEmail: string,
		order: any, // Aquí pasaremos el objeto completo de la orden
	): Promise<void>;

	sendOrderSuccessEmail(
		email: string,
		orderId: string,
		total: number,
		name: string,
		items: OrderEmailItem[],
	): Promise<void>;

	sendOrderRecoveryEmail(
		email: string,
		name: string,
		orderId: string,
		items: OrderEmailItem[],
		recoveryUrl: string,
	): Promise<void>;
}
