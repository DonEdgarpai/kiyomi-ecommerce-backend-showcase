import { Resend } from "resend";
import type {
	EmailService,
	OrderEmailItem,
} from "../../domain/services/email-service.interface.js";

export class ResendEmailService implements EmailService {
	private resend = new Resend(process.env.RESEND_API_KEY);

	private readonly mailStyle = `
    font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif;
    line-height: 1.6;
    color: #333;
    max-width: 600px;
    margin: 0 auto;
    border: 1px solid #eee;
    border-radius: 10px;
    padding: 20px;
  `;

	// Helper para obtener la URL base del front
	private getFrontUrl() {
		return process.env.FRONTEND_URL || "http://localhost:3000";
	}

	async sendVerificationEmail(
		email: string,
		token: string,
		name: string,
	): Promise<void> {
		const url = `${this.getFrontUrl()}/auth/verify?token=${token}`;

		await this.resend.emails.send({
			from: `"Kiyomi Auth" <info@ktapult.at>`,
			to: email,
			subject: "🌸 Verifica tu cuenta en Kiyomi",
			html: `
        <div style="${this.mailStyle}">
          <h2 style="color: #e91e63; text-align: center;">¡Hola, ${name}!</h2>
          <div style="text-align: center; margin-bottom: 20px;">
            <p style="margin: 5px 0;">¡Gracias por unirte a <strong>Kiyomi</strong>!</p>
            <p style="margin: 5px 0;">Estamos muy felices de tenerte aquí.</p>
            <p style="margin: 15px 0 5px 0;">Para comenzar a comprar, por favor verifica tu cuenta ingresando este código:</p>
          </div>
          <div style="text-align: center; margin: 30px 0;">
            <span style="font-size: 32px; font-weight: bold; letter-spacing: 5px; color: #e91e63; background: #fce4ec; padding: 10px 20px; border-radius: 8px; border: 2px dashed #e91e63;">
              ${token}
            </span>
          </div>
          <div style="text-align: center;">
            <p>O simplemente haz clic en el siguiente botón:</p>
            <a href="${url}" style="background-color: #e91e63; color: white; padding: 12px 25px; text-decoration: none; border-radius: 5px; font-weight: bold; display: inline-block;">Verificar mi cuenta</a>
          </div>
          <hr style="border: 0; border-top: 1px solid #eee; margin-top: 30px;">
          <p style="font-size: 12px; color: #999; text-align: center;">Si no creaste esta cuenta, puedes ignorar este correo.</p>
        </div>
      `,
		});
	}

	async sendPasswordResetEmail(
		email: string,
		token: string,
		name: string,
	): Promise<void> {
		const resetLink = `${this.getFrontUrl()}/auth/reset-password?token=${token}`;

		await this.resend.emails.send({
			from: `"Kiyomi Support" <info@ktapult.at>`,
			to: email,
			subject: "🔑 Restablece tu contraseña - Kiyomi",
			html: `
        <div style="${this.mailStyle}">
          <h2 style="color: #333; text-align: center;">¿Olvidaste tu contraseña, ${name}?</h2>
          <p>No te preocupes, suele pasar. Haz clic en el botón de abajo para elegir una nueva contraseña para tu cuenta de <strong>Kiyomi</strong>.</p>
          <div style="text-align: center; margin: 35px 0;">
            <a href="${resetLink}" style="background-color: #333; color: white; padding: 15px 30px; text-decoration: none; border-radius: 5px; font-weight: bold; display: inline-block;">Restablecer mi contraseña</a>
          </div>
          <p style="font-size: 14px; color: #666;"><strong>Nota:</strong> Este enlace solo es válido por 30 minutos por motivos de seguridad.</p>
          <p style="font-size: 14px; color: #666;">Si no solicitaste este cambio, por favor ignora este correo o contacta a soporte.</p>
          <div style="margin-top: 40px; text-align: center; border-top: 1px solid #eee; padding-top: 20px;">
            <p style="font-size: 14px; font-weight: bold; color: #e91e63;">Kiyomi </p>
          </div>
        </div>
      `,
		});
	}

