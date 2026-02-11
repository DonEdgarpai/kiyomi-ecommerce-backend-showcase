/**
 * Entidad de Dominio: RefreshToken
 * Representa una sesión activa en el sistema y contiene la lógica para
 * validar su vigencia y estado de seguridad.
 */
export class RefreshToken {
	constructor(
		public readonly id: string,
		public readonly userId: string,
		public tokenHash: string,
		public isRevoked: boolean,
		public expiresAt: Date,
		public readonly createdAt: Date,
		public readonly ipAddress: string,
		public readonly userAgent: string,
		public lastUsedAt: Date,
	) {}

	/**
	 * Verifica si el token ha superado su fecha de expiración.
	 * @returns true si el token ya no es válido por tiempo.
	 */
	isExpired(): boolean {
		return this.expiresAt.getTime() < Date.now();
	}

	/**
	 * Invalida permanentemente la sesión.
	 * Una vez revocado, el token no puede ser utilizado para generar nuevos Access Tokens.
	 */
	revoke(): void {
		this.isRevoked = true;
	}

	/**
	 * Actualiza la fecha de último uso de la sesión.
	 * Debe llamarse cada vez que el Refresh Token se presenta para una rotación.
	 */
	touch(): void {
		this.lastUsedAt = new Date();
	}
}
