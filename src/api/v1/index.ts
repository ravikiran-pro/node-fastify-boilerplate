import { FastifyInstance } from "fastify";
import { readdirSync } from "fs";
import { join } from "path";
import auth from './public/auth';

const routesLoader = async (fastify: FastifyInstance, sourceDir: string) => {
  console.log(`Loading routes from: ${sourceDir}`);
  const directories = readdirSync(sourceDir, { withFileTypes: true })
    .filter((dirent: any) => dirent.isDirectory())
    .map((item: any) => item.name);

  console.log(`Found directories: ${directories.join(', ')}`);

  for (const item of directories) {
    try {
      console.log(`Loading route: ${sourceDir}/${item}/index`);
      const route = await import(`${sourceDir}/${item}/index`);
      console.log(`Registering route: /${item}`);
      fastify.register(route.default, { prefix: `/${item}` });
    } catch (error) {
      console.error(`Failed to load route from ${sourceDir}/${item}:`, error);
    }
  }
};

const routes = async (fastify: FastifyInstance) => {
  try {
    //Routes of Public API
    await routesLoader(fastify, join(__dirname, "public"));
    fastify.register(auth, { prefix: '/api/v1' });
    //Routes of Private API
    await routesLoader(fastify, join(__dirname, "private"));
  } catch (error) {
    console.error('Error loading routes:', error);
    throw error;
  }
};

export default routes; 