	async sendOrderSuccessEmail(
		email: string,
		orderId: string,
		total: number,
		name: string,
		items: OrderEmailItem[],
	): Promise<void> {
		const itemsHtml = items
			.map(
				(item) => `
    <tr>
      <td style="padding: 10px 0; border-bottom: 1px solid #f9f9f9;">
        <div style="display: flex; align-items: center;">
          <img src="${item.productImage || "https://via.placeholder.com/50"}"
               alt="${item.productName}"
               style="width: 45px; height: 45px; border-radius: 8px; object-fit: cover; margin-right: 12px; border: 1px solid #fce4ec;">
          <div>
            <p style="margin: 0; font-weight: bold; color: #333; font-size: 13px;">${item.productName}</p>
            <p style="margin: 2px 0 0 0; color: #888; font-size: 11px;">Cantidad: ${item.quantity}</p>
          </div>
        </div>
      </td>
      <td style="padding: 10px 0; border-bottom: 1px solid #f9f9f9; text-align: right; font-weight: bold; color: #333; font-size: 13px;">
        $${(item.price * item.quantity).toLocaleString("es-CO")}
      </td>
    </tr>
  `,
			)
			.join("");

		await this.resend.emails.send({
			from: `"Kiyomi Mochi Shop 🍡" <info@ktapult.at>`,
			to: email,
			subject: "🍡 ¡Confirmado! Estamos preparando tu dulzura",
			html: `
      <div style="${this.mailStyle}; padding: 0; border: none; box-shadow: 0 10px 25px rgba(233, 30, 99, 0.08); overflow: hidden; background-color: #ffffff; max-width: 500px;">

        <div style="background-color: #e91e63; padding: 30px 20px; text-align: center;">
          <div style="background: rgba(255,255,255,0.2); width: 50px; height: 50px; border-radius: 50%; margin: 0 auto 10px; line-height: 50px; font-size: 24px;">✨</div>
          <h1 style="color: white; margin: 0; font-size: 22px; font-weight: bold;">¡Todo listo, ${name}!</h1>
          <p style="color: white; opacity: 0.9; margin: 5px 0 0 0; font-size: 14px;">Tu pago ha sido confirmado correctamente.</p>
        </div>

        <div style="padding: 20px 25px;">
          <p style="color: #666; font-size: 14px; text-align: center; margin: 0 0 20px 0;">
            Gracias por elegir <strong>Kiyomi</strong>. Estamos preparando tus mochis con mucho amor.
          </p>

          <div style="border: 1px solid #fce4ec; border-radius: 15px; padding: 15px; margin-bottom: 20px;">
            <h3 style="margin: 0 0 10px 0; color: #e91e63; font-size: 12px; text-transform: uppercase; letter-spacing: 1px; border-bottom: 1px solid #fce4ec; padding-bottom: 8px;">📋 Resumen</h3>
            <table style="width: 100%; border-collapse: collapse;">
              ${itemsHtml}
            </table>

            <div style="margin-top: 15px; text-align: right;">
              <p style="margin: 0; color: #888; font-size: 11px;">Total pagado</p>
              <p style="margin: 2px 0 0 0; font-size: 20px; font-weight: bold; color: #e91e63;">$${total.toLocaleString("es-CO")} COP</p>
            </div>
          </div>

          <div style="background-color: #fffafa; border: 1px dashed #ff80ab; border-radius: 12px; padding: 15px; text-align: center; margin-bottom: 20px;">
            <h4 style="margin: 0 0 5px 0; color: #333; font-size: 14px;">🚚 ¿Qué sigue ahora?</h4>
            <p style="margin: 0; color: #666; font-size: 13px; line-height: 1.4;">
              Nos contactaremos contigo personalmente para avisarte cuando tus mochis estén listos y salgan a despacho. ¡Mantente pendiente!
            </p>
          </div>

          <div style="text-align: center; margin-bottom: 25px;">
            <p style="margin: 0; font-size: 10px; color: #bbb; text-transform: uppercase;">ID de seguimiento</p>
            <p style="margin: 2px 0 0 0; font-family: monospace; font-size: 11px; color: #e91e63;">${orderId.toUpperCase()}</p>
          </div>

          <div style="text-align: center; border-top: 1px solid #eee; padding-top: 20px;">
            <p style="font-size: 14px; font-weight: bold; color: #e91e63; margin: 0 0 15px 0;">Kiyomi Shop</p>

            <div style="margin-bottom: 15px;">
              <a href="https://tu-web.com" style="display: inline-block; margin: 0 8px; text-decoration: none;">
                <img src="https://cdn-icons-png.flaticon.com/512/1006/1006771.png" width="20" height="20" alt="Web">
              </a>
              <a href="https://instagram.com/tu-ig" style="display: inline-block; margin: 0 8px; text-decoration: none;">
                <img src="https://cdn-icons-png.flaticon.com/512/2111/2111463.png" width="20" height="20" alt="IG">
              </a>
              <a href="https://wa.me/tu-numero" style="display: inline-block; margin: 0 8px; text-decoration: none;">
                <img src="https://cdn-icons-png.flaticon.com/512/733/733585.png" width="20" height="20" alt="WA">
              </a>
            </div>

            <p style="font-size: 11px; color: #999; margin: 0;">Dulzura en cada bocado 🍡</p>
          </div>
        </div>
      </div>
    `,
		});
	}

