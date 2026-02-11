import "reflect-metadata";
import { createServer } from "./app/server.js";
import { createLogger } from "./shared/infrastructure/logger/logger.js"; // Importamos el wrapper

const log = createLogger("Bootstrap");

async function bootstrap() {
	try {
		const app = await createServer();
		const PORT = process.env.PORT || 3001;

		app.listen(PORT, () => {
			log.info(`Server started successfully`, {
				port: PORT,
				env: process.env.NODE_ENV || "development",
			});
		});
	} catch (error) {
		log.error("Critical failure during bootstrap", error as Error);

		process.exit(1);
	}
}

bootstrap();