	async sendOrderRecoveryEmail(
		email: string,
		name: string,
		orderId: string,
		items: OrderEmailItem[],
		recoveryUrl: string,
	): Promise<void> {
		const itemsHtml = items
			.map(
				(item) => `
      <li style="margin-bottom: 10px; border-bottom: 1px dashed #eee; padding-bottom: 5px;">
        <span style="font-weight: bold; color: #e91e63;">${item.productName}</span>
        <span style="color: #666;">(x${item.quantity})</span> —
        <span style="font-weight: bold;">$${item.price.toLocaleString("es-CO")}</span>
      </li>
    `,
			)
			.join("");

		await this.resend.emails.send({
			from: `"Kiyomi Mochi Shop 🍡" <info@ktapult.at>`,
			to: email,
			subject: "¡Tus mochis te están esperando! 🍡✨",
			html: `
      <div style="${this.mailStyle}">
        <h2 style="color: #e91e63; text-align: center;">¡Hola, ${name}! 👋</h2>
        <p style="text-align: center;">Notamos que dejaste algunos mochis en tu carrito. ¡No dejes que se enfríen!</p>

        <div style="background-color: #fff5f8; padding: 15px; border-radius: 8px; margin: 20px 0;">
          <h3 style="margin-top: 0; color: #333; font-size: 16px;">Resumen de tu pedido:</h3>
          <ul style="list-style: none; padding: 0;">${itemsHtml}</ul>
        </div>

        <div style="text-align: center; margin: 30px 0;">
          <p>Haz clic en el botón de abajo para completar tu compra:</p>
          <a href="${recoveryUrl}"
            style="background-color: #e91e63; color: white; padding: 15px 30px; text-decoration: none; border-radius: 8px; display: inline-block; font-weight: bold; box-shadow: 0 4px 6px rgba(233, 30, 99, 0.2);">
            🍡 Completar mi pedido ahora
          </a>
        </div>

        <p style="font-size: 12px; color: #999; text-align: center; border-top: 1px solid #eee; padding-top: 20px;">
          Referencia del pedido: ${orderId}<br>
          Si ya completaste este pago, por favor ignora este mensaje.
        </p>
      </div>
    `,
		});
	}

	async sendAdminNewOrderNotification(
		adminEmail: string,
		order: any,
	): Promise<void> {
		const itemsHtml = order.items
			.map(
				(item: any) => `
    <tr>
      <td style="padding: 12px 0; border-bottom: 1px solid #f0f0f0;">
        <div style="display: flex; align-items: center;">
          <img src="${item.productImage || "https://via.placeholder.com/60"}"
               alt="${item.productName}"
               style="width: 60px; height: 60px; border-radius: 12px; object-fit: cover; border: 1px solid #fce4ec; margin-right: 15px;">
          <div>
            <div style="font-weight: bold; color: #333; font-size: 15px;">${item.productName}</div>
            <div style="font-size: 13px; color: #888;">Cantidad: ${item.quantity} unidades</div>
          </div>
        </div>
      </td>
      <td style="padding: 12px 0; border-bottom: 1px solid #f0f0f0; text-align: right; font-weight: bold; color: #e91e63;">
        $${(item.price * item.quantity).toLocaleString("es-CO")}
      </td>
    </tr>
  `,
			)
			.join("");

		await this.resend.emails.send({
			from: `"Kiyomi Alerta 🍡" <info@ktapult.at>`,
			to: adminEmail,
			subject: `🍡 ¡URGENTE: Nueva Orden de ${order.buyer.fullName}!`,
			html: `
      <div style="background-color: #fefefe; ${this.mailStyle}; padding: 0; overflow: hidden; border: none; box-shadow: 0 10px 30px rgba(0,0,0,0.08);">

        <div style="background: linear-gradient(135deg, #e91e63 0%, #ff80ab 100%); padding: 30px 20px; text-align: center;">
          <h1 style="color: white; margin: 0; font-size: 24px; letter-spacing: 1px;">¡Nueva Orden Recibida! 🌸</h1>
          <p style="color: rgba(255,255,255,0.9); margin: 5px 0 0 0;">Valentina, hay magia por crear. ¡A cocinar!</p>
        </div>

        <div style="padding: 30px;">

          <div style="text-align: center; margin-bottom: 25px;">
            <h3 style="margin: 0 0 10px 0; color: #e91e63; font-size: 14px; text-transform: uppercase; letter-spacing: 1px;">👤 Cliente</h3>
            <p style="margin: 0; font-size: 18px; color: #333;"><strong>${order.buyer.fullName}</strong></p>
            <p style="margin: 5px 0; font-size: 14px; color: #666;">${order.buyer.email}</p>

            <div style="margin: 15px 0;">
              <a href="https://wa.me/57${order.buyer.phone}" style="display: inline-block; padding: 10px 25px; background-color: #25D366; color: white; text-decoration: none; border-radius: 50px; font-size: 14px; font-weight: bold; box-shadow: 0 4px 12px rgba(37,211,102,0.3);">
                <img src="https://cdn-icons-png.flaticon.com/512/733/733585.png" width="14" style="vertical-align: middle; margin-right: 5px;">
                Escribir a WhatsApp
              </a>
            </div>

            <p style="margin: 0; font-size: 14px; color: #666;">📞 ${order.buyer.phone}</p>
          </div>

          <div style="background-color: #fff0f5; padding: 25px; border-radius: 20px; border: 2px dashed #ff80ab; margin-bottom: 30px; text-align: center;">
            <h3 style="margin-top: 0; color: #e91e63; font-size: 14px; text-transform: uppercase; letter-spacing: 1px;">📍 Destino del Pedido</h3>
            <p style="margin: 10px 0; font-size: 22px; font-weight: bold; color: #333; line-height: 1.2;">${order.delivery.address}</p>
            <p style="margin: 0; font-size: 16px; color: #e91e63; font-weight: 500;">${order.delivery.city}</p>

            <div style="margin-top: 15px; padding-top: 15px; border-top: 1px solid rgba(233, 30, 99, 0.1);">
               <p style="margin: 0; font-size: 12px; color: #888; text-transform: uppercase;">📝 Notas Especiales:</p>
               <p style="margin: 5px 0 0 0; font-size: 14px; color: #555; font-style: italic;">"${order.delivery.notes || "Sin instrucciones adicionales."}"</p>
            </div>
          </div>

          <h3 style="color: #333; font-size: 16px; border-bottom: 2px solid #fce4ec; padding-bottom: 8px;">📦 Lista de Producción</h3>
          <table style="width: 100%; border-collapse: collapse;">
            ${itemsHtml}
          </table>

          <div style="margin-top: 30px; text-align: center; padding: 25px; background: linear-gradient(to right, #ffffff, #fff5f8, #ffffff); border-radius: 15px; border: 1px solid #fce4ec;">
            <span style="color: #888; font-size: 14px; text-transform: uppercase; letter-spacing: 1px;">Monto Total Recaudado</span><br>
            <span style="font-size: 32px; font-weight: bold; color: #e91e63;">$${order.total.toLocaleString("es-CO")}</span>
          </div>

          <div style="margin-top: 40px; text-align: center;">
            <div style="display: inline-block; padding: 6px 18px; background-color: #fce4ec; border-radius: 20px; font-family: monospace; font-size: 11px; color: #e91e63; font-weight: bold;">
              ORDEN #${order.id.split("-")[0].toUpperCase()}
            </div>
            <p style="font-size: 12px; color: #bbb; margin-top: 15px;">Generado automáticamente por Kiyomi System 🍡</p>
          </div>

        </div>
      </div>
    `,
		});
	}
}

export const resendEmailService = new ResendEmailService();
